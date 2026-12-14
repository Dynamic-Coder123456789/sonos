import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import {
  BLUEPRINT_LIMITS,
  INITIAL_DAILY_GOALS,
  INITIAL_HABITS,
  type DailyGoalItem,
  type HabitCadence,
  type HabitCategory,
  type HabitItem,
  type IconKey,
} from '../data/habitData';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutAccount,
} from '../firebase';
import {
  applyHabitToggle,
  calculateDailyMomentum,
  stepDailyGoal,
} from '../utils/habitLogic';

const LS_HABITS_KEY = 'helios_habits_v1';
const LS_GOALS_KEY = 'helios_goals_v1';

function readLocalHabits(): HabitItem[] {
  try {
    const raw = localStorage.getItem(LS_HABITS_KEY);
    if (!raw) return INITIAL_HABITS;
    const parsed = JSON.parse(raw) as HabitItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_HABITS;
  } catch {
    return INITIAL_HABITS;
  }
}

function readLocalGoals(): DailyGoalItem[] {
  try {
    const raw = localStorage.getItem(LS_GOALS_KEY);
    if (!raw) return INITIAL_DAILY_GOALS;
    const parsed = JSON.parse(raw) as DailyGoalItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DAILY_GOALS;
  } catch {
    return INITIAL_DAILY_GOALS;
  }
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const id = `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return id.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

export function useHabitStore() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [habits, setHabits] = useState<HabitItem[]>(() => readLocalHabits());
  const [goals, setGoals] = useState<DailyGoalItem[]>(() => readLocalGoals());
  const [cloudLoading, setCloudLoading] = useState(false);

  // Persist local mode changes cleanly
  useEffect(() => {
    if (authReady && !user) {
      try {
        localStorage.setItem(LS_HABITS_KEY, JSON.stringify(habits));
        localStorage.setItem(LS_GOALS_KEY, JSON.stringify(goals));
      } catch {
        // Ignore storage quota issues
      }
    }
  }, [authReady, user, habits, goals]);

  // Auth readiness gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setHabits(readLocalHabits());
        setGoals(readLocalGoals());
      }
    });
    return unsub;
  }, []);

  // Ensure owner-only UserProfile exists when authenticated (one-time get -> set if missing)
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid || !user?.email) return;
    let active = true;

    const ensureProfile = async () => {
      const profilePath = `users/${uid}`;
      try {
        const ref = doc(db, 'users', uid);
        const snap = await getDoc(ref);
        if (!active) return;
        if (!snap.exists()) {
          await setDoc(ref, {
            uid,
            displayName: (user.displayName || 'Sonos Member').slice(0, BLUEPRINT_LIMITS.displayNameMax),
            email: user.email,
            ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 512) } : {}),
            dailyTargetCount: 10,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, profilePath);
      }
    };

    void ensureProfile();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Live Firestore subscriptions strictly gated on authReady + uid
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid) return;

    setCloudLoading(true);
    let gotHabits = false;
    let gotGoals = false;

    const habitsQuery = query(
      collection(db, 'habits'),
      where('ownerId', '==', uid),
      limit(50),
    );

    const goalsQuery = query(
      collection(db, 'goals'),
      where('ownerId', '==', uid),
      limit(50),
    );

    const unsubHabits = onSnapshot(
      habitsQuery,
      (snap) => {
        const items: HabitItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            ownerId: String(data.ownerId ?? uid),
            name: String(data.name ?? ''),
            codeLabel: String(data.codeLabel ?? 'HAB-01'),
            category: (data.category as HabitCategory) ?? 'Routine',
            iconKey: (data.iconKey as IconKey) ?? 'focus',
            cadence: (data.cadence as HabitCadence) ?? 'Daily',
            completedToday: Boolean(data.completedToday),
            streakDays: Number(data.streakDays ?? 0),
            consistencyPct: Number(data.consistencyPct ?? 0),
            priorityRank: Number(data.priorityRank ?? 1),
          };
        });
        setHabits(items.sort((a, b) => a.priorityRank - b.priorityRank));
        gotHabits = true;
        if (gotHabits && gotGoals) setCloudLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'habits');
      },
    );

    const unsubGoals = onSnapshot(
      goalsQuery,
      (snap) => {
        const items: DailyGoalItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id ?? d.id),
              ownerId: String(data.ownerId ?? uid),
              title: String(data.title ?? ''),
              codeTag: String(data.codeTag ?? 'GOL-01'),
              iconKey: (data.iconKey as IconKey) ?? 'focus',
              currentValue: Number(data.currentValue ?? 0),
              targetValue: Number(data.targetValue ?? 1),
              stepValue: Number(data.stepValue ?? 1),
              unit: String(data.unit ?? 'x'),
              status: (data.status === 'archived' ? 'archived' : 'active') as 'active' | 'archived',
            };
          })
          .filter((g) => g.status === 'active');
        setGoals(items);
        gotGoals = true;
        if (gotHabits && gotGoals) setCloudLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'goals');
      },
    );

    return () => {
      unsubHabits();
      unsubGoals();
    };
  }, [authReady, user?.uid]);

  const syncDailySnapshot = useCallback(
    async (nextHabits: HabitItem[], nextGoals: DailyGoalItem[]) => {
      const uid = user?.uid;
      if (!uid) return;
      const dateKey = new Date().toISOString().slice(0, 10);
      const checkinId = `${uid}_${dateKey}`.slice(0, BLUEPRINT_LIMITS.idMaxLength);
      const stats = calculateDailyMomentum(nextHabits, nextGoals);
      const path = `checkins/${checkinId}`;
      try {
        const ref = doc(db, 'checkins', checkinId);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            completionScore: stats.scorePct,
            habitsDone: stats.habitsDone,
            habitsTotal: stats.habitsTotal,
            goalsDone: stats.goalsCompleted,
            goalsTotal: stats.goalsTotal,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: checkinId,
            ownerId: uid,
            dateKey,
            completionScore: stats.scorePct,
            habitsDone: stats.habitsDone,
            habitsTotal: stats.habitsTotal,
            goalsDone: stats.goalsCompleted,
            goalsTotal: stats.goalsTotal,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user?.uid],
  );

  const toggleHabit = useCallback(
    async (habitId: string) => {
      const target = habits.find((h) => h.id === habitId);
      if (!target) return;
      const updated = applyHabitToggle(target);
      const nextHabits = habits.map((h) => (h.id === habitId ? updated : h));
      setHabits(nextHabits);

      if (user?.uid) {
        const path = `habits/${habitId}`;
        try {
          await updateDoc(doc(db, 'habits', habitId), {
            completedToday: updated.completedToday,
            streakDays: updated.streakDays,
            consistencyPct: updated.consistencyPct,
            updatedAt: serverTimestamp(),
          });
          void syncDailySnapshot(nextHabits, goals);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [habits, goals, user?.uid, syncDailySnapshot],
  );

  const incrementGoal = useCallback(
    async (goalId: string, multiplier = 1) => {
      const target = goals.find((g) => g.id === goalId);
      if (!target || target.status === 'archived') return;
      const updated = stepDailyGoal(target, multiplier);
      if (updated.currentValue === target.currentValue) return;
      const nextGoals = goals.map((g) => (g.id === goalId ? updated : g));
      setGoals(nextGoals);

      if (user?.uid) {
        const path = `goals/${goalId}`;
        try {
          await updateDoc(doc(db, 'goals', goalId), {
            currentValue: updated.currentValue,
            updatedAt: serverTimestamp(),
          });
          void syncDailySnapshot(habits, nextGoals);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [goals, habits, user?.uid, syncDailySnapshot],
  );

  const createHabit = useCallback(
    async (input: {
      name: string;
      codeLabel: string;
      category: HabitCategory;
      cadence: HabitCadence;
      iconKey: IconKey;
    }) => {
      const id = makeDocId('hab');
      const ownerId = user?.uid ?? 'local';
      const newHabit: HabitItem = {
        id,
        ownerId,
        name: input.name.slice(0, BLUEPRINT_LIMITS.habitNameMax),
        codeLabel: input.codeLabel.slice(0, BLUEPRINT_LIMITS.habitCodeMax),
        category: input.category,
        iconKey: input.iconKey,
        cadence: input.cadence,
        completedToday: false,
        streakDays: 0,
        consistencyPct: 100,
        priorityRank: habits.length + 1,
      };

      if (!user?.uid) {
        setHabits((prev) => [...prev, newHabit]);
        return;
      }

      const path = `habits/${id}`;
      try {
        await setDoc(doc(db, 'habits', id), {
          ...newHabit,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [habits.length, user?.uid],
  );

  const createGoal = useCallback(
    async (input: {
      title: string;
      codeTag: string;
      targetValue: number;
      stepValue: number;
      unit: string;
      iconKey: IconKey;
    }) => {
      const id = makeDocId('goal');
      const ownerId = user?.uid ?? 'local';
      const newGoal: DailyGoalItem = {
        id,
        ownerId,
        title: input.title.slice(0, BLUEPRINT_LIMITS.goalTitleMax),
        codeTag: input.codeTag.slice(0, BLUEPRINT_LIMITS.goalCodeMax),
        iconKey: input.iconKey,
        currentValue: 0,
        targetValue: input.targetValue,
        stepValue: input.stepValue,
        unit: input.unit.slice(0, BLUEPRINT_LIMITS.goalUnitMax),
        status: 'active',
      };

      if (!user?.uid) {
        setGoals((prev) => [...prev, newGoal]);
        return;
      }

      const path = `goals/${id}`;
      try {
        await setDoc(doc(db, 'goals', id), {
          ...newGoal,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user?.uid],
  );

  const deleteHabit = useCallback(
    async (habitId: string) => {
      if (!user?.uid) {
        setHabits((prev) => prev.filter((h) => h.id !== habitId));
        return;
      }
      const path = `habits/${habitId}`;
      try {
        await deleteDoc(doc(db, 'habits', habitId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user?.uid],
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      if (!user?.uid) {
        setGoals((prev) => prev.filter((g) => g.id !== goalId));
        return;
      }
      const path = `goals/${goalId}`;
      try {
        await deleteDoc(doc(db, 'goals', goalId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user?.uid],
  );

  const importStarterRoutine = useCallback(async () => {
    const uid = user?.uid;
    if (!uid) return;
    try {
      const batch = writeBatch(db);
      for (const h of INITIAL_HABITS.slice(0, 6)) {
        const id = `${h.id}-${uid.slice(0, 6)}`.slice(0, BLUEPRINT_LIMITS.idMaxLength);
        batch.set(doc(db, 'habits', id), {
          ...h,
          id,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const g of INITIAL_DAILY_GOALS.slice(0, 4)) {
        const id = `${g.id}-${uid.slice(0, 6)}`.slice(0, BLUEPRINT_LIMITS.idMaxLength);
        batch.set(doc(db, 'goals', id), {
          ...g,
          id,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'habits+goals');
    }
  }, [user?.uid]);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign in with Google.');
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutAccount();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  }, []);

  return {
    user,
    authReady,
    authError,
    cloudLoading,
    habits,
    goals,
    toggleHabit,
    incrementGoal,
    createHabit,
    createGoal,
    deleteHabit,
    deleteGoal,
    importStarterRoutine,
    handleSignIn,
    handleSignOut,
  };
}
