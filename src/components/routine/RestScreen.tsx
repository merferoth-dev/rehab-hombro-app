import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, SkipForward } from 'lucide-react';
import TimerRing from './TimerRing';
import Button from '../ui/Button';
import { useTimer } from '@/hooks/useTimer';
import { playSound, vibrate } from '@/services/audio';
import { useAppStore } from '@/store/useAppStore';

interface RestScreenProps {
  defaultSeconds: number;
  options: number[];
  onDone: () => void;
}

export default function RestScreen({ defaultSeconds, options, onDone }: RestScreenProps) {
  const { soundEnabled, vibrationEnabled } = useAppStore((s) => ({
    soundEnabled: s.settings.soundEnabled,
    vibrationEnabled: s.settings.vibrationEnabled
  }));
  const [duration, setDuration] = useState(defaultSeconds);
  const [started, setStarted] = useState(false);

  const { secondsLeft, progress, start, reset } = useTimer(duration, {
    onComplete: () => {
      playSound('rest-end', soundEnabled);
      vibrate(120, vibrationEnabled);
      onDone();
    }
  });

  useEffect(() => {
    playSound('rest-start', soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectDuration = (seconds: number) => {
    setDuration(seconds);
    reset(seconds);
    setStarted(false);
  };

  const beginRest = () => {
    setStarted(true);
    start();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="flex flex-col items-center justify-center gap-6 py-6"
    >
      <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
        <Coffee size={22} />
        <h2 className="font-display text-xl font-semibold">Descanso</h2>
      </div>

      <TimerRing secondsLeft={secondsLeft} progress={progress} accent="coral" />

      {!started && (
        <div className="flex gap-2">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => selectDuration(opt)}
              className={`px-4 py-2 rounded-xl font-medium text-sm transition-colors ${
                duration === opt
                  ? 'bg-coral-500 text-white'
                  : 'bg-ink-100 dark:bg-white/5 text-ink-800 dark:text-ink-100'
              }`}
            >
              {opt}s
            </button>
          ))}
        </div>
      )}

      <div className="w-full max-w-xs flex flex-col gap-3">
        {!started ? (
          <Button onClick={beginRest} variant="secondary">
            Iniciar descanso
          </Button>
        ) : null}
        <Button onClick={onDone} variant="ghost" icon={<SkipForward size={20} />}>
          Saltar descanso
        </Button>
      </div>
    </motion.div>
  );
}
