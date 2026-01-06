import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Flame, Target, TrendingUp, Check } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Card, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { HabitForm } from '../components/habits/HabitForm';
import { ConfirmModal } from '../components/ui/Modal';
import { useHabits } from '../context/HabitsContext';
import { useToast } from '../context/ToastContext';
import type { Habit } from '../types';
import { getLastNDays, formatShortDate, canEditDate } from '../utils/dateUtils';
import { cn } from '../utils/cn';

export function HabitDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    habits,
    getEntry,
    updateHabit,
    deleteHabit,
    restoreHabit,
    toggleBinaryHabit,
    incrementCountableHabit,
  } = useHabits();
  const { showToast } = useToast();

  const [habit, setHabit] = useState<Habit | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    const found = habits.find((h) => h.id === id);
    setHabit(found || null);
  }, [habits, id]);

  const last30Days = useMemo(() => getLastNDays(30), []);

  // Calculate stats
  const stats = useMemo(() => {
    if (!habit) return { currentStreak: 0, totalCompletions: 0, completionRate: 0 };

    let currentStreak = 0;
    let totalCompletions = 0;
    let streakBroken = false;

    // Calculate from newest to oldest for current streak
    for (const date of [...last30Days].reverse()) {
      const entry = getEntry(habit.id, date);
      const isComplete = entry?.completed ?? false;

      if (isComplete) {
        totalCompletions++;
        if (!streakBroken) {
          currentStreak++;
        }
      } else if (!streakBroken) {
        streakBroken = true;
      }
    }

    const completionRate =
      last30Days.length > 0
        ? Math.round((totalCompletions / last30Days.length) * 100)
        : 0;

    return { currentStreak, totalCompletions, completionRate };
  }, [habit, last30Days, getEntry]);

  const handleEdit = async (
    habitData: Omit<Habit, 'id' | 'createdAt' | 'order' | 'archived'>
  ) => {
    if (!habit) return;
    await updateHabit({ ...habit, ...habitData });
  };

  const handleDelete = async () => {
    if (!habit) return;
    const deletedData = await deleteHabit(habit.id);
    
    // Navigate first
    navigate('/');
    
    // Show undo toast
    if (deletedData) {
      showToast({
        message: `"${habit.name}" deleted`,
        type: 'info',
        duration: 8000,
        action: {
          label: 'Undo',
          onClick: () => {
            restoreHabit(deletedData);
          },
        },
      });
    }
  };

  const handleDayClick = (date: string) => {
    if (!habit || !canEditDate(date)) return;

    if (habit.type === 'binary') {
      toggleBinaryHabit(habit.id, date);
    } else {
      incrementCountableHabit(habit.id, date);
    }
  };

  if (!habit) {
    return (
      <Layout>
        <div className="px-4 py-8 text-center">
          <p className="text-[var(--color-text-muted)]">Habit not found</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            Go Back
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Custom Header */}
      <header className="sticky top-0 z-30 px-4 pt-4 pb-3 bg-gradient-to-b from-[var(--color-background)] to-transparent">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-[var(--color-surface)] transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-[var(--color-text)]" />
          </button>
          <div className="flex-1 flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: `${habit.color}20` }}
            >
              {habit.icon}
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--color-text)]">
                {habit.name}
              </h1>
              <p className="text-sm text-[var(--color-text-muted)]">
                {habit.category}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setIsEditOpen(true)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsDeleteOpen(true)}
            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="px-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="text-center py-3">
            <Flame className="w-5 h-5 mx-auto mb-1 text-orange-500" />
            <div className="text-xl font-bold text-[var(--color-text)]">
              {stats.currentStreak}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Current Streak
            </div>
          </Card>

          <Card className="text-center py-3">
            <Target className="w-5 h-5 mx-auto mb-1 text-blue-500" />
            <div className="text-xl font-bold text-[var(--color-text)]">
              {stats.totalCompletions}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Completions
            </div>
          </Card>

          <Card className="text-center py-3">
            <TrendingUp className="w-5 h-5 mx-auto mb-1 text-emerald-500" />
            <div className="text-xl font-bold text-[var(--color-text)]">
              {stats.completionRate}%
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              Rate
            </div>
          </Card>
        </div>

        {/* Calendar */}
        <Card>
          <CardTitle className="mb-4">Last 30 Days</CardTitle>
          <div className="grid grid-cols-7 gap-1.5">
            {last30Days.map((date) => {
              const entry = getEntry(habit.id, date);
              const isComplete = entry?.completed ?? false;
              const count = entry?.count ?? 0;
              const canEdit = canEditDate(date);

              return (
                <button
                  key={date}
                  onClick={() => handleDayClick(date)}
                  disabled={!canEdit}
                  className={cn(
                    'aspect-square rounded-lg',
                    'flex flex-col items-center justify-center',
                    'transition-all duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                    canEdit
                      ? 'hover:scale-110 cursor-pointer'
                      : 'opacity-60 cursor-not-allowed'
                  )}
                  style={{
                    backgroundColor: isComplete
                      ? habit.color
                      : 'var(--color-surface)',
                  }}
                  title={formatShortDate(date)}
                >
                  {habit.type === 'binary' && isComplete && (
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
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
          <p className="mt-3 text-xs text-[var(--color-text-muted)] text-center">
            Tap to toggle (today & yesterday only)
          </p>
        </Card>

        {/* Habit Info */}
        <Card>
          <CardTitle className="mb-3">Details</CardTitle>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Type</span>
              <span className="text-[var(--color-text)] capitalize">
                {habit.type}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Frequency</span>
              <span className="text-[var(--color-text)]">
                {habit.frequency.type === 'daily'
                  ? 'Every day'
                  : `${habit.frequency.target}x per week`}
              </span>
            </div>
            {habit.type === 'countable' && (
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Daily Target</span>
                <span className="text-[var(--color-text)]">
                  {habit.countTarget}
                </span>
              </div>
            )}
          </div>
        </Card>

      </div>

      {/* Edit Form */}
      <HabitForm
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEdit}
        habit={habit}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Habit"
        message={`Are you sure you want to delete "${habit.name}"? You can undo this action for a short time after deleting.`}
        confirmText="Delete"
        variant="danger"
      />
    </Layout>
  );
}

