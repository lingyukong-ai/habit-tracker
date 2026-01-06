import { useState } from 'react';
import { ChevronRight, Minus, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Habit, HabitEntry } from '../../types';
import { Card } from '../ui/Card';
import { Checkbox } from '../ui/Checkbox';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

interface HabitCardProps {
  habit: Habit;
  entry?: HabitEntry;
  onToggle?: () => void;
  onIncrement?: () => void;
  onDecrement?: () => void;
  showNavigation?: boolean;
}

export function HabitCard({
  habit,
  entry,
  onToggle,
  onIncrement,
  onDecrement,
  showNavigation = true,
}: HabitCardProps) {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);

  const isCompleted = entry?.completed ?? false;
  const currentCount = entry?.count ?? 0;
  const target = habit.countTarget ?? 1;

  const handleToggle = () => {
    if (onToggle) {
      setIsAnimating(true);
      onToggle();
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onIncrement) {
      setIsAnimating(true);
      onIncrement();
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Let the context handle the count check - just call onDecrement
    if (onDecrement) {
      onDecrement();
    }
  };

  const handleNavigate = () => {
    if (showNavigation) {
      navigate(`/habit/${habit.id}`);
    }
  };

  return (
    <Card
      variant="interactive"
      className={cn(
        'flex items-center gap-3',
        isAnimating && 'scale-[1.02]',
        isCompleted && 'ring-2',
      )}
      style={{
        borderColor: isCompleted ? habit.color : undefined,
        boxShadow: isCompleted ? `0 0 20px ${habit.color}30` : undefined,
      }}
      onClick={habit.type === 'binary' ? handleToggle : handleNavigate}
    >
      {/* Icon/Emoji */}
      <div
        className={cn(
          'flex-shrink-0 w-12 h-12 rounded-xl',
          'flex items-center justify-center',
          'text-2xl',
          'transition-transform duration-200',
          isAnimating && 'scale-110',
        )}
        style={{ backgroundColor: `${habit.color}20` }}
      >
        {habit.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className={cn(
          'font-medium text-[var(--color-text)] truncate',
          isCompleted && 'line-through opacity-70'
        )}>
          {habit.name}
        </h3>
        
        {habit.type === 'countable' && (
          <p className="text-sm text-[var(--color-text-secondary)]">
            <span 
              className={cn(
                'font-semibold',
                isCompleted && 'text-[var(--color-success)]'
              )}
            >
              {currentCount}
            </span>
            /{target}
          </p>
        )}
        
        {habit.category && (
          <span className="text-xs text-[var(--color-text-muted)]">
            {habit.category}
          </span>
        )}
      </div>

      {/* Action */}
      <div className="flex-shrink-0 flex items-center gap-2">
        {habit.type === 'binary' ? (
          <Checkbox
            checked={isCompleted}
            onCheckedChange={handleToggle}
            color={habit.color}
          />
        ) : (
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDecrement}
              disabled={currentCount === 0}
              className="p-2 rounded-lg min-w-[36px] min-h-[36px]"
            >
              <Minus className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleIncrement}
              className="p-2 rounded-lg min-w-[40px] min-h-[36px]"
              style={{
                backgroundColor: isCompleted ? habit.color : undefined,
                color: isCompleted ? 'white' : undefined,
              }}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        )}

        {showNavigation && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNavigate();
            }}
            className={cn(
              'p-2 rounded-lg min-w-[40px] min-h-[40px]',
              'flex items-center justify-center',
              'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
              'hover:bg-[var(--color-surface)] active:bg-[var(--color-surface-elevated)]',
              'transition-all duration-150'
            )}
            aria-label={`Edit ${habit.name}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </Card>
  );
}

