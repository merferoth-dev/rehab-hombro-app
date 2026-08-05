import type { ExportBundle, Session, Settings, UnlockedAchievement, RoutineConfig } from '@/types';
import {
  getAllSessions,
  getSettings,
  getUnlockedAchievements,
  getRoutineConfig,
  replaceAllSessions,
  replaceAllAchievements,
  putSettings,
  putRoutineConfig
} from './db';

const APP_VERSION = '1.0.0';

/** Builds a full JSON snapshot of everything stored locally, for backup or device migration. */
export async function buildExportBundle(): Promise<ExportBundle> {
  const [sessions, settings, unlockedAchievements, routineConfig] = await Promise.all([
    getAllSessions(),
    getSettings(),
    getUnlockedAchievements(),
    getRoutineConfig()
  ]);

  if (!settings || !routineConfig) {
    throw new Error('La aplicación todavía no ha terminado de inicializarse.');
  }

  return {
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    settings,
    sessions,
    unlockedAchievements,
    routineConfig
  };
}

/** Triggers a browser download of the current data as a .json file. */
export async function downloadBackup(): Promise<void> {
  const bundle = await buildExportBundle();
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `rehab-hombro-backup-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Basic structural validation before trusting an imported file. */
function isValidBundle(data: unknown): data is ExportBundle {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    Array.isArray(d.sessions) &&
    typeof d.settings === 'object' &&
    typeof d.routineConfig === 'object' &&
    Array.isArray(d.unlockedAchievements)
  );
}

/** Parses and restores a previously exported JSON backup, fully replacing current local data. */
export async function importBackupFromFile(file: File): Promise<void> {
  const text = await file.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }

  if (!isValidBundle(data)) {
    throw new Error('El archivo no tiene el formato esperado de una copia de seguridad.');
  }

  const bundle = data;
  await Promise.all([
    replaceAllSessions(bundle.sessions as Session[]),
    replaceAllAchievements(bundle.unlockedAchievements as UnlockedAchievement[]),
    putSettings(bundle.settings as Settings),
    putRoutineConfig(bundle.routineConfig as RoutineConfig)
  ]);
}

/** Allows loading ONLY a custom routine definition (without touching history/settings). */
export async function importRoutineFromFile(file: File): Promise<RoutineConfig> {
  const text = await file.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  const d = data as Record<string, unknown>;
  if (!d || !Array.isArray(d.exercises) || typeof d.name !== 'string') {
    throw new Error('El archivo no tiene el formato esperado de una rutina (name, exercises...).');
  }
  const config = data as RoutineConfig;
  await putRoutineConfig(config);
  return config;
}
