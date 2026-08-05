import { useMemo, type ReactNode } from 'react';
import { Flame, Percent, Dumbbell, Clock, ListChecks, XCircle } from 'lucide-react';
import Card from '@/components/ui/Card';
import WeeklyChart from '@/components/stats/WeeklyChart';
import MonthlyChart from '@/components/stats/MonthlyChart';
import { useAppStore } from '@/store/useAppStore';
import { calculateStreak, calculateCompletionRate } from '@/utils/streak';
import { formatDuration } from '@/utils/date';

function StatTile({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Card className="flex flex-col gap-2 !p-4">
      <div className="w-9 h-9 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300 flex items-center justify-center">
        {icon}
      </div>
      <span className="font-display text-xl font-bold text-ink-900 dark:text-white leading-none">{value}</span>
      <span className="text-xs text-ink-800/50 dark:text-ink-100/40">{label}</span>
    </Card>
  );
}

export default function Stats() {
  const sessions = useAppStore((s) => s.sessions);
  const sessionList = useMemo(() => Object.values(sessions), [sessions]);

  const streak = calculateStreak(sessionList);
  const completionRate = calculateCompletionRate(sessionList);
  const completedSessions = sessionList.filter((s) => s.status === 'completed').length;
  const skippedSessions = sessionList.filter((s) => s.status === 'not-started').length;
  const totalSeconds = sessionList.reduce((sum, s) => sum + s.totalSecondsSpent, 0);
  const totalExercises = sessionList.reduce((sum, s) => sum + s.steps.filter((st) => st.completed).length, 0);

  return (
    <div className="px-4 pt-8 pb-6 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white mb-5">Estadísticas</h1>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatTile icon={<Flame size={18} />} label="Días consecutivos" value={String(streak)} />
        <StatTile icon={<Percent size={18} />} label="Cumplimiento" value={`${completionRate}%`} />
        <StatTile icon={<ListChecks size={18} />} label="Rutinas realizadas" value={String(completedSessions)} />
        <StatTile icon={<XCircle size={18} />} label="Rutinas omitidas" value={String(skippedSessions)} />
        <StatTile icon={<Clock size={18} />} label="Tiempo total" value={formatDuration(totalSeconds)} />
        <StatTile icon={<Dumbbell size={18} />} label="Ejercicios realizados" value={String(totalExercises)} />
      </div>

      <Card className="mb-5">
        <h2 className="font-display font-semibold text-ink-900 dark:text-white mb-2">Esta semana</h2>
        <WeeklyChart />
      </Card>

      <Card>
        <h2 className="font-display font-semibold text-ink-900 dark:text-white mb-2">Este mes</h2>
        <MonthlyChart />
      </Card>
    </div>
  );
}
