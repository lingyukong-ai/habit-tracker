import { useMemo } from 'react';
import { Layout } from '../components/layout/Layout';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { useHabits } from '../context/HabitsContext';
import {
  getWeekDates,
  formatDateKey,
  formatDayAbbr,
  formatDayNum,
  isToday,
  canEditDate,
} from '../utils/dateUtils';
import { cn } from '../utils/cn';
import { Check } from 'lucide-react';

export function WeeklyGrid() {
  const { habits, getEntry, toggleBinaryHabit, incrementCountableHabit } = useHabits();

  const weekDates = useMemo(() => getWeekDates(new Date()), []);

  const handleCellClick = (habitId: string, date: string) => {
    if (!canEditDate(date)) return;
    
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    if (habit.type === 'binary') {
      toggleBinaryHabit(habitId, date);
    } else {
      incrementCountableHabit(habitId, date);
    }
  };

  return (
    <Layout>
      <Header title="This Week" subtitle="Your habit overview" />

      <div className="px-4">
        <Card className="overflow-hidden">
          {/* Day headers */}
          <div className="grid grid-cols-8 gap-1 mb-2">
            <div className="w-24 flex-shrink-0" /> {/* Spacer for habit names */}
            {weekDates.map((date) => {
              const dateKey = formatDateKey(date);
              const isTodayDate = isToday(date);

              return (
                <div
                  key={dateKey}
                  className={cn(
                    'flex flex-col items-center py-2 rounded-lg',
                    isTodayDate && 'bg-[var(--color-primary)]/10'
                  )}
                >
                  <span
                    className={cn(
                      'text-xs font-medium',
                      isTodayDate
                        ? 'text-[var(--color-primary)]'
                        : 'text-[var(--color-text-muted)]'
                    )}
                  >
                    {formatDayAbbr(date)}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-bold',
                      isTodayDate
                        ? 'text-[var(--color-primary)]'
                        : 'text-[var(--color-text)]'
                    )}
                  >
                    {formatDayNum(date)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Habit rows */}
          {habits.length > 0 ? (
            <div className="space-y-1">
              {habits.map((habit) => (
                <div key={habit.id} className="grid grid-cols-8 gap-1 items-center">
                  {/* Habit name */}
                  <div className="w-24 flex-shrink-0 flex items-center gap-2 pr-2">
                    <span className="text-lg">{habit.icon}</span>
                    <span className="text-sm font-medium text-[var(--color-text)] truncate">
                      {habit.name}
                    </span>
                  </div>

                  {/* Day cells */}
                  {weekDates.map((date) => {
                    const dateKey = formatDateKey(date);
                    const entry = getEntry(habit.id, dateKey);
                    const isComplete = entry?.completed ?? false;
                    const count = entry?.count ?? 0;
                    const isTodayDate = isToday(date);
                    const canEdit = canEditDate(date);

                    return (
                      <button
                        key={dateKey}
                        onClick={() => handleCellClick(habit.id, dateKey)}
                        disabled={!canEdit}
                        className={cn(
                          'aspect-square rounded-lg',
                          'flex items-center justify-center',
                          'transition-all duration-150',
                          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                          isTodayDate && 'ring-2 ring-[var(--color-primary)]/30',
                          canEdit
                            ? 'hover:bg-[var(--color-surface-elevated)] cursor-pointer'
                            : 'opacity-50 cursor-not-allowed',
                          isComplete && 'bg-opacity-100'
                        )}
                        style={{
                          backgroundColor: isComplete
                            ? habit.color
                            : 'var(--color-surface)',
                        }}
                      >
                        {habit.type === 'binary' && isComplete && (
                          <Check className="w-4 h-4 text-white" strokeWidth={3} />
                        )}
                        {habit.type === 'countable' && count > 0 && (
                          <span
                            className={cn(
                              'text-xs font-bold',
                              isComplete ? 'text-white' : 'text-[var(--color-text)]'
                            )}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-[var(--color-text-muted)]">
              No habits yet. Create one to get started!
            </div>
          )}
        </Card>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[var(--color-text-muted)]">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-[var(--color-primary)]">
              <Check className="w-4 h-4 text-white p-0.5" />
            </div>
            <span>Complete</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded glass" />
            <span>Incomplete</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}

