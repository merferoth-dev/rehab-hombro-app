import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Sun, Moon, Monitor, Download, Upload, FileJson, RotateCcw, Bell } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { requestNotificationPermission } from '@/services/notifications';
import { downloadBackup, importBackupFromFile, importRoutineFromFile } from '@/services/export';
import type { Settings as SettingsType } from '@/types';

type FormValues = Pick<
  SettingsType,
  'userName' | 'heatDurationSeconds' | 'defaultRestSeconds' | 'reminderMorning' | 'reminderEvening' | 'remindersEnabled'
>;

export default function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const routine = useAppStore((s) => s.routine);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetRoutineToDefault = useAppStore((s) => s.resetRoutineToDefault);
  const reloadFromDb = useAppStore((s) => s.reloadFromDb);

  const backupInputRef = useRef<HTMLInputElement>(null);
  const routineInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { register, handleSubmit, watch } = useForm<FormValues>({
    defaultValues: {
      userName: settings.userName,
      heatDurationSeconds: settings.heatDurationSeconds,
      defaultRestSeconds: settings.defaultRestSeconds,
      reminderMorning: settings.reminderMorning ?? '',
      reminderEvening: settings.reminderEvening ?? '',
      remindersEnabled: settings.remindersEnabled
    }
  });

  // Auto-save the form as the user edits (debounced via watch + submit on blur is simpler here: save on change)
  const values = watch();
  useEffect(() => {
    const timeout = setTimeout(() => {
      handleSubmit(async (data) => {
        await updateSettings({
          userName: data.userName || 'Alexander',
          heatDurationSeconds: Number(data.heatDurationSeconds) || 720,
          defaultRestSeconds: Number(data.defaultRestSeconds) || 60,
          reminderMorning: data.reminderMorning || null,
          reminderEvening: data.reminderEvening || null,
          remindersEnabled: data.remindersEnabled
        });
      })();
    }, 500);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(values)]);

  const setTheme = (theme: SettingsType['theme']) => updateSettings({ theme });

  const toggleReminders = async (checked: boolean) => {
    if (checked) {
      const perm = await requestNotificationPermission();
      if (perm !== 'granted') {
        setStatusMessage('Activa los permisos de notificaciones en tu navegador para recibir recordatorios.');
      }
    }
    await updateSettings({ remindersEnabled: checked });
  };

  const handleExport = async () => {
    await downloadBackup();
    setStatusMessage('Copia de seguridad descargada correctamente.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      await importBackupFromFile(file);
      await reloadFromDb();
      setStatusMessage('Datos importados correctamente.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Error al importar el archivo.');
    }
  };

  const handleImportRoutine = async (file: File) => {
    try {
      await importRoutineFromFile(file);
      await reloadFromDb();
      setStatusMessage('Rutina personalizada cargada correctamente.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Error al importar la rutina.');
    }
  };

  return (
    <div className="px-4 pt-8 pb-6 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white mb-5">Ajustes</h1>

      {statusMessage && (
        <div className="mb-4 text-sm bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-xl p-3">
          {statusMessage}
        </div>
      )}

      {/* Apariencia */}
      <Card className="mb-4">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white mb-3">Apariencia</h2>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'light', label: 'Claro', icon: Sun },
              { key: 'dark', label: 'Oscuro', icon: Moon },
              { key: 'system', label: 'Sistema', icon: Monitor }
            ] as const
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTheme(key)}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-colors ${
                settings.theme === key
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                  : 'border-transparent bg-ink-100 dark:bg-white/5 text-ink-800/60 dark:text-ink-100/50'
              }`}
            >
              <Icon size={18} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Nombre */}
      <Card className="mb-4">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white mb-3">Tu nombre</h2>
        <input
          {...register('userName')}
          className="w-full rounded-xl border border-ink-200 dark:border-white/10 bg-transparent p-3 text-sm text-ink-900 dark:text-white"
        />
      </Card>

      {/* Sonido / vibración */}
      <Card className="mb-4 flex flex-col gap-4">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white">Sonido y vibración</h2>
        <label className="flex items-center justify-between text-sm text-ink-800/80 dark:text-ink-100/70">
          Sonidos
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
            className="w-5 h-5 accent-teal-600"
          />
        </label>
        <label className="flex items-center justify-between text-sm text-ink-800/80 dark:text-ink-100/70">
          Vibración
          <input
            type="checkbox"
            checked={settings.vibrationEnabled}
            onChange={(e) => updateSettings({ vibrationEnabled: e.target.checked })}
            className="w-5 h-5 accent-teal-600"
          />
        </label>
      </Card>

      {/* Duraciones */}
      <Card className="mb-4 flex flex-col gap-4">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white">Duraciones</h2>
        <label className="flex flex-col gap-1 text-sm text-ink-800/80 dark:text-ink-100/70">
          Duración del calor (segundos)
          <input
            type="number"
            min={60}
            step={30}
            {...register('heatDurationSeconds')}
            className="rounded-xl border border-ink-200 dark:border-white/10 bg-transparent p-2.5 text-ink-900 dark:text-white"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-800/80 dark:text-ink-100/70">
          Descanso por defecto entre ejercicios (segundos)
          <input
            type="number"
            min={10}
            step={10}
            {...register('defaultRestSeconds')}
            className="rounded-xl border border-ink-200 dark:border-white/10 bg-transparent p-2.5 text-ink-900 dark:text-white"
          />
        </label>
        <p className="text-xs text-ink-800/40 dark:text-ink-100/30">
          El número de repeticiones y tiempos de mantenimiento por ejercicio se pueden ajustar cargando una rutina
          personalizada en JSON (ver abajo).
        </p>
      </Card>

      {/* Recordatorios */}
      <Card className="mb-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-ink-900 dark:text-white flex items-center gap-2">
            <Bell size={18} /> Recordatorios
          </h2>
          <input
            type="checkbox"
            checked={settings.remindersEnabled}
            onChange={(e) => toggleReminders(e.target.checked)}
            className="w-5 h-5 accent-teal-600"
          />
        </div>
        <label className="flex flex-col gap-1 text-sm text-ink-800/80 dark:text-ink-100/70">
          Hora de la mañana
          <input
            type="time"
            {...register('reminderMorning')}
            className="rounded-xl border border-ink-200 dark:border-white/10 bg-transparent p-2.5 text-ink-900 dark:text-white"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-800/80 dark:text-ink-100/70">
          Hora de la tarde
          <input
            type="time"
            {...register('reminderEvening')}
            className="rounded-xl border border-ink-200 dark:border-white/10 bg-transparent p-2.5 text-ink-900 dark:text-white"
          />
        </label>
      </Card>

      {/* Copia de seguridad */}
      <Card className="mb-4 flex flex-col gap-3">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white">Copia de seguridad</h2>
        <p className="text-xs text-ink-800/50 dark:text-ink-100/40">
          Exporta todo tu progreso a un archivo JSON, o impórtalo para restaurarlo en otro dispositivo.
        </p>
        <Button variant="secondary" onClick={handleExport} icon={<Download size={18} />}>
          Exportar datos (JSON)
        </Button>
        <Button variant="ghost" onClick={() => backupInputRef.current?.click()} icon={<Upload size={18} />}>
          Importar copia de seguridad
        </Button>
        <input
          ref={backupInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleImportBackup(e.target.files[0])}
        />
      </Card>

      {/* Rutina personalizada */}
      <Card className="mb-4 flex flex-col gap-3">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white">Rutina personalizada</h2>
        <p className="text-xs text-ink-800/50 dark:text-ink-100/40">
          Rutina activa: <strong>{routine.name}</strong> ({routine.exercises.length} ejercicios). Puedes cargar tu
          propio archivo JSON con una estructura distinta de ejercicios sin tocar el código.
        </p>
        <Button variant="ghost" onClick={() => routineInputRef.current?.click()} icon={<FileJson size={18} />}>
          Cargar rutina desde JSON
        </Button>
        <input
          ref={routineInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleImportRoutine(e.target.files[0])}
        />
        <Button variant="ghost" onClick={resetRoutineToDefault} icon={<RotateCcw size={18} />}>
          Restaurar rutina por defecto
        </Button>
      </Card>
    </div>
  );
}
