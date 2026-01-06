import { useState, useMemo } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { HabitCard } from '../components/habits/HabitCard';
import { HabitForm } from '../components/habits/HabitForm';
import { useHabits } from '../context/HabitsContext';
import { getTodayKey, formatDisplayDate, getWeekDateKeys } from '../utils/dateUtils';
import { cn } from '../utils/cn';

export function DailyDashboard() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const {
    habits,
    isLoading,
    createHabit,
    toggleBinaryHabit,
    incrementCountableHabit,
    decrementCountableHabit,
    getEntry,
  } = useHabits();

  const today = getTodayKey();
  const weekDates = getWeekDateKeys(new Date());

  // Filter habits for today (daily habits + weekly-target not yet met)
  const todaysHabits = useMemo(() => {
    return habits.filter((habit) => {
      if (habit.frequency.type === 'daily') {
        return true;
      }
      
      // For weekly-target, show if target not yet met this week
      if (habit.frequency.type === 'weekly-target') {
        const target = habit.frequency.target || 1;
        let completedThisWeek = 0;
        
        for (const date of weekDates) {
          const entry = getEntry(habit.id, date);
          if (entry?.completed) {
            completedThisWeek++;
          }
        }
        
        return completedThisWeek < target;
      }
      
      return true;
    });
  }, [habits, weekDates, getEntry]);

  // Calculate progress
  const completedCount = todaysHabits.filter((habit) => {
    const entry = getEntry(habit.id, today);
    return entry?.completed;
  }).length;

  const progress = todaysHabits.length > 0
    ? Math.round((completedCount / todaysHabits.length) * 100)
    : 0;

  const allComplete = todaysHabits.length > 0 && completedCount === todaysHabits.length;

  if (isLoading) {
    return (
      <Layout>
        <Header title="Today" subtitle={formatDisplayDate(new Date())} />
        <div className="px-4 space-y-3">
          {/* Skeleton Progress Card */}
          <div className="h-24 rounded-2xl skeleton" />
          
          {/* Skeleton Habit Cards */}
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-20 rounded-2xl skeleton stagger-${i}`}
              style={{ animationFillMode: 'both' }}
            />
          ))}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header
        title="Today"
        subtitle={formatDisplayDate(new Date())}
      >
        <Button
          size="sm"
          onClick={() => setIsFormOpen(true)}
          className="rounded-xl"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </Header>

      <div className="px-4 space-y-4">
        {/* Progress Card */}
        {todaysHabits.length > 0 && (
          <Card className={cn(
            'relative overflow-hidden',
            allComplete && 'ring-2 ring-[var(--color-success)]'
          )}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                Today's Progress
              </span>
              <span className="text-sm font-bold text-[var(--color-text)]">
                {completedCount}/{todaysHabits.length}
              </span>
            </div>
            
            {/* Progress bar */}
            <div className="h-3 rounded-full bg-[var(--color-border)] overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-700 ease-out',
                  allComplete
                    ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 animate-pulse-glow'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                )}
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Celebration when all complete */}
            {allComplete && (
              <div className="flex items-center gap-2 mt-3 text-[var(--color-success)] animate-celebrate">
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span className="text-sm font-semibold">All done for today! 🎉</span>
              </div>
            )}
          </Card>
        )}

        {/* Habits List */}
        {todaysHabits.length > 0 ? (
          <div className="space-y-3">
            {todaysHabits.map((habit, index) => (
              <div 
                key={habit.id} 
                className={`animate-slide-up stagger-${Math.min(index + 1, 8)}`}
                style={{ animationFillMode: 'both' }}
              >
                <HabitCard
                  habit={habit}
                  entry={getEntry(habit.id, today)}
                  onToggle={
                    habit.type === 'binary'
                      ? () => toggleBinaryHabit(habit.id)
                      : undefined
                  }
                  onIncrement={
                    habit.type === 'countable'
                      ? () => incrementCountableHabit(habit.id)
                      : undefined
                  }
                  onDecrement={
                    habit.type === 'countable'
                      ? () => decrementCountableHabit(habit.id)
                      : undefined
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <Card className="text-center py-12">
            <div className="text-5xl mb-4">🌱</div>
            <h2 className="text-lg font-semibold text-[var(--color-text)] mb-2">
              Start Your Journey
            </h2>
            <p className="text-[var(--color-text-secondary)] mb-6 max-w-xs mx-auto">
              Create your first habit and begin building positive routines.
            </p>
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="w-5 h-5 mr-2" />
              Create First Habit
            </Button>
          </Card>
        )}
      </div>

      {/* Habit Form Modal */}
      <HabitForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={createHabit}
      />
    </Layout>
  );
}

