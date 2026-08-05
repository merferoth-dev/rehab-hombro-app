/**
 * Core domain types for the Shoulder Rehab tracking app.
 * Keeping these centralized makes the data model easy to evolve
 * (e.g. adding new exercise kinds) without hunting through the codebase.
 */

/** The different timing "shapes" an exercise step can have. */
export type StepKind =
  | 'heat' // warm-up heat application, single configurable countdown
  | 'multi-timer' // several independent named timers (e.g. pendulum: circles, front/back, side, free)
  | 'reps-hold' // N repetitions, each held for a fixed duration (e.g. wall slides)
  | 'reps-hold-choice' // like reps-hold but the user picks the rep count (5 or 10)
  | 'info'; // purely informational step, no timer (rare, kept for extensibility)

/** A single named timer inside a "multi-timer" exercise (e.g. Pendulum). */
export interface SubTimer {
  id: string;
  label: string;
  seconds: number;
}

/** Definition of one exercise/step in a routine. Loaded from JSON so it is user-customizable. */
export interface ExerciseDef {
  id: string;
  order: number;
  name: string;
  kind: StepKind;
  description: string;
  instructions: string[]; // bullet-point explanation of the movement
  illustration: string; // key used to pick an SVG illustration component
  /** heat / info */
  durationSeconds?: number;
  /** reps-hold */
  reps?: number;
  holdSeconds?: number;
  prepSeconds?: number; // time to get into position before the hold starts, e.g. "sube lentamente"
  /** reps-hold-choice */
  repsOptions?: number[];
  /** multi-timer */
  subTimers?: SubTimer[];
	/** optional MP4 video */
	video?: string;
}

/** The full routine configuration, loaded from data/exercises.json (or a user-imported file). */
export interface RoutineConfig {
  version: number;
  name: string;
  restSecondsOptions: number[];
  defaultRestSeconds: number;
  exercises: ExerciseDef[];
}

/** Status of a single logged sub-step (a rep, a sub-timer, the heat step) within a session. */
export interface LoggedStep {
  exerciseId: string;
  exerciseName: string;
  completed: boolean;
  skipped: boolean;
  secondsSpent: number;
}

/** A completed or in-progress rehab session for one calendar day. */
export interface Session {
  id: string; // `${date}` e.g. '2026-08-05', one session per day
  date: string; // YYYY-MM-DD
  startedAt: string | null; // ISO timestamp
  finishedAt: string | null; // ISO timestamp
  status: 'not-started' | 'partial' | 'completed';
  steps: LoggedStep[];
  totalSecondsSpent: number;
  notes: string;
}

/** User-configurable settings. */
export interface Settings {
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  heatDurationSeconds: number;
  defaultRestSeconds: number;
  reminderMorning: string | null; // "HH:MM"
  reminderEvening: string | null; // "HH:MM"
  remindersEnabled: boolean;
  userName: string;
  // per-exercise overrides (reps / hold seconds) keyed by exercise id
  exerciseOverrides: Record<string, Partial<Pick<ExerciseDef, 'reps' | 'holdSeconds' | 'durationSeconds'>>>;
}

/** A single unlockable achievement. */
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  goal: number;
  metric: 'streak' | 'totalSessions' | 'totalExercises';
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string; // ISO
}

/** Full exportable app state, used for JSON backup / restore. */
export interface ExportBundle {
  exportedAt: string;
  appVersion: string;
  settings: Settings;
  sessions: Session[];
  unlockedAchievements: UnlockedAchievement[];
  routineConfig: RoutineConfig;
}
