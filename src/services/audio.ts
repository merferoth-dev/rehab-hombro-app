/**
 * Soft audio cues generated with the Web Audio API.
 * Generating tones in code (instead of shipping mp3 files) keeps the app
 * lightweight and lets us tune the sound to be gentle, never jarring.
 */

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  // Some browsers suspend the context until a user gesture; resume defensively.
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

interface ToneOptions {
  frequency: number;
  duration: number; // seconds
  delay?: number; // seconds from now
  volume?: number; // 0-1
  type?: OscillatorType;
}

function playTone({ frequency, duration, delay = 0, volume = 0.15, type = 'sine' }: ToneOptions) {
  const ctx = getContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  // Gentle attack/release envelope avoids any clicking or harshness.
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.08);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.05);
}

export type SoundEvent = 'exercise-start' | 'timer-end' | 'rest-start' | 'rest-end' | 'routine-complete';

/** Plays the sound associated with a given app event, respecting the user's sound preference. */
export function playSound(event: SoundEvent, soundEnabled: boolean) {
  if (!soundEnabled) return;

  switch (event) {
    case 'exercise-start':
      // A single warm, rising note.
      playTone({ frequency: 440, duration: 0.35, volume: 0.12 });
      break;
    case 'timer-end':
      // Two soft ascending notes, like a gentle "ding-dong".
      playTone({ frequency: 523.25, duration: 0.3, volume: 0.14 });
      playTone({ frequency: 659.25, duration: 0.35, delay: 0.15, volume: 0.14 });
      break;
    case 'rest-start':
      playTone({ frequency: 330, duration: 0.4, volume: 0.1 });
      break;
    case 'rest-end':
      playTone({ frequency: 494, duration: 0.3, volume: 0.12 });
      break;
    case 'routine-complete':
      // A short, satisfying three-note chime.
      playTone({ frequency: 523.25, duration: 0.3, volume: 0.14 });
      playTone({ frequency: 659.25, duration: 0.3, delay: 0.18, volume: 0.14 });
      playTone({ frequency: 783.99, duration: 0.5, delay: 0.36, volume: 0.16 });
      break;
  }
}

/** Triggers a short vibration pattern on supported mobile devices. */
export function vibrate(pattern: number | number[], vibrationEnabled: boolean) {
  if (!vibrationEnabled) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore - vibration is a nice-to-have, never critical.
    }
  }
}
