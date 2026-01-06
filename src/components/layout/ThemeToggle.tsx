import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/cn';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        'relative p-2 rounded-xl',
        'glass',
        'hover:bg-[var(--color-surface-elevated)]',
        'transition-all duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
        className
      )}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <div className="relative w-6 h-6">
        <Sun
          className={cn(
            'absolute inset-0 w-6 h-6 text-amber-500',
            'transition-all duration-300',
            theme === 'light' ? 'opacity-100 rotate-0' : 'opacity-0 rotate-90'
          )}
        />
        <Moon
          className={cn(
            'absolute inset-0 w-6 h-6 text-indigo-400',
            'transition-all duration-300',
            theme === 'dark' ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'
          )}
        />
      </div>
    </button>
  );
}

