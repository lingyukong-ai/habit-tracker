import { useState } from 'react';
import { HABIT_EMOJIS } from '../../types';
import { cn } from '../../utils/cn';

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  className?: string;
}

export function EmojiPicker({ value, onChange, className }: EmojiPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (emoji: string) => {
    onChange(emoji);
    setIsOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      {/* Selected emoji button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-16 h-16 rounded-xl',
          'glass',
          'flex items-center justify-center',
          'text-3xl',
          'hover:bg-[var(--color-surface-elevated)]',
          'transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
        )}
      >
        {value || '❓'}
      </button>

      {/* Emoji grid */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Picker */}
          <div
            className={cn(
              'absolute top-full left-0 mt-2 z-20',
              'glass-elevated rounded-xl p-3',
              'animate-scale-in',
              'max-h-48 overflow-y-auto',
            )}
          >
            <div className="grid grid-cols-8 gap-1">
              {HABIT_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleSelect(emoji)}
                  className={cn(
                    'w-9 h-9 rounded-lg',
                    'flex items-center justify-center',
                    'text-xl',
                    'hover:bg-[var(--color-surface)]',
                    'transition-all duration-150',
                    value === emoji && 'bg-[var(--color-primary)]/20 ring-2 ring-[var(--color-primary)]'
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

