import AchievementBadge from '@/components/achievements/AchievementBadge';
import { useAppStore } from '@/store/useAppStore';
import achievementsCatalog from '@/data/achievements.json';
import type { Achievement } from '@/types';

export default function Achievements() {
  const unlocked = useAppStore((s) => s.unlockedAchievements);
  const unlockedMap = new Map(unlocked.map((u) => [u.id, u.unlockedAt]));

  const catalog = achievementsCatalog as Achievement[];

  return (
    <div className="px-4 pt-8 pb-6 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white mb-1">Logros</h1>
      <p className="text-sm text-ink-800/50 dark:text-ink-100/40 mb-5">
        {unlocked.length} de {catalog.length} desbloqueados
      </p>

      <div className="grid grid-cols-2 gap-3">
        {catalog.map((a) => (
          <AchievementBadge
            key={a.id}
            achievement={a}
            unlocked={unlockedMap.has(a.id)}
            unlockedAt={unlockedMap.get(a.id)}
          />
        ))}
      </div>
    </div>
  );
}
