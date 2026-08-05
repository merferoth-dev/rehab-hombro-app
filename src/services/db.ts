import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Session, Settings, UnlockedAchievement, RoutineConfig } from '@/types';

/**
 * All app data is persisted locally in IndexedDB. This is what makes the app
 * fully offline-capable and keeps the user's rehab history on their own device.
 *
 * Object stores:
 *  - sessions: one record per calendar day, keyed by date ("YYYY-MM-DD")
 *  - settings: a single record under the fixed key "app-settings"
 *  - achievements: unlocked achievements, keyed by achievement id
 *  - routineConfig: a single record under the fixed key "routine-config" (customizable routine)
 */

interface RehabDB extends DBSchema {
  sessions: {
    key: string;
    value: Session;
    indexes: { 'by-date': string };
  };
  settings: {
    key: string;
    value: Settings;
  };
  achievements: {
    key: string;
    value: UnlockedAchievement;
  };
  routineConfig: {
    key: string;
    value: RoutineConfig;
  };
}

const DB_NAME = 'rehab-hombro-db';
const DB_VERSION = 1;
const SETTINGS_KEY = 'app-settings';
const ROUTINE_KEY = 'routine-config';

let dbPromise: Promise<IDBPDatabase<RehabDB>> | null = null;

function getDb(): Promise<IDBPDatabase<RehabDB>> {
  if (!dbPromise) {
    dbPromise = openDB<RehabDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('sessions')) {
          const store = db.createObjectStore('sessions', { keyPath: 'date' });
          store.createIndex('by-date', 'date');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings');
        }
        if (!db.objectStoreNames.contains('achievements')) {
          db.createObjectStore('achievements', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('routineConfig')) {
          db.createObjectStore('routineConfig');
        }
      }
    });
  }
  return dbPromise;
}

// ---------- Sessions ----------

export async function getAllSessions(): Promise<Session[]> {
  const db = await getDb();
  return db.getAll('sessions');
}

export async function getSession(date: string): Promise<Session | undefined> {
  const db = await getDb();
  return db.get('sessions', date);
}

export async function putSession(session: Session): Promise<void> {
  const db = await getDb();
  await db.put('sessions', session);
}

export async function deleteSession(date: string): Promise<void> {
  const db = await getDb();
  await db.delete('sessions', date);
}

export async function replaceAllSessions(sessions: Session[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('sessions', 'readwrite');
  await tx.store.clear();
  await Promise.all(sessions.map((s) => tx.store.put(s)));
  await tx.done;
}

// ---------- Settings ----------

export async function getSettings(): Promise<Settings | undefined> {
  const db = await getDb();
  return db.get('settings', SETTINGS_KEY);
}

export async function putSettings(settings: Settings): Promise<void> {
  const db = await getDb();
  await db.put('settings', settings, SETTINGS_KEY);
}

// ---------- Achievements ----------

export async function getUnlockedAchievements(): Promise<UnlockedAchievement[]> {
  const db = await getDb();
  return db.getAll('achievements');
}

export async function putUnlockedAchievement(a: UnlockedAchievement): Promise<void> {
  const db = await getDb();
  await db.put('achievements', a);
}

export async function replaceAllAchievements(items: UnlockedAchievement[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('achievements', 'readwrite');
  await tx.store.clear();
  await Promise.all(items.map((a) => tx.store.put(a)));
  await tx.done;
}

// ---------- Routine config ----------

export async function getRoutineConfig(): Promise<RoutineConfig | undefined> {
  const db = await getDb();
  return db.get('routineConfig', ROUTINE_KEY);
}

export async function putRoutineConfig(config: RoutineConfig): Promise<void> {
  const db = await getDb();
  await db.put('routineConfig', config, ROUTINE_KEY);
}
