// Habit type
export interface Habit {
  id: string;
  name: string;
  type: 'binary' | 'countable';
  icon: string; // emoji
  color: string; // hex color
  category: string;
  frequency: {
    type: 'daily' | 'weekly-target';
    target?: number; // for weekly-target: times per week
  };
  countTarget?: number; // for countable habits: daily goal
  order: number;
  createdAt: string; // ISO date string
  archived: boolean;
}

// Daily entry for tracking habit completion
export interface HabitEntry {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean; // for binary habits, or countTarget reached for countable
  count?: number; // for countable habits: current count
  completedAt?: string; // ISO date string when marked complete
}

// Streak information (calculated, not stored)
export interface StreakInfo {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  skipsUsedThisWeek: number;
  totalCompletions: number;
  completionRate: number; // percentage 0-100
}

// App settings
export interface AppSettings {
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  dailyDigestTime: string; // HH:mm format
  weekStartDay: 'monday' | 'sunday';
  categories: string[];
  lastBackupDate?: string; // ISO date string
}

// Default settings
export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  notificationsEnabled: false,
  dailyDigestTime: '09:00',
  weekStartDay: 'monday',
  categories: ['Health', 'Productivity', 'Personal', 'Learning'],
};

// Default categories with colors
export const CATEGORY_COLORS: Record<string, string> = {
  'Health': '#10b981',
  'Productivity': '#3b82f6',
  'Personal': '#8b5cf6',
  'Learning': '#f59e0b',
};

// Habit colors palette (nature/green themed)
export const HABIT_COLORS = [
  '#10b981', // Emerald
  '#059669', // Forest green
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#0ea5e9', // Sky blue
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#f43f5e', // Rose
  '#f97316', // Orange
  '#eab308', // Yellow
];

// Common emojis for habits
export const HABIT_EMOJIS = [
  '💪', '🏃', '🧘', '💧', '🥗', '😴', '📚', '✍️',
  '🎯', '⏰', '🧠', '💊', '🚶', '🚴', '🏋️', '🧹',
  '💰', '📱', '🎨', '🎵', '🌱', '☀️', '🌙', '❤️',
  '🙏', '📝', '💻', '🍎', '🥤', '🚿', '🦷', '👀',
];

