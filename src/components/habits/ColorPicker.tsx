import { HABIT_COLORS } from '../../types';
import { cn } from '../../utils/cn';
import { Check } from 'lucide-react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ColorPicker({ value, onChange, className }: ColorPickerProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {HABIT_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={cn(
            'w-8 h-8 rounded-full',
            'flex items-center justify-center',
            'transition-all duration-150',
            'hover:scale-110',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-primary)]',
            value === color && 'ring-2 ring-offset-2 ring-[var(--color-text)]'
          )}
          style={{ backgroundColor: color }}
        >
          {value === color && (
            <Check className="w-4 h-4 text-white" strokeWidth={3} />
          )}
        </button>
      ))}
    </div>
  );
}

