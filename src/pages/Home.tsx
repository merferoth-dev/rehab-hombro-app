import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Flame, CheckCircle2 } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import { useAppStore } from '@/store/useAppStore';
import { todayKey, formatLongDate } from '@/utils/date';
import { calculateStreak } from '@/utils/streak';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function Home() {
  const navigate = useNavigate();
  const settings = useAppStore((s) => s.settings);
  const routine = useAppStore((s) => s.routine);
  const sessions = useAppStore((s) => s.sessions);

  const today = todayKey();
  const todaySession = sessions[today];
  const totalExercises = routine.exercises.length;
  const completedCount = todaySession?.steps.filter((s) => s.completed).length ?? 0;
  const percent = totalExercises > 0 ? Math.round((completedCount / totalExercises) * 100) : 0;
  const isDone = todaySession?.status === 'completed';

  const streak = useMemo(() => calculateStreak(Object.values(sessions)), [sessions]);

  return (
    <div className="px-4 pt-8 pb-6 max-w-md mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          {greeting()} {settings.userName} 👋
        </h1>
        <p className="text-ink-800/60 dark:text-ink-100/60 mt-1">
          {isDone ? 'Ya completaste tu rehabilitación de hoy.' : 'Hoy toca hacer tu rehabilitación.'}
        </p>
        <p className="text-xs text-ink-800/40 dark:text-ink-100/30 mt-0.5 capitalize">{formatLongDate(today)}</p>
      </motion.div>

      {streak > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2 bg-coral-50 dark:bg-coral-900/20 text-coral-600 dark:text-coral-300 rounded-full px-4 py-2 mb-5 w-fit"
        >
          <Flame size={18} />
          <span className="font-semibold text-sm">{streak} días seguidos</span>
        </motion.div>
      )}

      <Card className="mb-5">
        <ProgressBar percent={percent} label="Hoy" />
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">Rutina de hoy</h2>
          {isDone && <CheckCircle2 className="text-teal-600 dark:text-teal-400" size={22} />}
        </div>
        <p className="text-sm text-ink-800/60 dark:text-ink-100/60">
          {routine.exercises.length} ejercicios · calor + péndulo + fortalecimiento
        </p>
        <ul className="flex flex-col gap-1.5">
          {routine.exercises
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((ex) => {
              const done = todaySession?.steps.some((s) => s.exerciseId === ex.id && s.completed);
              return (
                <li key={ex.id} className="flex items-center gap-2 text-sm">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${done ? 'bg-teal-500' : 'bg-ink-300 dark:bg-white/20'}`}
                  />
                  <span className={done ? 'text-ink-800/40 dark:text-ink-100/30 line-through' : 'text-ink-800/80 dark:text-ink-100/70'}>
                    {ex.name}
                  </span>
                </li>
              );
            })}
        </ul>
        <Button onClick={() => navigate('/rutina')} icon={<Play size={20} fill="currentColor" />} className="mt-1">
          {isDone ? 'Repetir rutina' : percent > 0 ? 'Continuar rutina' : 'Comenzar rutina'}
        </Button>
      </Card>
    </div>
  );
}
