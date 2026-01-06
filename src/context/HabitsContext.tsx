import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Habit, HabitEntry } from '../types';
import * as db from '../lib/db';
import { getTodayKey, formatDateKey } from '../utils/dateUtils';

// Stored deleted habit with its entries for restoration
export interface DeletedHabitData {
  habit: Habit;
  entries: HabitEntry[];
  deletedAt: number;
}

interface HabitsContextType {
  habits: Habit[];
  entries: Map<string, HabitEntry>; // key: `${habitId}-${date}`
  isLoading: boolean;
  
  // Habit operations
  createHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'order' | 'archived'>) => Promise<Habit>;
  updateHabit: (habit: Habit) => Promise<void>;
  deleteHabit: (id: string) => Promise<DeletedHabitData | null>;
  restoreHabit: (data: DeletedHabitData) => Promise<void>;
  archiveHabit: (id: string) => Promise<void>;
  reorderHabits: (habitIds: string[]) => Promise<void>;
  
  // Entry operations
  toggleBinaryHabit: (habitId: string, date?: string) => Promise<void>;
  updateCountableHabit: (habitId: string, count: number, date?: string) => Promise<void>;
  incrementCountableHabit: (habitId: string, date?: string) => Promise<void>;
  decrementCountableHabit: (habitId: string, date?: string) => Promise<void>;
  getEntry: (habitId: string, date: string) => HabitEntry | undefined;
  
  // Refresh data
  refreshHabits: () => Promise<void>;
  refreshEntriesForDate: (date: string) => Promise<void>;
}

const HabitsContext = createContext<HabitsContextType | undefined>(undefined);

interface HabitsProviderProps {
  children: ReactNode;
}

export function HabitsProvider({ children }: HabitsProviderProps) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Map<string, HabitEntry>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  // Generate entry key
  const getEntryKey = (habitId: string, date: string) => `${habitId}-${date}`;

  // Load habits and today's entries on mount
  useEffect(() => {
    async function loadData() {
      try {
        await db.initDB();
        const loadedHabits = await db.getAllHabits();
        setHabits(loadedHabits);
        
        // Load entries for today and past 7 days
        const today = new Date();
        const entriesMap = new Map<string, HabitEntry>();
        
        for (let i = 0; i < 8; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateKey = formatDateKey(date);
          const dayEntries = await db.getEntriesForDate(dateKey);
          
          for (const entry of dayEntries) {
            entriesMap.set(getEntryKey(entry.habitId, entry.date), entry);
          }
        }
        
        setEntries(entriesMap);
      } catch (error) {
        console.error('Failed to load habits:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const refreshHabits = useCallback(async () => {
    const loadedHabits = await db.getAllHabits();
    setHabits(loadedHabits);
  }, []);

  const refreshEntriesForDate = useCallback(async (date: string) => {
    const dayEntries = await db.getEntriesForDate(date);
    setEntries(prev => {
      const next = new Map(prev);
      for (const entry of dayEntries) {
        next.set(getEntryKey(entry.habitId, entry.date), entry);
      }
      return next;
    });
  }, []);

  const createHabit = useCallback(async (
    habitData: Omit<Habit, 'id' | 'createdAt' | 'order' | 'archived'>
  ): Promise<Habit> => {
    const habit: Habit = {
      ...habitData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      order: habits.length,
      archived: false,
    };
    
    await db.createHabit(habit);
    setHabits(prev => [...prev, habit]);
    return habit;
  }, [habits.length]);

  const updateHabit = useCallback(async (habit: Habit) => {
    await db.updateHabit(habit);
    setHabits(prev => prev.map(h => h.id === habit.id ? habit : h));
  }, []);

  const deleteHabit = useCallback(async (id: string): Promise<DeletedHabitData | null> => {
    // Find the habit to delete
    const habit = habits.find(h => h.id === id);
    if (!habit) return null;

    // Collect all entries for this habit before deleting
    const habitEntries: HabitEntry[] = [];
    entries.forEach((entry, key) => {
      if (key.startsWith(`${id}-`)) {
        habitEntries.push(entry);
      }
    });

    // Create the deleted data bundle for potential restoration
    const deletedData: DeletedHabitData = {
      habit,
      entries: habitEntries,
      deletedAt: Date.now(),
    };

    // Now delete from database
    await db.deleteHabit(id);
    
    // Remove from state
    setHabits(prev => prev.filter(h => h.id !== id));
    setEntries(prev => {
      const next = new Map(prev);
      for (const key of next.keys()) {
        if (key.startsWith(`${id}-`)) {
          next.delete(key);
        }
      }
      return next;
    });

    return deletedData;
  }, [habits, entries]);

  const restoreHabit = useCallback(async (data: DeletedHabitData) => {
    // Restore the habit to database
    await db.createHabit(data.habit);
    
    // Restore all entries
    for (const entry of data.entries) {
      await db.saveEntry(entry);
    }

    // Update state
    setHabits(prev => [...prev, data.habit].sort((a, b) => a.order - b.order));
    setEntries(prev => {
      const next = new Map(prev);
      for (const entry of data.entries) {
        next.set(getEntryKey(entry.habitId, entry.date), entry);
      }
      return next;
    });
  }, []);

  const archiveHabit = useCallback(async (id: string) => {
    await db.archiveHabit(id);
    setHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const reorderHabits = useCallback(async (habitIds: string[]) => {
    await db.reorderHabits(habitIds);
    await refreshHabits();
  }, [refreshHabits]);

  const getEntry = useCallback((habitId: string, date: string): HabitEntry | undefined => {
    return entries.get(getEntryKey(habitId, date));
  }, [entries]);

  const saveEntryToState = useCallback((entry: HabitEntry) => {
    setEntries(prev => {
      const next = new Map(prev);
      next.set(getEntryKey(entry.habitId, entry.date), entry);
      return next;
    });
  }, []);

  const toggleBinaryHabit = useCallback(async (habitId: string, date?: string) => {
    const dateKey = date || getTodayKey();
    const existingEntry = getEntry(habitId, dateKey);
    
    const entry: HabitEntry = existingEntry
      ? {
          ...existingEntry,
          completed: !existingEntry.completed,
          completedAt: existingEntry.completed ? undefined : new Date().toISOString(),
        }
      : {
          id: uuidv4(),
          habitId,
          date: dateKey,
          completed: true,
          completedAt: new Date().toISOString(),
        };
    
    await db.saveEntry(entry);
    saveEntryToState(entry);
  }, [getEntry, saveEntryToState]);

  const updateCountableHabit = useCallback(async (
    habitId: string,
    count: number,
    date?: string
  ) => {
    const dateKey = date || getTodayKey();
    const habit = habits.find(h => h.id === habitId);
    if (!habit || habit.type !== 'countable') return;
    
    const existingEntry = getEntry(habitId, dateKey);
    const target = habit.countTarget || 1;
    const completed = count >= target;
    
    const entry: HabitEntry = existingEntry
      ? {
          ...existingEntry,
          count,
          completed,
          completedAt: completed && !existingEntry.completed
            ? new Date().toISOString()
            : existingEntry.completedAt,
        }
      : {
          id: uuidv4(),
          habitId,
          date: dateKey,
          count,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
        };
    
    await db.saveEntry(entry);
    saveEntryToState(entry);
  }, [habits, getEntry, saveEntryToState]);

  const incrementCountableHabit = useCallback(async (habitId: string, date?: string) => {
    const dateKey = date || getTodayKey();
    const entry = getEntry(habitId, dateKey);
    const currentCount = entry?.count || 0;
    await updateCountableHabit(habitId, currentCount + 1, dateKey);
  }, [getEntry, updateCountableHabit]);

  const decrementCountableHabit = useCallback(async (habitId: string, date?: string) => {
    const dateKey = date || getTodayKey();
    const entry = getEntry(habitId, dateKey);
    const currentCount = entry?.count || 0;
    if (currentCount > 0) {
      await updateCountableHabit(habitId, currentCount - 1, dateKey);
    }
  }, [getEntry, updateCountableHabit]);

  return (
    <HabitsContext.Provider
      value={{
        habits,
        entries,
        isLoading,
        createHabit,
        updateHabit,
        deleteHabit,
        restoreHabit,
        archiveHabit,
        reorderHabits,
        toggleBinaryHabit,
        updateCountableHabit,
        incrementCountableHabit,
        decrementCountableHabit,
        getEntry,
        refreshHabits,
        refreshEntriesForDate,
      }}
    >
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitsContext);
  if (context === undefined) {
    throw new Error('useHabits must be used within a HabitsProvider');
  }
  return context;
}

