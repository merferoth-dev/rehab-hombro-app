import { useState } from 'react';
import { CheckCircle2, ChevronLeft, SkipForward } from 'lucide-react';
import TimerRing from '../TimerRing';
import Button from '../../ui/Button';
import { useTimer } from '@/hooks/useTimer';
import { playSound, vibrate } from '@/services/audio';
import { useAppStore } from '@/store/useAppStore';
import type { ExerciseDef } from '@/types';

interface RepsHoldStepProps {
  exercise: ExerciseDef;
  reps: number;
  holdSeconds: number;
  prepSeconds: number;
  repsOptions?: number[];
  onChangeReps?: (reps: number) => void;
  onComplete: (secondsSpent: number) => void;
}

type Phase = 'choose-reps' | 'ready' | 'prep' | 'hold' | 'rep-done' | 'all-done';

export default function RepsHoldStep({
  exercise,
  reps,
  holdSeconds,
  prepSeconds,
  repsOptions,
  onChangeReps,
  onComplete
}: RepsHoldStepProps) {
  const { soundEnabled, vibrationEnabled } = useAppStore((s) => ({
    soundEnabled: s.settings.soundEnabled,
    vibrationEnabled: s.settings.vibrationEnabled
  }));
  const [phase, setPhase] = useState<Phase>(repsOptions ? 'choose-reps' : 'ready');
  const [currentRep, setCurrentRep] = useState(1);
  const [secondsSpent, setSecondsSpent] = useState(0);

  const prepTimer = useTimer(prepSeconds, {
    onComplete: () => {
      setPhase('hold');
      playSound('exercise-start', soundEnabled);
      holdTimer.reset(holdSeconds);
      holdTimer.start();
    }
  });

  const holdTimer = useTimer(holdSeconds, {
    onComplete: () => {
      playSound('timer-end', soundEnabled);
      vibrate(120, vibrationEnabled);
      setSecondsSpent((s) => s + holdSeconds + prepSeconds);
      setPhase('rep-done');
    }
  });

  const startRep = () => {
    setPhase('prep');
    prepTimer.reset(prepSeconds);
    prepTimer.start();
  };

  const nextRep = () => {
    if (currentRep >= reps) {
      setPhase('all-done');
    } else {
      setCurrentRep((r) => r + 1);
      setPhase('ready');
    }
  };

  const previousRep = () => {
    if (currentRep > 1) {
      setCurrentRep((r) => r - 1);
      setPhase('ready');
    }
  };

  const skipRep = () => {
    if (currentRep >= reps) {
      setPhase('all-done');
    } else {
      setCurrentRep((r) => r + 1);
      setPhase('ready');
    }
  };

  if (phase === 'choose-reps' && repsOptions) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <p className="text-ink-800/70 dark:text-ink-100/70 text-center max-w-xs">
          Elige cuántas repeticiones quieres realizar hoy.
        </p>
        <div className="flex gap-3">
          {repsOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                onChangeReps?.(opt);
                setPhase('ready');
              }}
              className="w-24 h-24 rounded-2xl bg-teal-50 dark:bg-teal-900/30 border-2 border-teal-200 dark:border-teal-700 flex flex-col items-center justify-center gap-1 hover:border-teal-500 transition-colors"
            >
              <span className="font-display text-3xl font-bold text-teal-700 dark:text-teal-300">{opt}</span>
              <span className="text-xs text-ink-800/50 dark:text-ink-100/50">repeticiones</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'all-done') {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <CheckCircle2 size={64} className="text-teal-600 dark:text-teal-400" />
        <p className="font-display text-xl font-semibold text-ink-900 dark:text-white">✔ Completo</p>
        <Button onClick={() => onComplete(secondsSpent)}>Continuar</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      <div className="flex items-center gap-2">
        {Array.from({ length: reps }).map((_, i) => (
          <span
            key={i}
            className={`w-2.5 h-2.5 rounded-full ${
              i + 1 < currentRep
                ? 'bg-teal-600'
                : i + 1 === currentRep
                ? 'bg-coral-500'
                : 'bg-ink-200 dark:bg-white/10'
            }`}
          />
        ))}
      </div>
      <p className="font-display text-lg font-semibold text-ink-900 dark:text-white">
        Repetición {currentRep} de {reps}
      </p>

      {phase === 'ready' && (
        <>
          <p className="text-sm text-ink-800/60 dark:text-ink-100/60 text-center max-w-xs">{exercise.description}</p>
          <Button onClick={startRep} className="max-w-xs">
            {currentRep === 1 ? 'Comenzar' : 'Siguiente repetición'}
          </Button>
        </>
      )}

      {phase === 'prep' && (
        <>
          <TimerRing secondsLeft={prepTimer.secondsLeft} progress={prepTimer.progress} accent="coral" size={180} />
          <p className="text-sm text-ink-800/60 dark:text-ink-100/60">Sube lentamente y colócate en posición…</p>
        </>
      )}

      {phase === 'hold' && (
        <>
          <TimerRing secondsLeft={holdTimer.secondsLeft} progress={holdTimer.progress} size={200} />
          <p className="text-sm text-ink-800/60 dark:text-ink-100/60">Mantén la posición</p>
        </>
      )}

      {phase === 'rep-done' && (
        <>
          <CheckCircle2 size={56} className="text-teal-600 dark:text-teal-400" />
          <p className="font-display font-semibold text-ink-900 dark:text-white">✔ Repetición completada</p>
          <Button onClick={nextRep}>{currentRep >= reps ? 'Finalizar' : 'Siguiente'}</Button>
        </>
      )}

      {(phase === 'ready' || phase === 'rep-done') && (
        <div className="flex gap-4 mt-1">
          <button
            onClick={previousRep}
            disabled={currentRep <= 1}
            className="flex items-center gap-1 text-sm text-ink-800/50 dark:text-ink-100/40 disabled:opacity-30"
          >
            <ChevronLeft size={16} /> Anterior
          </button>
          <button onClick={skipRep} className="flex items-center gap-1 text-sm text-ink-800/50 dark:text-ink-100/40">
            <SkipForward size={16} /> Saltar repetición
          </button>
        </div>
      )}
    </div>
  );
}
