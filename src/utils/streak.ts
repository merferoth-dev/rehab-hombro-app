import type { Session } from '@/types';
import { addDays, todayKey } from './date';

/**
 * Calculates the current consecutive-day streak.
 * A day counts toward the streak if its session status is 'completed' or 'partial'.
 * The streak counts backwards from today (or yesterday, if today hasn't been done yet
 * so an ongoing streak isn't broken just because it's still morning).
 */
export function calculateStreak(sessions: Session[]): number {
  const byDate = new Map(sessions.map((s) => [s.date, s]));
  const today = todayKey();

  const countsForDay = (dateKey: string) => {
    const s = byDate.get(dateKey);
    return s ? s.status === 'completed' || s.status === 'partial' : false;
  };

  let streak = 0;
  let cursor = today;

  // If today isn't done yet, start counting from yesterday instead,
  // so the streak display doesn't drop to 0 before the user has had a chance today.
  if (!countsForDay(cursor)) {
    cursor = addDays(cursor, -1);
  }

  while (countsForDay(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function calculateCompletionRate(sessions: Session[]): number {
  if (sessions.length === 0) return 0;
  const completed = sessions.filter((s) => s.status === 'completed').length;
  return Math.round((completed / sessions.length) * 100);
}
