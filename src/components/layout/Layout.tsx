import type { ReactNode } from 'react';
import { Navigation } from './Navigation';
import { cn } from '../../utils/cn';

interface LayoutProps {
  children: ReactNode;
  className?: string;
}

export function Layout({ children, className }: LayoutProps) {
  return (
    <div className="min-h-screen min-h-[100dvh] pb-24">
      <main className={cn('max-w-2xl mx-auto', className)}>
        {children}
      </main>
      <Navigation />
    </div>
  );
}

