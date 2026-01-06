import {
  format,
  parseISO,
  startOfDay,
  startOfWeek,
  endOfWeek,
  subDays,
  isSameDay,
  isWithinInterval,
  eachDayOfInterval,
  getDay,
  differenceInDays,
} from 'date-fns';

// Format date as YYYY-MM-DD for storage
export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

// Get today's date key
export function getTodayKey(): string {
  return formatDateKey(new Date());
}

// Parse a date key back to Date
export function parseDateKey(dateKey: string): Date {
  return parseISO(dateKey);
}

// Get display format for a date
export function formatDisplayDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'EEEE, MMMM d, yyyy');
}

// Get short display format
export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d');
}

// Get day of week abbreviation
export function formatDayAbbr(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'EEE');
}

// Get day number
export function formatDayNum(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'd');
}

// Check if date is today
export function isToday(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isSameDay(d, new Date());
}

// Get start of week (Monday by default)
export function getWeekStart(date: Date, weekStartsOnMonday = true): Date {
  return startOfWeek(date, { weekStartsOn: weekStartsOnMonday ? 1 : 0 });
}

// Get end of week
export function getWeekEnd(date: Date, weekStartsOnMonday = true): Date {
  return endOfWeek(date, { weekStartsOn: weekStartsOnMonday ? 1 : 0 });
}

// Get array of dates for current week
export function getWeekDates(date: Date, weekStartsOnMonday = true): Date[] {
  const start = getWeekStart(date, weekStartsOnMonday);
  const end = getWeekEnd(date, weekStartsOnMonday);
  return eachDayOfInterval({ start, end });
}

// Get array of date keys for current week
export function getWeekDateKeys(date: Date, weekStartsOnMonday = true): string[] {
  return getWeekDates(date, weekStartsOnMonday).map(formatDateKey);
}

// Check if a date is within the last N days (for edit restriction)
export function isWithinLastNDays(date: Date | string, days: number): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const today = startOfDay(new Date());
  const nDaysAgo = subDays(today, days);
  
  return isWithinInterval(startOfDay(d), {
    start: nDaysAgo,
    end: today,
  });
}

// Check if editing is allowed (today and yesterday only)
export function canEditDate(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const today = startOfDay(new Date());
  const yesterday = subDays(today, 1);
  
  return isSameDay(startOfDay(d), today) || isSameDay(startOfDay(d), yesterday);
}

// Get array of last N days
export function getLastNDays(n: number): string[] {
  const today = new Date();
  const dates: string[] = [];
  
  for (let i = 0; i < n; i++) {
    dates.push(formatDateKey(subDays(today, i)));
  }
  
  return dates.reverse();
}

// Get the day of week number (0 = Sunday, 1 = Monday, etc.)
export function getDayOfWeek(date: Date | string): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return getDay(d);
}

// Get ISO week number
export function getWeekNumber(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

// Check if two dates are in the same week
export function isSameWeek(date1: Date | string, date2: Date | string, weekStartsOnMonday = true): boolean {
  const d1 = typeof date1 === 'string' ? parseISO(date1) : date1;
  const d2 = typeof date2 === 'string' ? parseISO(date2) : date2;
  
  const start1 = getWeekStart(d1, weekStartsOnMonday);
  const start2 = getWeekStart(d2, weekStartsOnMonday);
  
  return isSameDay(start1, start2);
}

// Get days between two dates
export function daysBetween(date1: Date | string, date2: Date | string): number {
  const d1 = typeof date1 === 'string' ? parseISO(date1) : date1;
  const d2 = typeof date2 === 'string' ? parseISO(date2) : date2;
  return Math.abs(differenceInDays(d1, d2));
}

