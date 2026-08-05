import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { showReminderNotification, timeStringToMinutes, currentMinutesOfDay } from '@/services/notifications';
import { todayKey } from '@/utils/date';

/**
 * While the app is open (including running as an installed PWA), checks once a minute
 * whether a configured reminder time has just passed and today's session is still
 * incomplete. If so, fires a single local notification for that reminder slot.
 */
export function useReminders() {
  const settings = useAppStore((s) => s.settings);
  const sessions = useAppStore((s) => s.sessions);
  const firedTodayRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Reset the "already fired" guard whenever the day changes.
    const key = todayKey();
    if (!firedTodayRef.current.has(`day:${key}`)) {
      firedTodayRef.current = new Set([`day:${key}`]);
    }
  }, [sessions]);

  useEffect(() => {
    if (!settings.remindersEnabled) return;

    const checkReminders = () => {
      const today = todayKey();
      const session = sessions[today];
      const isDone = session?.status === 'completed';
      if (isDone) return;

      const nowMinutes = currentMinutesOfDay();
      const slots: Array<['morning' | 'evening', string | null]> = [
        ['morning', settings.reminderMorning],
        ['evening', settings.reminderEvening]
      ];

      for (const [slot, time] of slots) {
        if (!time) continue;
        const target = timeStringToMinutes(time);
        const fireKey = `${today}:${slot}`;
        // Fire within a 2-minute window after the target time so we don't miss it
        // between polling ticks, but never fire twice for the same slot/day.
        if (nowMinutes >= target && nowMinutes <= target + 2 && !firedTodayRef.current.has(fireKey)) {
          firedTodayRef.current.add(fireKey);
          showReminderNotification(
            'Rehabilitación de hombro 🏥',
            'Todavía no has hecho tu rutina de hoy. ¡Un pequeño esfuerzo hace la diferencia!'
          );
        }
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 30_000);
    return () => clearInterval(interval);
  }, [settings.remindersEnabled, settings.reminderMorning, settings.reminderEvening, sessions]);
}
