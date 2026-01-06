import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import type { Habit } from '../../types';
import { DEFAULT_SETTINGS, HABIT_COLORS } from '../../types';
import { Modal, ConfirmModal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { EmojiPicker } from './EmojiPicker';
import { ColorPicker } from './ColorPicker';
import { cn } from '../../utils/cn';

interface HabitFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (habitData: Omit<Habit, 'id' | 'createdAt' | 'order' | 'archived'>) => void;
  onDelete?: () => void; // Optional delete handler for edit mode
  habit?: Habit; // For editing
  categories?: string[];
}

export function HabitForm({
  isOpen,
  onClose,
  onSubmit,
  onDelete,
  habit,
  categories = DEFAULT_SETTINGS.categories,
}: HabitFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'binary' | 'countable'>('binary');
  const [icon, setIcon] = useState('💪');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [category, setCategory] = useState(categories[0] || '');
  const [frequencyType, setFrequencyType] = useState<'daily' | 'weekly-target'>('daily');
  const [weeklyTarget, setWeeklyTarget] = useState(3);
  const [countTarget, setCountTarget] = useState(1);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Reset form when opening/closing
  useEffect(() => {
    if (isOpen) {
      if (habit) {
        // Edit mode: populate form
        setName(habit.name);
        setType(habit.type);
        setIcon(habit.icon);
        setColor(habit.color);
        setCategory(habit.category);
        setFrequencyType(habit.frequency.type);
        setWeeklyTarget(habit.frequency.target || 3);
        setCountTarget(habit.countTarget || 1);
      } else {
        // Create mode: reset form
        setName('');
        setType('binary');
        setIcon('💪');
        setColor(HABIT_COLORS[0]);
        setCategory(categories[0] || '');
        setFrequencyType('daily');
        setWeeklyTarget(3);
        setCountTarget(1);
      }
    }
  }, [isOpen, habit, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      type,
      icon,
      color,
      category,
      frequency: {
        type: frequencyType,
        target: frequencyType === 'weekly-target' ? weeklyTarget : undefined,
      },
      countTarget: type === 'countable' ? countTarget : undefined,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={habit ? 'Edit Habit' : 'New Habit'}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Icon and Name Row */}
        <div className="flex gap-4 items-start">
          <EmojiPicker value={icon} onChange={setIcon} />
          <div className="flex-1">
            <Input
              placeholder="Habit name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              required
            />
          </div>
        </div>

        {/* Habit Type */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            Type
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType('binary')}
              className={cn(
                'flex-1 px-4 py-3 rounded-xl text-sm font-medium',
                'transition-all duration-150',
                type === 'binary'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'glass hover:bg-[var(--color-surface-elevated)]'
              )}
            >
              Yes / No
            </button>
            <button
              type="button"
              onClick={() => setType('countable')}
              className={cn(
                'flex-1 px-4 py-3 rounded-xl text-sm font-medium',
                'transition-all duration-150',
                type === 'countable'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'glass hover:bg-[var(--color-surface-elevated)]'
              )}
            >
              Count
            </button>
          </div>
        </div>

        {/* Count Target (for countable habits) */}
        {type === 'countable' && (
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Daily Target
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCountTarget(Math.max(1, countTarget - 1))}
                className="glass p-2 rounded-lg hover:bg-[var(--color-surface-elevated)]"
              >
                −
              </button>
              <span className="text-2xl font-bold text-[var(--color-text)] w-12 text-center">
                {countTarget}
              </span>
              <button
                type="button"
                onClick={() => setCountTarget(countTarget + 1)}
                className="glass p-2 rounded-lg hover:bg-[var(--color-surface-elevated)]"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            Frequency
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFrequencyType('daily')}
              className={cn(
                'flex-1 px-4 py-3 rounded-xl text-sm font-medium',
                'transition-all duration-150',
                frequencyType === 'daily'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'glass hover:bg-[var(--color-surface-elevated)]'
              )}
            >
              Every Day
            </button>
            <button
              type="button"
              onClick={() => setFrequencyType('weekly-target')}
              className={cn(
                'flex-1 px-4 py-3 rounded-xl text-sm font-medium',
                'transition-all duration-150',
                frequencyType === 'weekly-target'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'glass hover:bg-[var(--color-surface-elevated)]'
              )}
            >
              Weekly Goal
            </button>
          </div>

          {frequencyType === 'weekly-target' && (
            <div className="mt-3 flex items-center gap-3">
              <span className="text-sm text-[var(--color-text-secondary)]">
                Complete
              </span>
              <button
                type="button"
                onClick={() => setWeeklyTarget(Math.max(1, weeklyTarget - 1))}
                className="glass p-1.5 rounded-lg hover:bg-[var(--color-surface-elevated)]"
              >
                −
              </button>
              <span className="text-lg font-bold text-[var(--color-text)] w-8 text-center">
                {weeklyTarget}
              </span>
              <button
                type="button"
                onClick={() => setWeeklyTarget(Math.min(7, weeklyTarget + 1))}
                className="glass p-1.5 rounded-lg hover:bg-[var(--color-surface-elevated)]"
              >
                +
              </button>
              <span className="text-sm text-[var(--color-text-secondary)]">
                times per week
              </span>
            </div>
          )}
        </div>

        {/* Color */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            Color
          </label>
          <ColorPicker value={color} onChange={setColor} />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            Category
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium',
                  'transition-all duration-150',
                  category === cat
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'glass hover:bg-[var(--color-surface-elevated)]'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <Button type="submit" className="w-full">
          {habit ? 'Save Changes' : 'Create Habit'}
        </Button>

        {/* Delete Button (Edit mode only) */}
        {habit && onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="w-full mt-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
            onClick={() => setIsDeleteConfirmOpen(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Habit
          </Button>
        )}
      </form>

      {/* Delete Confirmation */}
      {habit && onDelete && (
        <ConfirmModal
          isOpen={isDeleteConfirmOpen}
          onClose={() => setIsDeleteConfirmOpen(false)}
          onConfirm={() => {
            setIsDeleteConfirmOpen(false);
            onClose();
            onDelete();
          }}
          title="Delete Habit"
          message={`Are you sure you want to delete "${habit.name}"? You can undo this action for a short time after deleting.`}
          confirmText="Delete"
          variant="danger"
        />
      )}
    </Modal>
  );
}

