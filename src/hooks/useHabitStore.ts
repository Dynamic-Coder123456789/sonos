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
  getTodayDateKey,
  loadVaultFromIndexedDb,
  readMirrorSync,
  saveVaultToIndexedDb,
  type LocalVaultState,
} from '../lib/localDb';
import {
  advanceToNewDay,
  applyHabitToggle,
  parseAndValidateBackupPayload,
  serializeBackupPayload,
  stepDailyGoal,
} from '../utils/habitLogic';

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const id = `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return id.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

export function useHabitStore() {
  const [vault, setVault] = useState<LocalVaultState>(() => readMirrorSync());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Hydrate from IndexedDB on mount and handle automatic new-day rollover
  useEffect(() => {
    let active = true;
    void loadVaultFromIndexedDb().then((idbState) => {
      if (!active) return;
      const base = idbState ?? readMirrorSync();
      const todayKey = getTodayDateKey();

      if (base.lastActiveDateKey && base.lastActiveDateKey !== todayKey) {
        const rolled = advanceToNewDay(
          base.habits,
          base.goals,
          base.history,
          base.lastActiveDateKey,
        );
        const nextState: LocalVaultState = {
          ...base,
          habits: rolled.habits,
          goals: rolled.goals,
          history: rolled.history,
          lastActiveDateKey: todayKey,
          updatedAtIso: new Date().toISOString(),
        };
        setVault(nextState);
        void saveVaultToIndexedDb(nextState);
      } else if (idbState) {
        setVault(idbState);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const commitVault = useCallback((updater: (prev: LocalVaultState) => LocalVaultState) => {
    setVault((prev) => {
      const next = {
        ...updater(prev),
        updatedAtIso: new Date().toISOString(),
      };
      void saveVaultToIndexedDb(next);
      return next;
    });
  }, []);

  const toggleHabit = useCallback(
    (habitId: string) => {
      commitVault((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === habitId ? applyHabitToggle(h) : h)),
      }));
    },
    [commitVault],
  );

  const incrementGoal = useCallback(
    (goalId: string, multiplier = 1) => {
      commitVault((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => (g.id === goalId ? stepDailyGoal(g, multiplier) : g)),
      }));
    },
    [commitVault],
  );

  const createHabit = useCallback(
    (input: {
      name: string;
      codeLabel: string;
      category: HabitCategory;
      cadence: HabitCadence;
      iconKey: IconKey;
    }) => {
      commitVault((prev) => {
        const newHabit: HabitItem = {
          id: makeDocId('hab'),
          ownerId: 'local',
          name: input.name.slice(0, BLUEPRINT_LIMITS.habitNameMax),
          codeLabel: input.codeLabel.slice(0, BLUEPRINT_LIMITS.habitCodeMax),
          category: input.category,
          iconKey: input.iconKey,
          cadence: input.cadence,
          completedToday: false,
          streakDays: 0,
          consistencyPct: 100,
          priorityRank: prev.habits.length + 1,
        };
        return {
          ...prev,
          habits: [...prev.habits, newHabit],
        };
      });
    },
    [commitVault],
  );

  const createGoal = useCallback(
    (input: {
      title: string;
      codeTag: string;
      targetValue: number;
      stepValue: number;
      unit: string;
      iconKey: IconKey;
    }) => {
      commitVault((prev) => {
        const newGoal: DailyGoalItem = {
          id: makeDocId('goal'),
          ownerId: 'local',
          title: input.title.slice(0, BLUEPRINT_LIMITS.goalTitleMax),
          codeTag: input.codeTag.slice(0, BLUEPRINT_LIMITS.goalCodeMax),
          iconKey: input.iconKey,
          currentValue: 0,
          targetValue: input.targetValue,
          stepValue: input.stepValue,
          unit: input.unit.slice(0, BLUEPRINT_LIMITS.goalUnitMax),
          status: 'active',
        };
        return {
          ...prev,
          goals: [...prev.goals, newGoal],
        };
      });
    },
    [commitVault],
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      commitVault((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== habitId),
      }));
    },
    [commitVault],
  );

  const deleteGoal = useCallback(
    (goalId: string) => {
      commitVault((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goalId),
      }));
    },
    [commitVault],
  );

  const updateProfileName = useCallback(
    (nextName: string) => {
      const trimmed = nextName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax);
      if (!trimmed) return;
      commitVault((prev) => ({
        ...prev,
        profileName: trimmed,
      }));
      setStatusMessage('Display name saved locally.');
    },
    [commitVault],
  );

  const updateProfileAvatar = useCallback(
    (avatarDataUrl: string | null) => {
      commitVault((prev) => ({
        ...prev,
        profileAvatar: avatarDataUrl,
      }));
      setStatusMessage(
        avatarDataUrl ? 'Profile picture saved locally.' : 'Profile picture reset to default.',
      );
    },
    [commitVault],
  );

  const startNewDay = useCallback(() => {
    const todayKey = getTodayDateKey();
    commitVault((prev) => {
      const rolled = advanceToNewDay(prev.habits, prev.goals, prev.history, todayKey);
      return {
        ...prev,
        habits: rolled.habits,
        goals: rolled.goals,
        history: rolled.history,
        lastActiveDateKey: todayKey,
      };
    });
    setStatusMessage('Today archived to history and fresh day started.');
  }, [commitVault]);

  const restoreStarterRoutine = useCallback(() => {
    commitVault((prev) => ({
      ...prev,
      habits: INITIAL_HABITS,
      goals: INITIAL_DAILY_GOALS,
    }));
    setStatusMessage('Starter habits and daily goals restored.');
  }, [commitVault]);

  const exportBackup = useCallback(() => {
    const json = serializeBackupPayload(
      vault.profileName,
      vault.habits,
      vault.goals,
      vault.history,
      vault.profileAvatar,
    );
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sonos-habits-backup-${getTodayDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage('Backup JSON downloaded.');
  }, [vault]);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: true } | { ok: false; error: string } => {
      const parsed = parseAndValidateBackupPayload(rawJson);
      if (parsed.ok === false) {
        setStatusMessage(parsed.error);
        return parsed;
      }
      commitVault((prev) => ({
        ...prev,
        profileName: parsed.data.profileName,
        profileAvatar: parsed.data.profileAvatar ?? null,
        habits: parsed.data.habits,
        goals: parsed.data.goals,
        history: parsed.data.history,
      }));
      setStatusMessage('Backup restored to browser storage.');
      return { ok: true };
    },
    [commitVault],
  );

  return {
    profileName: vault.profileName,
    profileAvatar: vault.profileAvatar,
    habits: vault.habits,
    goals: vault.goals,
    history: vault.history,
    updatedAtIso: vault.updatedAtIso,
    statusMessage,
    clearStatusMessage: () => setStatusMessage(null),
    toggleHabit,
    incrementGoal,
    createHabit,
    createGoal,
    deleteHabit,
    deleteGoal,
    updateProfileName,
    updateProfileAvatar,
    startNewDay,
    restoreStarterRoutine,
    exportBackup,
    importBackupJson,
  };
}
