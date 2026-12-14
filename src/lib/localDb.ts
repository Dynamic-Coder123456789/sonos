import {
  INITIAL_DAILY_GOALS,
  INITIAL_HABITS,
  type DailyGoalItem,
  type DailyHistoryEntry,
  type HabitItem,
} from '../data/habitData';

const DB_NAME = 'sonos_habits_vault';
const DB_VERSION = 1;
const STORE_NAME = 'state';
const RECORD_KEY = 'primary_vault';
const LS_STATE_KEY = 'sonos_habits_state_v1';

export interface LocalVaultState {
  version: 1;
  profileName: string;
  profileAvatar: string | null;
  habits: HabitItem[];
  goals: DailyGoalItem[];
  history: DailyHistoryEntry[];
  lastActiveDateKey: string;
  updatedAtIso: string;
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultVaultState(): LocalVaultState {
  return {
    version: 1,
    profileName: 'Nadia Rachel',
    profileAvatar: null,
    habits: INITIAL_HABITS,
    goals: INITIAL_DAILY_GOALS,
    history: [],
    lastActiveDateKey: getTodayDateKey(),
    updatedAtIso: new Date().toISOString(),
  };
}

export function readMirrorSync(): LocalVaultState {
  try {
    const raw = localStorage.getItem(LS_STATE_KEY);
    if (!raw) return createDefaultVaultState();
    const parsed = JSON.parse(raw) as Partial<LocalVaultState>;
    if (!parsed || !Array.isArray(parsed.habits) || !Array.isArray(parsed.goals)) {
      return createDefaultVaultState();
    }
    return {
      version: 1,
      profileName:
        typeof parsed.profileName === 'string' && parsed.profileName.trim()
          ? parsed.profileName
          : 'Nadia Rachel',
      profileAvatar:
        typeof parsed.profileAvatar === 'string' && parsed.profileAvatar.startsWith('data:image/')
          ? parsed.profileAvatar
          : null,
      habits: parsed.habits,
      goals: parsed.goals,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      lastActiveDateKey:
        typeof parsed.lastActiveDateKey === 'string' ? parsed.lastActiveDateKey : getTodayDateKey(),
      updatedAtIso:
        typeof parsed.updatedAtIso === 'string' ? parsed.updatedAtIso : new Date().toISOString(),
    };
  } catch {
    return createDefaultVaultState();
  }
}

export function writeMirrorSync(state: LocalVaultState): void {
  try {
    localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadVaultFromIndexedDb(): Promise<LocalVaultState | null> {
  const db = await openVaultDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => {
        const val = req.result as Partial<LocalVaultState> | undefined;
        db.close();
        if (val && Array.isArray(val.habits) && Array.isArray(val.goals)) {
          resolve({
            version: 1,
            profileName:
              typeof val.profileName === 'string' && val.profileName.trim()
                ? val.profileName
                : 'Nadia Rachel',
            profileAvatar:
              typeof val.profileAvatar === 'string' && val.profileAvatar.startsWith('data:image/')
                ? val.profileAvatar
                : null,
            habits: val.habits,
            goals: val.goals,
            history: Array.isArray(val.history) ? val.history : [],
            lastActiveDateKey:
              typeof val.lastActiveDateKey === 'string'
                ? val.lastActiveDateKey
                : getTodayDateKey(),
            updatedAtIso:
              typeof val.updatedAtIso === 'string'
                ? val.updatedAtIso
                : new Date().toISOString(),
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function saveVaultToIndexedDb(state: LocalVaultState): Promise<void> {
  writeMirrorSync(state);
  const db = await openVaultDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
