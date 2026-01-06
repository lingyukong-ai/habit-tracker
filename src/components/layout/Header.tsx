import type { ReactNode } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '../../utils/cn';

interface HeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  className?: string;
  showThemeToggle?: boolean;
}

export function Header({
  title,
  subtitle,
  children,
  className,
  showThemeToggle = true,
}: HeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30',
        'px-4 pt-4 pb-3',
        'bg-gradient-to-b from-[var(--color-background)] to-transparent',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {children}
          {showThemeToggle && <ThemeToggle />}
        </div>
      </div>
    </header>
  );
}

