import { create } from 'zustand';
import type { Session, Settings, RoutineConfig, LoggedStep, UnlockedAchievement } from '@/types';
import * as db from '@/services/db';
import defaultRoutineJson from '@/data/exercises.json';
import achievementsCatalog from '@/data/achievements.json';
import { todayKey } from '@/utils/date';
import { calculateStreak } from '@/utils/streak';
import { generateId } from '@/utils/id';

const defaultRoutine = defaultRoutineJson as RoutineConfig;

export const defaultSettings: Settings = {
  theme: 'system',
  soundEnabled: true,
  vibrationEnabled: true,
  heatDurationSeconds: 720,
  defaultRestSeconds: 60,
  reminderMorning: '09:00',
  reminderEvening: '18:30',
  remindersEnabled: true,
  userName: 'Alexander',
  exerciseOverrides: {}
};

function emptySession(date: string): Session {
  return {
    id: date,
    date,
    startedAt: null,
    finishedAt: null,
    status: 'not-started',
    steps: [],
    totalSecondsSpent: 0,
    notes: ''
  };
}

interface AppState {
  isInitialized: boolean;
  settings: Settings;
  routine: RoutineConfig;
  sessions: Record<string, Session>; // keyed by date
  unlockedAchievements: UnlockedAchievement[];
  newlyUnlocked: UnlockedAchievement[]; // achievements unlocked in this app session, for celebratory UI

  // ---- lifecycle ----
  initialize: () => Promise<void>;

  // ---- settings ----
  updateSettings: (patch: Partial<Settings>) => Promise<void>;

  // ---- routine config ----
  setRoutineConfig: (config: RoutineConfig) => Promise<void>;
  resetRoutineToDefault: () => Promise<void>;

  // ---- sessions / routine execution ----
  getSession: (date: string) => Session;
  startTodaySession: () => Promise<Session>;
  logStep: (date: string, step: LoggedStep) => Promise<void>;
  finishSession: (date: string) => Promise<Session>;
  setNotes: (date: string, notes: string) => Promise<void>;
  deleteSessionData: (date: string) => Promise<void>;

  // ---- achievements ----
  checkAchievements: () => Promise<void>;
  clearNewlyUnlocked: () => void;

  // ---- backup restore hook (called after import to refresh store from DB) ----
  reloadFromDb: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  isInitialized: false,
  settings: defaultSettings,
  routine: defaultRoutine,
  sessions: {},
  unlockedAchievements: [],
  newlyUnlocked: [],

  initialize: async () => {
    if (get().isInitialized) return;

    let settings = await db.getSettings();
    if (!settings) {
      settings = defaultSettings;
      await db.putSettings(settings);
    }

    let routine = await db.getRoutineConfig();
    if (!routine) {
      routine = defaultRoutine;
      await db.putRoutineConfig(routine);
    }

    const sessionList = await db.getAllSessions();
    const sessions: Record<string, Session> = {};
    for (const s of sessionList) sessions[s.date] = s;

    const unlockedAchievements = await db.getUnlockedAchievements();

    set({ settings, routine, sessions, unlockedAchievements, isInitialized: true });
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    await db.putSettings(next);
  },

  setRoutineConfig: async (config) => {
    set({ routine: config });
    await db.putRoutineConfig(config);
  },

  resetRoutineToDefault: async () => {
    set({ routine: defaultRoutine });
    await db.putRoutineConfig(defaultRoutine);
  },

  getSession: (date) => {
    return get().sessions[date] ?? emptySession(date);
  },

  startTodaySession: async () => {
    const date = todayKey();
    const existing = get().sessions[date];
    if (existing && existing.startedAt) return existing;

    const session: Session = {
      ...emptySession(date),
      ...existing,
      startedAt: new Date().toISOString(),
      status: 'partial'
    };
    set((state) => ({ sessions: { ...state.sessions, [date]: session } }));
    await db.putSession(session);
    return session;
  },

  logStep: async (date, step) => {
    const current = get().sessions[date] ?? emptySession(date);
    const otherSteps = current.steps.filter((s) => s.exerciseId !== step.exerciseId);
    const steps = [...otherSteps, step];
    const totalSecondsSpent = steps.reduce((sum, s) => sum + s.secondsSpent, 0);

    const updated: Session = {
      ...current,
      steps,
      totalSecondsSpent,
      status: current.status === 'not-started' ? 'partial' : current.status
    };

    set((state) => ({ sessions: { ...state.sessions, [date]: updated } }));
    await db.putSession(updated);
  },

  finishSession: async (date) => {
    const current = get().sessions[date] ?? emptySession(date);
    const totalExercises = get().routine.exercises.length;
    const completedCount = current.steps.filter((s) => s.completed).length;

    let status: Session['status'] = 'partial';
    if (completedCount === 0) status = 'not-started';
    else if (completedCount >= totalExercises) status = 'completed';

    const updated: Session = {
      ...current,
      finishedAt: new Date().toISOString(),
      status
    };

    set((state) => ({ sessions: { ...state.sessions, [date]: updated } }));
    await db.putSession(updated);
    await get().checkAchievements();
    return updated;
  },

  setNotes: async (date, notes) => {
    const current = get().sessions[date] ?? emptySession(date);
    const updated = { ...current, notes };
    set((state) => ({ sessions: { ...state.sessions, [date]: updated } }));
    await db.putSession(updated);
  },

  deleteSessionData: async (date) => {
    set((state) => {
      const next = { ...state.sessions };
      delete next[date];
      return { sessions: next };
    });
    await db.deleteSession(date);
  },

  checkAchievements: async () => {
    const sessions = Object.values(get().sessions);
    const streak = calculateStreak(sessions);
    const totalSessions = sessions.filter((s) => s.status === 'completed' || s.status === 'partial').length;
    const totalExercises = sessions.reduce((sum, s) => sum + s.steps.filter((st) => st.completed).length, 0);

    const already = new Set(get().unlockedAchievements.map((a) => a.id));
    const toUnlock: UnlockedAchievement[] = [];

    for (const def of achievementsCatalog as {
      id: string;
      goal: number;
      metric: 'streak' | 'totalSessions' | 'totalExercises';
    }[]) {
      if (already.has(def.id)) continue;
      const value = def.metric === 'streak' ? streak : def.metric === 'totalSessions' ? totalSessions : totalExercises;
      if (value >= def.goal) {
        toUnlock.push({ id: def.id, unlockedAt: new Date().toISOString() });
      }
    }

    if (toUnlock.length > 0) {
      const next = [...get().unlockedAchievements, ...toUnlock];
      set({ unlockedAchievements: next, newlyUnlocked: [...get().newlyUnlocked, ...toUnlock] });
      for (const a of toUnlock) await db.putUnlockedAchievement(a);
    }
  },

  clearNewlyUnlocked: () => set({ newlyUnlocked: [] }),

  reloadFromDb: async () => {
    set({ isInitialized: false });
    await get().initialize();
  }
}));

// Re-export the id generator so components that create LoggedStep entries can use it consistently.
export { generateId };
