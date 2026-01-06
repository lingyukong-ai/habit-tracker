import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Habit, HabitEntry, AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../types';

// Database schema
interface HabitTrackerDB extends DBSchema {
  habits: {
    key: string;
    value: Habit;
    indexes: {
      'by-category': string;
      'by-order': number;
      'by-archived': number; // 0 = active, 1 = archived
    };
  };
  entries: {
    key: string;
    value: HabitEntry;
    indexes: {
      'by-habit': string;
      'by-date': string;
      'by-habit-date': [string, string];
    };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
}

const DB_NAME = 'habit-tracker';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<HabitTrackerDB> | null = null;

// Initialize the database
export async function initDB(): Promise<IDBPDatabase<HabitTrackerDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<HabitTrackerDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Habits store
      if (!db.objectStoreNames.contains('habits')) {
        const habitsStore = db.createObjectStore('habits', { keyPath: 'id' });
        habitsStore.createIndex('by-category', 'category');
        habitsStore.createIndex('by-order', 'order');
        habitsStore.createIndex('by-archived', 'archived');
      }

      // Entries store
      if (!db.objectStoreNames.contains('entries')) {
        const entriesStore = db.createObjectStore('entries', { keyPath: 'id' });
        entriesStore.createIndex('by-habit', 'habitId');
        entriesStore.createIndex('by-date', 'date');
        entriesStore.createIndex('by-habit-date', ['habitId', 'date']);
      }

      // Settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }
    },
  });

  // Initialize default settings if not exists
  const settings = await dbInstance.get('settings', 'app-settings');
  if (!settings) {
    await dbInstance.put('settings', { ...DEFAULT_SETTINGS, id: 'app-settings' } as AppSettings & { id: string });
  }

  return dbInstance;
}

// Get the database instance
export async function getDB(): Promise<IDBPDatabase<HabitTrackerDB>> {
  if (!dbInstance) {
    return initDB();
  }
  return dbInstance;
}

// ==================== HABITS CRUD ====================

export async function getAllHabits(includeArchived = false): Promise<Habit[]> {
  const db = await getDB();
  const habits = await db.getAll('habits');
  
  if (includeArchived) {
    return habits.sort((a, b) => a.order - b.order);
  }
  
  return habits
    .filter(h => !h.archived)
    .sort((a, b) => a.order - b.order);
}

export async function getHabit(id: string): Promise<Habit | undefined> {
  const db = await getDB();
  return db.get('habits', id);
}

export async function createHabit(habit: Habit): Promise<Habit> {
  const db = await getDB();
  await db.put('habits', habit);
  return habit;
}

export async function updateHabit(habit: Habit): Promise<Habit> {
  const db = await getDB();
  await db.put('habits', habit);
  return habit;
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await getDB();
  
  // Delete the habit
  await db.delete('habits', id);
  
  // Delete all entries for this habit
  const entries = await db.getAllFromIndex('entries', 'by-habit', id);
  const tx = db.transaction('entries', 'readwrite');
  await Promise.all(entries.map(entry => tx.store.delete(entry.id)));
  await tx.done;
}

export async function archiveHabit(id: string): Promise<void> {
  const db = await getDB();
  const habit = await db.get('habits', id);
  if (habit) {
    habit.archived = true;
    await db.put('habits', habit);
  }
}

export async function reorderHabits(habitIds: string[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('habits', 'readwrite');
  
  for (let i = 0; i < habitIds.length; i++) {
    const habit = await tx.store.get(habitIds[i]);
    if (habit) {
      habit.order = i;
      await tx.store.put(habit);
    }
  }
  
  await tx.done;
}

// ==================== ENTRIES CRUD ====================

export async function getEntry(habitId: string, date: string): Promise<HabitEntry | undefined> {
  const db = await getDB();
  const entries = await db.getAllFromIndex('entries', 'by-habit-date', [habitId, date]);
  return entries[0];
}

export async function getEntriesForDate(date: string): Promise<HabitEntry[]> {
  const db = await getDB();
  return db.getAllFromIndex('entries', 'by-date', date);
}

export async function getEntriesForHabit(habitId: string): Promise<HabitEntry[]> {
  const db = await getDB();
  return db.getAllFromIndex('entries', 'by-habit', habitId);
}

export async function getEntriesInRange(habitId: string, startDate: string, endDate: string): Promise<HabitEntry[]> {
  const db = await getDB();
  const allEntries = await db.getAllFromIndex('entries', 'by-habit', habitId);
  return allEntries.filter(e => e.date >= startDate && e.date <= endDate);
}

export async function saveEntry(entry: HabitEntry): Promise<HabitEntry> {
  const db = await getDB();
  await db.put('entries', entry);
  return entry;
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('entries', id);
}

// ==================== SETTINGS ====================

export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  const settings = await db.get('settings', 'app-settings');
  return settings || DEFAULT_SETTINGS;
}

export async function updateSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const db = await getDB();
  const current = await getSettings();
  const updated = { ...current, ...settings, id: 'app-settings' } as AppSettings & { id: string };
  await db.put('settings', updated);
  return updated;
}

// ==================== BULK OPERATIONS ====================

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  await db.clear('habits');
  await db.clear('entries');
  // Reset settings to default
  await db.put('settings', { ...DEFAULT_SETTINGS, id: 'app-settings' } as AppSettings & { id: string });
}

export async function exportAllData(): Promise<{
  habits: Habit[];
  entries: HabitEntry[];
  settings: AppSettings;
}> {
  const db = await getDB();
  return {
    habits: await db.getAll('habits'),
    entries: await db.getAll('entries'),
    settings: await getSettings(),
  };
}

export async function importData(data: {
  habits: Habit[];
  entries: HabitEntry[];
  settings?: AppSettings;
}): Promise<void> {
  const db = await getDB();
  
  // Clear existing data
  await db.clear('habits');
  await db.clear('entries');
  
  // Import habits
  const habitsTx = db.transaction('habits', 'readwrite');
  await Promise.all(data.habits.map(h => habitsTx.store.put(h)));
  await habitsTx.done;
  
  // Import entries
  const entriesTx = db.transaction('entries', 'readwrite');
  await Promise.all(data.entries.map(e => entriesTx.store.put(e)));
  await entriesTx.done;
  
  // Import settings if provided
  if (data.settings) {
    await db.put('settings', { ...data.settings, id: 'app-settings' } as AppSettings & { id: string });
  }
}

