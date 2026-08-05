import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from '@/utils/clsx';
import type { Achievement } from '@/types';

interface AchievementBadgeProps {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
}

export default function AchievementBadge({ achievement, unlocked, unlockedAt }: AchievementBadgeProps) {
  // Icons are referenced by name string in the JSON catalog so achievements stay data-driven.
  const IconComponent = (Icons as unknown as Record<string, Icons.LucideIcon>)[achievement.icon] ?? Icons.Award;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={clsx(
        'flex flex-col items-center text-center gap-2 p-4 rounded-xl2 border',
        unlocked
          ? 'bg-white dark:bg-ink-800 border-teal-200 dark:border-teal-800 shadow-card'
          : 'bg-ink-100/60 dark:bg-white/5 border-transparent opacity-50'
      )}
    >
      <div
        className={clsx(
          'w-14 h-14 rounded-full flex items-center justify-center',
          unlocked ? 'bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300' : 'bg-ink-200 dark:bg-white/10 text-ink-500'
        )}
      >
        <IconComponent size={26} />
      </div>
      <p className="font-display font-semibold text-sm text-ink-900 dark:text-white">{achievement.title}</p>
      <p className="text-xs text-ink-800/50 dark:text-ink-100/40">{achievement.description}</p>
      {unlocked && unlockedAt && (
        <p className="text-[10px] text-teal-600 dark:text-teal-400">
          {new Date(unlockedAt).toLocaleDateString('es-ES')}
        </p>
      )}
    </motion.div>
  );
}
