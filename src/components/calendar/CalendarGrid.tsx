import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { daysInMonth, dateKeyToDate, todayKey } from '@/utils/date';
import { useAppStore } from '@/store/useAppStore';
import clsx from '@/utils/clsx';

interface CalendarGridProps {
  onSelectDay: (day: string) => void;
  selectedDay: string;
}

const statusColor: Record<string, string> = {
  completed: 'bg-teal-500',
  partial: 'bg-amber-400',
  'not-started': 'bg-transparent'
};

const WEEKDAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function CalendarGrid({ onSelectDay, selectedDay }: CalendarGridProps) {
  const sessions = useAppStore((s) => s.sessions);
  const [monthOffset, setMonthOffset] = useState(0);

  const baseDate = new Date();
  baseDate.setMonth(baseDate.getMonth() + monthOffset);
  const monthKey = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}`;
  const days = daysInMonth(monthKey);
  const monthLabel = baseDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  // Monday-first offset for the first day of the month
  const firstDayIndex = (dateKeyToDate(days[0]).getDay() + 6) % 7;
  const leadingBlanks = Array.from({ length: firstDayIndex });

  const today = todayKey();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setMonthOffset((m) => m - 1)}
          className="w-9 h-9 rounded-full bg-ink-100 dark:bg-white/5 flex items-center justify-center"
          aria-label="Mes anterior"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-display font-semibold capitalize text-ink-900 dark:text-white">{monthLabel}</span>
        <button
          onClick={() => setMonthOffset((m) => Math.min(0, m + 1))}
          disabled={monthOffset === 0}
          className="w-9 h-9 rounded-full bg-ink-100 dark:bg-white/5 flex items-center justify-center disabled:opacity-30"
          aria-label="Mes siguiente"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-ink-800/40 dark:text-ink-100/30">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {leadingBlanks.map((_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map((day) => {
          const session = sessions[day];
          const status = session?.status ?? 'not-started';
          const isToday = day === today;
          const isSelected = day === selectedDay;
          const isFuture = day > today;

          return (
            <button
              key={day}
              onClick={() => !isFuture && onSelectDay(day)}
              disabled={isFuture}
              className={clsx(
                'aspect-square rounded-xl flex flex-col items-center justify-center gap-0.5 text-sm transition-colors',
                isSelected ? 'ring-2 ring-teal-500' : '',
                isFuture ? 'opacity-25' : 'hover:bg-ink-100 dark:hover:bg-white/5',
                isToday ? 'font-bold' : 'font-medium text-ink-800/80 dark:text-ink-100/70'
              )}
            >
              <span>{dateKeyToDate(day).getDate()}</span>
              <span className={clsx('w-1.5 h-1.5 rounded-full', statusColor[status])} />
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs text-ink-800/50 dark:text-ink-100/40">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Completado
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Parcial
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border border-ink-300 dark:border-white/20" /> No realizado
        </div>
      </div>
    </div>
  );
}
