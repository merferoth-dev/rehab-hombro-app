import { motion } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from '@/utils/clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg';
  icon?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-teal-600 text-white shadow-soft hover:bg-teal-700 active:bg-teal-800',
  secondary: 'bg-coral-500 text-white shadow-soft hover:bg-coral-600 active:bg-coral-700',
  ghost: 'bg-transparent text-teal-700 dark:text-teal-200 hover:bg-teal-50 dark:hover:bg-teal-900/40',
  danger: 'bg-transparent text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40'
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  md: 'text-base py-3 px-5 rounded-2xl',
  lg: 'text-lg py-4 px-6 rounded-2xl'
};

/** Large, thumb-friendly button used throughout the app, with a subtle tap animation. */
export default function Button({
  variant = 'primary',
  size = 'lg',
  icon,
  fullWidth = true,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      className={clsx(
        'font-display font-semibold flex items-center justify-center gap-2 transition-colors select-none',
        'disabled:opacity-50 disabled:pointer-events-none',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      disabled={disabled}
      {...(rest as any)}
    >
      {icon}
      {children}
    </motion.button>
  );
}
