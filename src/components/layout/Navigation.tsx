import { NavLink, useLocation } from 'react-router-dom';
import { Home, CalendarDays, BarChart3, Settings } from 'lucide-react';
import { cn } from '../../utils/cn';

const navItems = [
  { to: '/', icon: Home, label: 'Today' },
  { to: '/week', icon: CalendarDays, label: 'Week' },
  { to: '/stats', icon: BarChart3, label: 'Stats' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function Navigation() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 safe-area-pb">
      <div className="mx-4 mb-4">
        <div className="glass-elevated rounded-2xl px-2 py-2">
          <ul className="flex items-center justify-around">
            {navItems.map(({ to, icon: Icon, label }) => {
              const isActive = location.pathname === to;
              
              return (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={cn(
                      'flex flex-col items-center gap-1 px-4 py-2 rounded-xl',
                      'transition-all duration-200',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                      isActive
                        ? 'text-[var(--color-primary)] bg-[var(--color-primary)]/10'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)]'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-medium">{label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}

