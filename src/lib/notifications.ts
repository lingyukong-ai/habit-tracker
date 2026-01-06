import { getAllHabits, getEntriesForDate } from './db';
import { formatDateKey } from '../utils/dateUtils';

const NOTIFICATION_STORAGE_KEY = 'habit-tracker-notification-timer';

/**
 * Check if notifications are supported and permission is granted
 */
export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * Get current notification permission status
 */
export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Request notification permission from user
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

/**
 * Get pending habits for today that haven't been completed
 */
export async function getPendingHabitsForToday(): Promise<{ name: string; icon: string }[]> {
  const habits = await getAllHabits();
  const today = formatDateKey(new Date());
  const entries = await getEntriesForDate(today);
  
  const completedHabitIds = new Set(
    entries.filter(e => e.completed).map(e => e.habitId)
  );
  
  const pendingHabits = habits.filter(habit => {
    // Skip archived habits
    if (habit.archived) return false;
    
    // Check if already completed today
    if (completedHabitIds.has(habit.id)) return false;
    
    // For daily habits, always show
    if (habit.frequency.type === 'daily') return true;
    
    // For weekly-target, we'd need more complex logic
    // For simplicity, show all non-completed habits
    return true;
  });
  
  return pendingHabits.map(h => ({ name: h.name, icon: h.icon }));
}

/**
 * Show a daily digest notification with pending habits
 */
export async function showDailyDigestNotification(): Promise<void> {
  if (getNotificationPermission() !== 'granted') return;
  
  const pendingHabits = await getPendingHabitsForToday();
  
  if (pendingHabits.length === 0) {
    // All habits complete - show congratulations
    new Notification('🎉 All Done!', {
      body: "You've completed all your habits for today!",
      icon: '/icons/icon-192x192.png',
      tag: 'daily-digest',
    });
    return;
  }
  
  const habitList = pendingHabits.slice(0, 3).map(h => `${h.icon} ${h.name}`).join(', ');
  const moreCount = pendingHabits.length > 3 ? ` +${pendingHabits.length - 3} more` : '';
  
  new Notification(`📋 ${pendingHabits.length} habits pending`, {
    body: `${habitList}${moreCount}`,
    icon: '/icons/icon-192x192.png',
    tag: 'daily-digest',
  });
}

/**
 * Parse time string (HH:mm) to hours and minutes
 */
function parseTime(timeStr: string): { hours: number; minutes: number } {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
}

/**
 * Calculate milliseconds until next occurrence of a specific time
 */
function getMillisecondsUntilTime(timeStr: string): number {
  const { hours, minutes } = parseTime(timeStr);
  const now = new Date();
  const target = new Date();
  
  target.setHours(hours, minutes, 0, 0);
  
  // If the time has already passed today, schedule for tomorrow
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }
  
  return target.getTime() - now.getTime();
}

/**
 * Schedule daily digest notification at specified time
 */
export function scheduleDailyDigest(time: string): void {
  // Clear any existing timer
  cancelDailyDigest();
  
  if (getNotificationPermission() !== 'granted') return;
  
  const msUntilNotification = getMillisecondsUntilTime(time);
  
  // Schedule the notification
  const timerId = window.setTimeout(async () => {
    await showDailyDigestNotification();
    // Re-schedule for the next day
    scheduleDailyDigest(time);
  }, msUntilNotification);
  
  // Store the timer ID
  localStorage.setItem(NOTIFICATION_STORAGE_KEY, String(timerId));
  
  // Log for debugging
  const targetTime = new Date(Date.now() + msUntilNotification);
  console.log(`Daily digest scheduled for ${targetTime.toLocaleString()}`);
}

/**
 * Cancel scheduled daily digest notification
 */
export function cancelDailyDigest(): void {
  const storedTimerId = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
  if (storedTimerId) {
    window.clearTimeout(Number(storedTimerId));
    localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
  }
}

/**
 * Initialize notifications based on stored settings
 */
export async function initializeNotifications(
  enabled: boolean,
  time: string
): Promise<void> {
  if (enabled && getNotificationPermission() === 'granted') {
    scheduleDailyDigest(time);
  } else {
    cancelDailyDigest();
  }
}

/**
 * Send a test notification immediately
 */
export async function sendTestNotification(): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') {
    const granted = await requestNotificationPermission();
    if (!granted) return false;
  }
  
  await showDailyDigestNotification();
  return true;
}

