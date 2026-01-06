import { useMemo } from 'react';
import { TrendingUp, Flame, Target, Calendar } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Header } from '../components/layout/Header';
import { Card, CardTitle } from '../components/ui/Card';
import { useHabits } from '../context/HabitsContext';
import { getLastNDays } from '../utils/dateUtils';
import { cn } from '../utils/cn';

export function StatsPage() {
  const { habits, getEntry } = useHabits();

  // Calculate overall stats
  const stats = useMemo(() => {
    const last30Days = getLastNDays(30);
    
    let totalCompletions = 0;
    let totalPossible = 0;
    const currentStreaks: Record<string, number> = {};
    const longestStreaks: Record<string, number> = {};
    
    habits.forEach((habit) => {
      let currentStreak = 0;
      let longestStreak = 0;
      let streakBroken = false;
      
      // Calculate from TODAY backwards (newest to oldest) for current streak
      // last30Days is already oldest-to-newest, so we reverse it
      const daysFromToday = [...last30Days].reverse();
      
      for (const date of daysFromToday) {
        const entry = getEntry(habit.id, date);
        const isComplete = entry?.completed ?? false;
        
        if (habit.frequency.type === 'daily') {
          totalPossible++;
          if (isComplete) {
            totalCompletions++;
            if (!streakBroken) {
              currentStreak++;
            }
            longestStreak = Math.max(longestStreak, currentStreak);
          } else {
            // Streak breaks when we hit an incomplete day
            if (!streakBroken) {
              streakBroken = true;
            }
          }
        }
      }
      
      // Also calculate longest streak by checking all consecutive runs
      let tempStreak = 0;
      for (const date of last30Days) {
        const entry = getEntry(habit.id, date);
        const isComplete = entry?.completed ?? false;
        if (isComplete) {
          tempStreak++;
          longestStreak = Math.max(longestStreak, tempStreak);
        } else {
          tempStreak = 0;
        }
      }
      
      currentStreaks[habit.id] = currentStreak;
      longestStreaks[habit.id] = longestStreak;
    });
    
    const completionRate = totalPossible > 0
      ? Math.round((totalCompletions / totalPossible) * 100)
      : 0;
    
    const bestStreak = Math.max(...Object.values(longestStreaks), 0);
    const totalActiveStreaks = Object.values(currentStreaks).filter(s => s > 0).length;
    
    return {
      completionRate,
      totalCompletions,
      bestStreak,
      totalActiveStreaks,
      currentStreaks,
      longestStreaks,
    };
  }, [habits, getEntry]);

  // Day of week analysis (starting Monday)
  const dayStats = useMemo(() => {
    const last30Days = getLastNDays(30);
    const dayCompletions: Record<number, { completed: number; total: number }> = {
      1: { completed: 0, total: 0 }, // Monday
      2: { completed: 0, total: 0 },
      3: { completed: 0, total: 0 },
      4: { completed: 0, total: 0 },
      5: { completed: 0, total: 0 },
      6: { completed: 0, total: 0 },
      0: { completed: 0, total: 0 }, // Sunday last
    };
    
    last30Days.forEach((date) => {
      const dayOfWeek = new Date(date).getDay();
      
      habits.forEach((habit) => {
        if (habit.frequency.type === 'daily') {
          dayCompletions[dayOfWeek].total++;
          const entry = getEntry(habit.id, date);
          if (entry?.completed) {
            dayCompletions[dayOfWeek].completed++;
          }
        }
      });
    });
    
    // Order: Mon(1), Tue(2), Wed(3), Thu(4), Fri(5), Sat(6), Sun(0)
    const orderedDays = [1, 2, 3, 4, 5, 6, 0];
    const dayNames: Record<number, string> = {
      0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat'
    };
    
    return orderedDays.map((day) => ({
      day,
      name: dayNames[day],
      rate: dayCompletions[day].total > 0 
        ? Math.round((dayCompletions[day].completed / dayCompletions[day].total) * 100) 
        : 0,
    }));
  }, [habits, getEntry]);

  const bestDay = dayStats.reduce((best, day) =>
    day.rate > best.rate ? day : best,
    dayStats[0]
  );

  const worstDay = dayStats.reduce((worst, day) =>
    day.rate < worst.rate ? day : worst,
    dayStats[0]
  );

  return (
    <Layout>
      <Header title="Statistics" subtitle="Your habit insights" />

      <div className="px-4 space-y-4">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-[var(--color-text)]">
              {stats.completionRate}%
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Completion Rate
            </div>
          </Card>

          <Card className="text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-orange-500/20 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-[var(--color-text)]">
              {stats.bestStreak}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Best Streak
            </div>
          </Card>

          <Card className="text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-[var(--color-text)]">
              {stats.totalCompletions}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Total Completions
            </div>
          </Card>

          <Card className="text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-[var(--color-text)]">
              {stats.totalActiveStreaks}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Active Streaks
            </div>
          </Card>
        </div>

        {/* Weekly Pattern */}
        <Card>
          <CardTitle className="mb-4">Weekly Pattern</CardTitle>
          <div className="flex items-end justify-between gap-1 h-32">
            {dayStats.map((day) => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'w-full rounded-t-lg transition-all duration-300',
                    day.day === bestDay.day && 'ring-2 ring-emerald-500',
                    day.day === worstDay.day && 'ring-2 ring-red-400'
                  )}
                  style={{
                    height: `${Math.max(8, day.rate)}%`,
                    backgroundColor:
                      day.rate > 70
                        ? 'var(--color-success)'
                        : day.rate > 40
                          ? 'var(--color-warning)'
                          : 'var(--color-error)',
                  }}
                />
                <span className="text-xs text-[var(--color-text-muted)]">
                  {day.name}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-xs text-[var(--color-text-muted)]">
            <span>
              Best: <strong className="text-emerald-500">{bestDay.name}</strong> ({bestDay.rate}%)
            </span>
            <span>
              Needs work: <strong className="text-red-400">{worstDay.name}</strong> ({worstDay.rate}%)
            </span>
          </div>
        </Card>

        {/* Per-Habit Stats */}
        {habits.length > 0 && (
          <Card>
            <CardTitle className="mb-4">Habit Streaks</CardTitle>
            <div className="space-y-3">
              {habits.map((habit) => {
                const currentStreak = stats.currentStreaks[habit.id] || 0;
                const longestStreak = stats.longestStreaks[habit.id] || 0;

                return (
                  <div
                    key={habit.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--color-surface)]"
                  >
                    <span className="text-xl">{habit.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-[var(--color-text)] truncate">
                        {habit.name}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)]">
                        Best: {longestStreak} days
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-orange-500">
                      <Flame className="w-4 h-4" />
                      <span className="font-bold">{currentStreak}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {habits.length === 0 && (
          <Card className="text-center py-8">
            <p className="text-[var(--color-text-muted)]">
              Create some habits to see your statistics!
            </p>
          </Card>
        )}
      </div>
    </Layout>
  );
}

