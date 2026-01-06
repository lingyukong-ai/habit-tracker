import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          // Base styles
          'w-full px-4 py-3 rounded-xl',
          'text-base text-[var(--color-text)]',
          'placeholder:text-[var(--color-text-muted)]',
          
          // Glass effect
          'glass',
          
          // Focus styles
          'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]',
          'focus:border-transparent',
          
          // Disabled state
          'disabled:opacity-50 disabled:cursor-not-allowed',
          
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';

// Textarea variant
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          // Base styles
          'w-full px-4 py-3 rounded-xl',
          'text-base text-[var(--color-text)]',
          'placeholder:text-[var(--color-text-muted)]',
          'resize-none',
          
          // Glass effect
          'glass',
          
          // Focus styles
          'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]',
          'focus:border-transparent',
          
          // Disabled state
          'disabled:opacity-50 disabled:cursor-not-allowed',
          
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

