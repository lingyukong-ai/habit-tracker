import { useState, useEffect } from 'react';
import { Moon, Sun, Bell, Download, Trash2, Info, BellRing } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Header } from '../components/layout/Header';
import { Card, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/Modal';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getSettings, updateSettings, exportAllData, clearAllData } from '../lib/db';
import {
  isNotificationSupported,
  getNotificationPermission,
  scheduleDailyDigest,
  cancelDailyDigest,
  sendTestNotification,
} from '../lib/notifications';
import type { AppSettings } from '../types';
import { cn } from '../utils/cn';

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [notificationSupported] = useState(isNotificationSupported());

  useEffect(() => {
    async function loadSettings() {
      const s = await getSettings();
      setSettings(s);
      
      // Initialize notification scheduling if enabled
      if (s.notificationsEnabled && getNotificationPermission() === 'granted') {
        scheduleDailyDigest(s.dailyDigestTime);
      }
    }
    loadSettings();
  }, []);

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `habit-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleClearData = async () => {
    try {
      await clearAllData();
      window.location.reload();
    } catch (error) {
      console.error('Clear data failed:', error);
    }
  };

  const handleNotificationToggle = async () => {
    if (!settings || !notificationSupported) return;

    if (!settings.notificationsEnabled) {
      // Request permission
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        const newSettings = { ...settings, notificationsEnabled: true };
        await updateSettings(newSettings);
        setSettings(newSettings);
        scheduleDailyDigest(newSettings.dailyDigestTime);
        showToast({
          message: 'Daily reminders enabled!',
          type: 'success',
          duration: 3000,
        });
      } else if (permission === 'denied') {
        showToast({
          message: 'Notifications blocked. Please enable in browser settings.',
          type: 'warning',
          duration: 5000,
        });
      }
    } else {
      const newSettings = { ...settings, notificationsEnabled: false };
      await updateSettings(newSettings);
      setSettings(newSettings);
      cancelDailyDigest();
      showToast({
        message: 'Daily reminders disabled',
        type: 'info',
        duration: 3000,
      });
    }
  };

  const handleTestNotification = async () => {
    const sent = await sendTestNotification();
    if (sent) {
      showToast({
        message: 'Test notification sent!',
        type: 'success',
        duration: 3000,
      });
    } else {
      showToast({
        message: 'Could not send notification. Check permissions.',
        type: 'error',
        duration: 4000,
      });
    }
  };

  const handleTimeChange = async (newTime: string) => {
    if (!settings) return;
    const newSettings = { ...settings, dailyDigestTime: newTime };
    await updateSettings(newSettings);
    setSettings(newSettings);
    
    // Reschedule with new time
    if (settings.notificationsEnabled) {
      scheduleDailyDigest(newTime);
    }
  };

  return (
    <Layout>
      <Header title="Settings" showThemeToggle={false} />

      <div className="px-4 space-y-4">
        {/* Appearance */}
        <Card>
          <CardTitle className="mb-4">Appearance</CardTitle>

          <button
            onClick={toggleTheme}
            className={cn(
              'w-full flex items-center justify-between p-3 rounded-xl',
              'hover:bg-[var(--color-surface-elevated)]',
              'transition-colors duration-150'
            )}
          >
            <div className="flex items-center gap-3">
              {theme === 'light' ? (
                <Sun className="w-5 h-5 text-amber-500" />
              ) : (
                <Moon className="w-5 h-5 text-indigo-400" />
              )}
              <span className="font-medium text-[var(--color-text)]">
                {theme === 'light' ? 'Light Mode' : 'Dark Mode'}
              </span>
            </div>
            <div
              className={cn(
                'w-12 h-6 rounded-full p-0.5 transition-colors',
                theme === 'dark' ? 'bg-[var(--color-primary)]' : 'bg-gray-300'
              )}
            >
              <div
                className={cn(
                  'w-5 h-5 rounded-full bg-white shadow-sm transition-transform',
                  theme === 'dark' && 'translate-x-6'
                )}
              />
            </div>
          </button>
        </Card>

        {/* Notifications */}
        <Card>
          <CardTitle className="mb-4">Notifications</CardTitle>

          {!notificationSupported ? (
            <p className="text-sm text-[var(--color-text-muted)] p-3">
              Notifications are not supported in this browser.
            </p>
          ) : (
            <>
              <button
                onClick={handleNotificationToggle}
                className={cn(
                  'w-full flex items-center justify-between p-3 rounded-xl',
                  'hover:bg-[var(--color-surface-elevated)]',
                  'transition-colors duration-150'
                )}
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-[var(--color-primary)]" />
                  <div className="text-left">
                    <span className="font-medium text-[var(--color-text)]">
                      Daily Digest
                    </span>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Get reminded about pending habits
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    'w-12 h-6 rounded-full p-0.5 transition-colors',
                    settings?.notificationsEnabled
                      ? 'bg-[var(--color-primary)]'
                      : 'bg-gray-300'
                  )}
                >
                  <div
                    className={cn(
                      'w-5 h-5 rounded-full bg-white shadow-sm transition-transform',
                      settings?.notificationsEnabled && 'translate-x-6'
                    )}
                  />
                </div>
              </button>

              {settings?.notificationsEnabled && (
                <div className="mt-3 space-y-3">
                  <div className="p-3 rounded-xl bg-[var(--color-surface)]">
                    <label className="flex items-center justify-between">
                      <span className="text-sm text-[var(--color-text-secondary)]">
                        Reminder time
                      </span>
                      <input
                        type="time"
                        value={settings.dailyDigestTime}
                        onChange={(e) => handleTimeChange(e.target.value)}
                        className="px-3 py-1.5 rounded-lg glass text-[var(--color-text)] text-sm"
                      />
                    </label>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={handleTestNotification}
                  >
                    <BellRing className="w-4 h-4 mr-2" />
                    Send Test Notification
                  </Button>
                </div>
              )}
            </>
          )}
        </Card>

        {/* Data */}
        <Card>
          <CardTitle className="mb-4">Data</CardTitle>

          <div className="space-y-2">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={handleExport}
            >
              <Download className="w-5 h-5 mr-3" />
              Export Data
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
              onClick={() => setShowClearConfirm(true)}
            >
              <Trash2 className="w-5 h-5 mr-3" />
              Clear All Data
            </Button>
          </div>
        </Card>

        {/* About */}
        <Card>
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-[var(--color-text-muted)]" />
            <div>
              <p className="text-sm text-[var(--color-text)]">
                Habit Tracker PWA
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Version 1.0.0
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Clear Data Confirmation */}
      <ConfirmModal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearData}
        title="Clear All Data"
        message="This will permanently delete all your habits and history. This action cannot be undone."
        confirmText="Delete Everything"
        variant="danger"
      />
    </Layout>
  );
}

