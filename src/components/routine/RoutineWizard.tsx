import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, ChevronRight, PartyPopper } from 'lucide-react';
import ExerciseIllustration from './ExerciseIllustration';
import RestScreen from './RestScreen';
import HeatStep from './steps/HeatStep';
import MultiTimerStep from './steps/MultiTimerStep';
import RepsHoldStep from './steps/RepsHoldStep';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { playSound } from '@/services/audio';
import { todayKey } from '@/utils/date';
import type { ExerciseDef, LoggedStep } from '@/types';
import messages from '@/data/messages.json';

type Phase = 'intro' | 'active' | 'rest' | 'complete';

export default function RoutineWizard() {
  const navigate = useNavigate();
  const routine = useAppStore((s) => s.routine);
  const settings = useAppStore((s) => s.settings);
  const startTodaySession = useAppStore((s) => s.startTodaySession);
  const logStep = useAppStore((s) => s.logStep);
  const finishSession = useAppStore((s) => s.finishSession);

  const exercises = useMemo(() => [...routine.exercises].sort((a, b) => a.order - b.order), [routine]);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [loggedSteps, setLoggedSteps] = useState<LoggedStep[]>([]);
  const [repsChoice, setRepsChoice] = useState<Record<string, number>>({});

  const exercise = exercises[index];
  const isLast = index === exercises.length - 1;

  const motivationalMessage = useMemo(() => {
    const list = messages.completion;
    return list[Math.floor(Math.random() * list.length)];
  }, []);

  const beginExercise = async () => {
    await startTodaySession();
    playSound('exercise-start', settings.soundEnabled);
    setPhase('active');
  };

  const handleExerciseComplete = async (secondsSpent: number) => {
    const step: LoggedStep = {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      completed: true,
      skipped: false,
      secondsSpent
    };
    setLoggedSteps((prev) => [...prev, step]);
    await logStep(todayKey(), step);

    if (isLast) {
      playSound('routine-complete', settings.soundEnabled);
      await finishSession(todayKey());
      setPhase('complete');
    } else {
      setPhase('rest');
    }
  };

  const goToNextExercise = () => {
    setIndex((i) => i + 1);
    setPhase('intro');
  };

  const getEffectiveValue = <K extends 'reps' | 'holdSeconds' | 'durationSeconds'>(
    ex: ExerciseDef,
    key: K
  ): NonNullable<ExerciseDef[K]> => {
    const override = settings.exerciseOverrides[ex.id]?.[key];
    return (override ?? ex[key]) as NonNullable<ExerciseDef[K]>;
  };

  const exitRoutine = () => navigate('/');

  if (phase === 'complete') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 14 }}
        >
          <PartyPopper size={72} className="text-coral-500" />
        </motion.div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">¡Rutina completada!</h1>
        <p className="text-lg text-teal-700 dark:text-teal-300 font-medium">{motivationalMessage}</p>
        <Card className="w-full max-w-sm text-left">
          <p className="text-sm text-ink-800/60 dark:text-ink-100/60 mb-2">Resumen de hoy</p>
          <ul className="space-y-1">
            {loggedSteps.map((s) => (
              <li key={s.exerciseId} className="flex items-center justify-between text-sm">
                <span className="text-ink-900 dark:text-white">{s.exerciseName}</span>
                <span className="text-teal-600 dark:text-teal-400">✔</span>
              </li>
            ))}
          </ul>
        </Card>
        <Button onClick={() => navigate('/')} className="max-w-xs">
          Volver al inicio
        </Button>
      </div>
    );
  }

  if (phase === 'rest') {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <RestScreen
            defaultSeconds={settings.defaultRestSeconds}
            options={routine.restSecondsOptions}
            onDone={goToNextExercise}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col px-4 pt-4 pb-8">
      <header className="flex items-center justify-between mb-4">
        <button
          onClick={exitRoutine}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-ink-100 dark:bg-white/5 text-ink-800/60 dark:text-ink-100/60"
          aria-label="Salir de la rutina"
        >
          <X size={20} />
        </button>
        <span className="text-sm font-medium text-ink-800/50 dark:text-ink-100/40">
          Ejercicio {index + 1} de {exercises.length}
        </span>
        <div className="w-10" />
      </header>

      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${exercise.id}-${phase}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-sm"
          >
            {phase === 'intro' && (
              <Card className="flex flex-col items-center gap-4 text-center">
                <ExerciseIllustration illustration={exercise.illustration} />
                <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">{exercise.name}</h2>
                <p className="text-ink-800/70 dark:text-ink-100/70 text-sm">{exercise.description}</p>
                <ul className="text-left w-full space-y-1.5 mt-1">
                  {exercise.instructions.map((line, i) => (
                    <li key={i} className="flex gap-2 text-sm text-ink-800/70 dark:text-ink-100/60">
                      <span className="text-teal-600 dark:text-teal-400">•</span>
                      {line}
                    </li>
                  ))}
                </ul>
                <Button onClick={beginExercise} className="mt-2" icon={<ChevronRight size={18} />}>
                  Comenzar
                </Button>
              </Card>
            )}

            {phase === 'active' && exercise.kind === 'heat' && (
              <Card>
                <HeatStep
                  exercise={exercise}
                  durationSeconds={getEffectiveValue(exercise, 'durationSeconds')}
                  onComplete={handleExerciseComplete}
                />
              </Card>
            )}

            {phase === 'active' && exercise.kind === 'multi-timer' && exercise.subTimers && (
              <Card>
                <MultiTimerStep subTimers={exercise.subTimers} onComplete={handleExerciseComplete} />
              </Card>
            )}

            {phase === 'active' && (exercise.kind === 'reps-hold' || exercise.kind === 'reps-hold-choice') && (
              <Card>
                <RepsHoldStep
                  exercise={exercise}
                  reps={repsChoice[exercise.id] ?? getEffectiveValue(exercise, 'reps')}
                  holdSeconds={getEffectiveValue(exercise, 'holdSeconds')}
                  prepSeconds={exercise.prepSeconds ?? 5}
                  repsOptions={exercise.repsOptions}
                  onChangeReps={(reps) => setRepsChoice((prev) => ({ ...prev, [exercise.id]: reps }))}
                  onComplete={handleExerciseComplete}
                />
              </Card>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
