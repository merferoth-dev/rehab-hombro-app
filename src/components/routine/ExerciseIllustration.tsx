import { motion } from 'framer-motion';
import { videoMap } from "../../assets/videoMap";

/**
 * Simple, soothing animated SVG illustrations representing each movement.
 * We use hand-built SVG + Framer Motion instead of Lottie files: this keeps the
 * app fully self-contained (no external .json animation assets to source/host)
 * while still giving a clear, looping visual cue of the motion for every exercise.
 */

const strokeProps = {
  fill: 'none',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const
};

function Torso() {
  return (
    <>
      <circle cx="100" cy="46" r="16" className="fill-teal-600 dark:fill-teal-400" />
      <path d="M100 62 L100 130" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <path d="M70 150 L100 130 L130 150" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
    </>
  );
}

function HeatIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <Torso />
      <motion.g
        animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '0.6', originY: '0.4' }}
      >
        <ellipse cx="118" cy="80" rx="26" ry="30" className="fill-coral-400/70" />
        <path
          d="M112 66 C104 76 104 86 112 94 C118 88 118 80 112 74"
          className="fill-coral-200"
        />
      </motion.g>
    </svg>
  );
}

function PendulumIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <path d="M40 150 L160 150" stroke="currentColor" strokeWidth="4" className="text-ink-200 dark:text-white/10" />
      <circle cx="100" cy="46" r="16" className="fill-teal-600 dark:fill-teal-400" />
      {/* Inclined torso */}
      <path d="M100 62 L86 118" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <path d="M60 150 L86 118 L112 150" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      {/* Swinging arm, pivoting from the shoulder */}
      <motion.g
        style={{ originX: '86px', originY: '110px' } as any}
        animate={{ rotate: [-25, 25, -25] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M86 110 L86 165" stroke="currentColor" strokeWidth="9" {...strokeProps} className="text-teal-500 dark:text-teal-300" />
        <circle cx="86" cy="170" r="7" className="fill-coral-500" />
      </motion.g>
    </svg>
  );
}

function WallSlidesIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <path d="M150 20 L150 180" stroke="currentColor" strokeWidth="6" className="text-ink-200 dark:text-white/10" />
      <circle cx="90" cy="46" r="16" className="fill-teal-600 dark:fill-teal-400" />
      <path d="M90 62 L90 150" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <path d="M65 170 L90 150 L115 170" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <motion.path
        d="M92 90 L145 90"
        stroke="currentColor"
        strokeWidth="9"
        {...strokeProps}
        className="text-teal-500 dark:text-teal-300"
        animate={{ d: ['M92 130 L145 130', 'M92 45 L145 45', 'M92 130 L145 130'] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', times: [0, 0.5, 1] }}
      />
    </svg>
  );
}

function ExternalRotationIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <circle cx="100" cy="46" r="16" className="fill-teal-600 dark:fill-teal-400" />
      <path d="M100 62 L100 130" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <path d="M70 150 L100 130 L130 150" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      {/* forearms holding a stick, rotating outward */}
      <motion.g
        style={{ originX: '100px', originY: '100px' } as any}
        animate={{ rotate: [-20, 20, -20] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M60 100 L140 100" stroke="currentColor" strokeWidth="7" {...strokeProps} className="text-coral-500" />
        <path d="M100 100 L100 130" stroke="currentColor" strokeWidth="9" {...strokeProps} className="text-teal-500 dark:text-teal-300" />
      </motion.g>
    </svg>
  );
}

function TowelIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <circle cx="100" cy="46" r="16" className="fill-teal-600 dark:fill-teal-400" />
      <path d="M100 62 L100 130" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <path d="M70 150 L100 130 L130 150" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      {/* towel behind the back, one hand pulling up */}
      <motion.path
        d="M75 90 C90 130 110 130 125 150"
        stroke="currentColor"
        strokeWidth="6"
        {...strokeProps}
        className="text-coral-500"
        animate={{ d: ['M75 100 C90 135 110 135 125 160', 'M75 80 C90 120 110 120 125 140', 'M75 100 C90 135 110 135 125 160'] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

function CrossBodyIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <circle cx="100" cy="46" r="16" className="fill-teal-600 dark:fill-teal-400" />
      <path d="M100 62 L100 130" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <path d="M70 150 L100 130 L130 150" stroke="currentColor" strokeWidth="10" {...strokeProps} className="text-teal-600 dark:text-teal-400" />
      <motion.path
        d="M130 80 L70 100"
        stroke="currentColor"
        strokeWidth="9"
        {...strokeProps}
        className="text-coral-500"
        animate={{ d: ['M138 75 L65 95', 'M130 85 L72 100', 'M138 75 L65 95'] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

const map: Record<string, () => JSX.Element> = {
  heat: HeatIllustration,
  pendulum: PendulumIllustration,
  'wall-slides': WallSlidesIllustration,
  'external-rotation': ExternalRotationIllustration,
  towel: TowelIllustration,
  'cross-body': CrossBodyIllustration
};

export default function ExerciseIllustration({
  illustration,
}: {
  illustration: string;
}) {
  const video = videoMap[illustration];

  if (video) {
    return (
      <div className="w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden shadow-xl">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="w-full h-auto"
        >
          <source src={video} type="video/mp4" />
        </video>
      </div>
    );
  }

  const Component = map[illustration] ?? PendulumIllustration;

  return (
    <div className="w-full aspect-square max-w-[220px] mx-auto text-teal-600 dark:text-teal-300">
      <Component />
    </div>
  );
}
