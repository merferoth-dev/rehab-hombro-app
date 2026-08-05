import type { HTMLAttributes } from 'react';
import clsx from '@/utils/clsx';

export default function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        'bg-white dark:bg-ink-800 rounded-xl2 shadow-card p-5 border border-ink-100/60 dark:border-white/5',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
