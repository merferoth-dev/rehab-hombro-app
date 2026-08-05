import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import TimerRing from '../TimerRing';
import Button from '../../ui/Button';
import { useTimer } from '@/hooks/useTimer';
import { playSound, vibrate } from '@/services/audio';
import { useAppStore } from '@/store/useAppStore';
import type { ExerciseDef } from '@/types';

interface HeatStepProps {
  exercise: ExerciseDef;
  durationSeconds: number;
  onComplete: (secondsSpent: number) => void;
}

export default function HeatStep({ exercise, durationSeconds, onComplete }: HeatStepProps) {
  const { soundEnabled, vibrationEnabled } = useAppStore((s) => ({
    soundEnabled: s.settings.soundEnabled,
    vibrationEnabled: s.settings.vibrationEnabled
  }));
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);

  const { secondsLeft, progress, start } = useTimer(durationSeconds, {
    onComplete: () => {
      playSound('timer-end', soundEnabled);
      vibrate([80, 60, 80], vibrationEnabled);
      setDone(true);
    }
  });

  const handleStart = () => {
    playSound('exercise-start', soundEnabled);
    setStarted(true);
    start();
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <CheckCircle2 size={64} className="text-teal-600 dark:text-teal-400" />
        <p className="font-display text-xl font-semibold text-ink-900 dark:text-white">✔ Calor completado</p>
        <Button onClick={() => onComplete(durationSeconds)}>Continuar</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <TimerRing secondsLeft={secondsLeft} progress={progress} />
      {!started && (
        <Button onClick={handleStart} className="max-w-xs">
          Iniciar calor
        </Button>
      )}
      {started && <p className="text-ink-800/60 dark:text-ink-100/60 text-sm">Mantén el calor sobre el hombro, sin prisa.</p>}
      <p className="text-xs text-ink-800/40 dark:text-ink-100/40">{exercise.description}</p>
    </div>
  );
}
