import { motion } from 'framer-motion';

interface TimerRingProps {
  secondsLeft: number;
  progress: number; // 0 -> 1
  size?: number;
  accent?: 'teal' | 'coral';
}

/** Big circular countdown, styled after Apple Health / Google Fit activity rings. */
export default function TimerRing({ secondsLeft, progress, size = 220, accent = 'teal' }: TimerRingProps) {
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * progress;
  const color = accent === 'teal' ? '#0F766E' : '#F15A2F';
  const track = accent === 'teal' ? '#D7F0EB' : '#FFE1D6';

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={stroke} fill="none" className="dark:opacity-20" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.3, ease: 'linear' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-5xl font-bold text-ink-900 dark:text-white tabular-nums">
          {minutes}:{String(seconds).padStart(2, '0')}
        </span>
        <span className="text-sm text-ink-800/50 dark:text-ink-100/50 mt-1">restante</span>
      </div>
    </div>
  );
}
