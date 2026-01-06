// Test data seeding script for development
import { v4 as uuidv4 } from 'uuid';
import type { Habit, HabitEntry } from '../types';
import * as db from './db';
import { formatDateKey } from '../utils/dateUtils';

// Sample habits for testing
const SAMPLE_HABITS: Omit<Habit, 'id' | 'createdAt' | 'order'>[] = [
  {
    name: 'Morning Meditation',
    type: 'binary',
    icon: '🧘',
    color: '#10b981',
    category: 'Health',
    frequency: { type: 'daily' },
    archived: false,
  },
  {
    name: 'Drink Water',
    type: 'countable',
    icon: '💧',
    color: '#06b6d4',
    category: 'Health',
    frequency: { type: 'daily' },
    countTarget: 8,
    archived: false,
  },
  {
    name: 'Exercise',
    type: 'binary',
    icon: '🏃',
    color: '#f97316',
    category: 'Health',
    frequency: { type: 'weekly-target', target: 4 },
    archived: false,
  },
  {
    name: 'Read',
    type: 'countable',
    icon: '📚',
    color: '#8b5cf6',
    category: 'Learning',
    frequency: { type: 'daily' },
    countTarget: 30,
    archived: false,
  },
  {
    name: 'Journal',
    type: 'binary',
    icon: '✍️',
    color: '#ec4899',
    category: 'Personal',
    frequency: { type: 'daily' },
    archived: false,
  },
];

// Generate random completion data for past days
function generateRandomEntries(habits: Habit[], days: number): HabitEntry[] {
  const entries: HabitEntry[] = [];
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateKey = formatDateKey(date);

    for (const habit of habits) {
      // Random chance of completion (higher for recent days)
      const completionChance = 0.7 - (i * 0.01); // 70% for today, decreasing
      const shouldComplete = Math.random() < completionChance;

      if (shouldComplete) {
        if (habit.type === 'binary') {
          entries.push({
            id: uuidv4(),
            habitId: habit.id,
            date: dateKey,
            completed: true,
            completedAt: date.toISOString(),
          });
        } else {
          // Countable habits
          const target = habit.countTarget || 1;
          const count = Math.floor(Math.random() * target) + Math.ceil(target * 0.5);
          entries.push({
            id: uuidv4(),
            habitId: habit.id,
            date: dateKey,
            count: Math.min(count, target + 2), // Sometimes exceed target
            completed: count >= target,
            completedAt: count >= target ? date.toISOString() : undefined,
          });
        }
      }
    }
  }

  return entries;
}

// Seed the database with test data
export async function seedTestData(): Promise<void> {
  console.log('🌱 Seeding test data...');

  // Clear existing data
  await db.clearAllData();

  // Create habits
  const habits: Habit[] = SAMPLE_HABITS.map((habit, index) => ({
    ...habit,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    order: index,
  }));

  // Save habits to database
  for (const habit of habits) {
    await db.createHabit(habit);
  }
  console.log(`✅ Created ${habits.length} habits`);

  // Generate entries for past 30 days
  const entries = generateRandomEntries(habits, 30);

  // Save entries to database
  for (const entry of entries) {
    await db.saveEntry(entry);
  }
  console.log(`✅ Created ${entries.length} entries`);

  console.log('🎉 Test data seeded successfully!');
  console.log('Refresh the page to see the data.');
}

// Clear all test data
export async function clearTestData(): Promise<void> {
  console.log('🧹 Clearing test data...');
  await db.clearAllData();
  console.log('✅ All data cleared!');
  console.log('Refresh the page to see the changes.');
}

// Make functions available globally for console testing
if (typeof window !== 'undefined') {
  (window as any).seedTestData = seedTestData;
  (window as any).clearTestData = clearTestData;
}

