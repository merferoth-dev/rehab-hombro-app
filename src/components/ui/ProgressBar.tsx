import { motion } from 'framer-motion';

interface ProgressBarProps {
  percent: number; // 0-100
  label?: string;
  height?: number;
}

export default function ProgressBar({ percent, label, height = 16 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-sm font-medium text-ink-800/70 dark:text-ink-100/70">{label}</span>
          <span className="font-display font-bold text-teal-700 dark:text-teal-300 text-lg">{clamped}%</span>
        </div>
      )}
      <div
        className="w-full bg-teal-100 dark:bg-ink-900 rounded-full overflow-hidden"
        style={{ height }}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-600"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}
