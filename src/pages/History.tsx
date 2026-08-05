import { useState } from 'react';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import Card from '@/components/ui/Card';
import CalendarGrid from '@/components/calendar/CalendarGrid';
import { useAppStore } from '@/store/useAppStore';
import { todayKey, formatLongDate, formatTime, formatDuration } from '@/utils/date';

export default function History() {
  const [selectedDay, setSelectedDay] = useState(todayKey());
  const sessions = useAppStore((s) => s.sessions);
  const routine = useAppStore((s) => s.routine);
  const setNotes = useAppStore((s) => s.setNotes);

  const session = sessions[selectedDay];
  const completedIds = new Set(session?.steps.filter((s) => s.completed).map((s) => s.exerciseId));
  const missedExercises = routine.exercises.filter((e) => !completedIds.has(e.id));

  return (
    <div className="px-4 pt-8 pb-6 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white mb-5">Historial</h1>

      <Card className="mb-5">
        <CalendarGrid selectedDay={selectedDay} onSelectDay={setSelectedDay} />
      </Card>

      <Card>
        <h2 className="font-display font-semibold text-ink-900 dark:text-white capitalize mb-3">
          {formatLongDate(selectedDay)}
        </h2>

        {!session || session.status === 'not-started' ? (
          <p className="text-sm text-ink-800/50 dark:text-ink-100/40 py-4 text-center">
            No se realizó ninguna actividad este día.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-ink-800/70 dark:text-ink-100/60">
                <Clock size={16} />
                Inicio: {session.startedAt ? formatTime(session.startedAt) : '—'}
              </div>
              <div className="flex items-center gap-2 text-ink-800/70 dark:text-ink-100/60">
                <Clock size={16} />
                Fin: {session.finishedAt ? formatTime(session.finishedAt) : '—'}
              </div>
            </div>
            <p className="text-sm text-ink-800/70 dark:text-ink-100/60">
              Duración total: <strong>{formatDuration(session.totalSecondsSpent)}</strong>
            </p>

            <div>
              <p className="text-xs font-semibold text-ink-800/50 dark:text-ink-100/40 uppercase mb-1.5">Realizados</p>
              <ul className="space-y-1">
                {routine.exercises
                  .filter((e) => completedIds.has(e.id))
                  .map((e) => (
                    <li key={e.id} className="flex items-center gap-2 text-sm text-ink-900 dark:text-white">
                      <CheckCircle2 size={16} className="text-teal-600 dark:text-teal-400" /> {e.name}
                    </li>
                  ))}
                {completedIds.size === 0 && <li className="text-sm text-ink-800/40">Ninguno</li>}
              </ul>
            </div>

            {missedExercises.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-ink-800/50 dark:text-ink-100/40 uppercase mb-1.5">Omitidos</p>
                <ul className="space-y-1">
                  {missedExercises.map((e) => (
                    <li key={e.id} className="flex items-center gap-2 text-sm text-ink-800/50 dark:text-ink-100/40">
                      <XCircle size={16} /> {e.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-ink-800/50 dark:text-ink-100/40 uppercase mb-1.5">Notas</p>
              <textarea
                key={selectedDay}
                defaultValue={session.notes}
                onBlur={(e) => setNotes(selectedDay, e.target.value)}
                placeholder="Añade una nota sobre cómo te sentiste hoy…"
                className="w-full rounded-xl border border-ink-200 dark:border-white/10 bg-transparent p-3 text-sm text-ink-900 dark:text-white placeholder:text-ink-800/30 dark:placeholder:text-ink-100/20 resize-none"
                rows={3}
              />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
