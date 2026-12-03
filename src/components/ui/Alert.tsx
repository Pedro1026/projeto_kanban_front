import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type AlertProps = {
  variant?: 'error' | 'info';
  children: ReactNode;
  className?: string;
};

export function Alert({ variant = 'error', children, className }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg border px-3.5 py-2.5 text-sm',
        variant === 'error' && 'border-[#F3C4BC] bg-[#FFF3F1] text-[#B74B45]',
        variant === 'info' && 'border-[#B8DAC0] bg-[#EDF5EF] text-[#163832]',
        className,
      )}
    >
      {children}
    </div>
  );
}
