import { useState } from 'react';
import { CheckCircle2, Circle, Play } from 'lucide-react';
import TimerRing from '../TimerRing';
import Button from '../../ui/Button';
import { useTimer } from '@/hooks/useTimer';
import { playSound, vibrate } from '@/services/audio';
import { useAppStore } from '@/store/useAppStore';
import type { SubTimer } from '@/types';

interface MultiTimerStepProps {
  subTimers: SubTimer[];
  onComplete: (secondsSpent: number) => void;
}

export default function MultiTimerStep({ subTimers, onComplete }: MultiTimerStepProps) {
  const { soundEnabled, vibrationEnabled } = useAppStore((s) => ({
    soundEnabled: s.settings.soundEnabled,
    vibrationEnabled: s.settings.vibrationEnabled
  }));
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);

  const current = subTimers[activeIndex];
  const totalSeconds = subTimers.reduce((s, t) => s + t.seconds, 0);

  const { secondsLeft, progress, start, reset } = useTimer(current?.seconds ?? 60, {
    onComplete: () => {
      playSound('timer-end', soundEnabled);
      vibrate(100, vibrationEnabled);
      setCompletedIds((prev) => new Set(prev).add(current.id));
      setRunning(false);
    }
  });

  const allDone = completedIds.size === subTimers.length;

  const handleStart = () => {
    playSound('exercise-start', soundEnabled);
    setRunning(true);
    start();
  };

  const goToNextTimer = (index: number) => {
    setActiveIndex(index);
    reset(subTimers[index].seconds);
    setRunning(false);
  };

  if (allDone) {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <CheckCircle2 size={64} className="text-teal-600 dark:text-teal-400" />
        <p className="font-display text-xl font-semibold text-ink-900 dark:text-white">✔ Completo</p>
        <Button onClick={() => onComplete(totalSeconds)}>Continuar</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="flex flex-wrap justify-center gap-2 w-full">
        {subTimers.map((t, i) => {
          const isDone = completedIds.has(t.id);
          const isActive = i === activeIndex;
          return (
            <button
              key={t.id}
              onClick={() => !running && goToNextTimer(i)}
              disabled={running}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-teal-600 text-white'
                  : isDone
                  ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300'
                  : 'bg-ink-100 dark:bg-white/5 text-ink-800/60 dark:text-ink-100/50'
              }`}
            >
              {isDone ? <CheckCircle2 size={14} /> : <Circle size={14} />}
              {t.label}
            </button>
          );
        })}
      </div>

      <TimerRing secondsLeft={secondsLeft} progress={progress} />

      <p className="font-display text-lg font-semibold text-ink-900 dark:text-white">{current.label}</p>

      {!running && (
        <Button onClick={handleStart} className="max-w-xs" icon={<Play size={18} />}>
          Comenzar
        </Button>
      )}
    </div>
  );
}
