import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center font-medium rounded-xl',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'active:scale-[0.98]',
          
          // Size variants
          size === 'sm' && 'px-3 py-1.5 text-sm min-h-[32px]',
          size === 'md' && 'px-4 py-2 text-base min-h-[44px]',
          size === 'lg' && 'px-6 py-3 text-lg min-h-[52px]',
          
          // Color variants
          variant === 'primary' && [
            'bg-gradient-to-r from-emerald-500 to-teal-500',
            'text-white shadow-lg shadow-emerald-500/25',
            'hover:from-emerald-600 hover:to-teal-600',
            'hover:shadow-xl hover:shadow-emerald-500/30',
            'focus-visible:ring-emerald-500',
          ],
          variant === 'secondary' && [
            'glass',
            'text-[var(--color-text)]',
            'hover:bg-[var(--color-surface-elevated)]',
            'focus-visible:ring-emerald-500',
          ],
          variant === 'ghost' && [
            'bg-transparent',
            'text-[var(--color-text)]',
            'hover:bg-[var(--color-surface)]',
            'focus-visible:ring-emerald-500',
          ],
          variant === 'danger' && [
            'bg-gradient-to-r from-red-500 to-rose-500',
            'text-white shadow-lg shadow-red-500/25',
            'hover:from-red-600 hover:to-rose-600',
            'hover:shadow-xl hover:shadow-red-500/30',
            'focus-visible:ring-red-500',
          ],
          
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

