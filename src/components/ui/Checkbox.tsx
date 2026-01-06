import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  color?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, checked = false, onCheckedChange, color, disabled, ...props }, ref) => {
    const handleClick = () => {
      if (!disabled && onCheckedChange) {
        onCheckedChange(!checked);
      }
    };

    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          // Base styles
          'relative inline-flex items-center justify-center',
          'w-7 h-7 rounded-lg',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-500',
          
          // Unchecked state
          !checked && [
            'border-2 border-[var(--color-border-strong)]',
            'bg-[var(--color-surface)]',
            'hover:border-[var(--color-primary)]',
            'hover:bg-[var(--color-surface-elevated)]',
          ],
          
          // Checked state
          checked && 'animate-check',
          
          // Disabled state
          disabled && 'opacity-50 cursor-not-allowed',
          !disabled && 'cursor-pointer',
          
          className
        )}
        style={{
          backgroundColor: checked ? (color || 'var(--color-primary)') : undefined,
          borderColor: checked ? (color || 'var(--color-primary)') : undefined,
        }}
      >
        {checked && (
          <Check 
            className="w-4 h-4 text-white" 
            strokeWidth={3}
          />
        )}
        
        {/* Hidden input for form compatibility */}
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={() => {}}
          className="sr-only"
          {...props}
        />
      </button>
    );
  }
);

Checkbox.displayName = 'Checkbox';

