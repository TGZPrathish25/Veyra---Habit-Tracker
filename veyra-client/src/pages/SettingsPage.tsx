/** Settings tabs — Account, Appearance, Privacy & Friends, Notifications (Corbel theme). */
import React, { useState, useEffect, useRef } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassInput } from '@/components/glass/GlassInput';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { apiClient } from '@/lib/apiClient';
import { firestoreService } from '@/lib/firestoreService';
import { auth } from '@/config/firebase';
import { useThemeStore, type Theme } from '@/store/themeStore';
import {
  User as UserIcon,
  Palette,
  Shield,
  Bell,
  CheckCircle2,
  AlertCircle,
  Save,
  Volume2,
  Clock,
  Sun,
  Moon,
} from 'lucide-react';
import { isSoundEnabled, setSoundEnabled, playHabitChime } from '@/lib/sound';

type Tab = 'account' | 'appearance' | 'privacy' | 'notifications';

export const SettingsPage: React.FC = () => {
  const { user, settings, updateUser, updateSettings } = useAuth();
  const { theme, setTheme } = useThemeStore();
  const [activeTab, setActiveTab] = useState<Tab>('account');

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [friendVisibility, setFriendVisibility] = useState(settings?.friendVisibilityLevel ?? 2);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(settings?.leaderboardOptIn ?? true);

  const [dailyEveningReminder, setDailyEveningReminder] = useState(true);
  const [taskDueReminder, setTaskDueReminder] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [deadlineAlerts, setDeadlineAlerts] = useState(true);
  const [soundEffects, setSoundEffects] = useState(() => isSoundEnabled());

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Sync state if user hydrates
  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.username) setUsername(user.username);
      if (user.avatarUrl !== undefined) setAvatarUrl(user.avatarUrl || '');
      if (user.timezone) setTimezone(user.timezone);
    }
  }, [user]);

  // Sync state if settings hydrate
  useEffect(() => {
    if (settings) {
      if (settings.friendVisibilityLevel !== undefined) {
        setFriendVisibility(settings.friendVisibilityLevel);
      }
      if (settings.leaderboardOptIn !== undefined) {
        setLeaderboardOptIn(settings.leaderboardOptIn);
      }
      if (settings.notificationPrefs && typeof settings.notificationPrefs === 'object') {
        const notifs = settings.notificationPrefs as {
          push?: boolean;
          deadlines?: boolean;
          dailyEveningReminder?: boolean;
          taskDueReminder?: boolean;
        };
        if (notifs.push !== undefined) setPushNotifs(notifs.push);
        if (notifs.deadlines !== undefined) setDeadlineAlerts(notifs.deadlines);
        if (notifs.dailyEveningReminder !== undefined) setDailyEveningReminder(notifs.dailyEveningReminder);
        if (notifs.taskDueReminder !== undefined) setTaskDueReminder(notifs.taskDueReminder);
      }
    }
  }, [settings]);

  const updateCallbacksRef = useRef({ updateUser, updateSettings });
  updateCallbacksRef.current = { updateUser, updateSettings };

  // Fetch freshest profile & settings on mount
  useEffect(() => {
    apiClient
      .get<{ data: { user?: { name?: string; username?: string; avatarUrl?: string | null; timezone?: string }; settings?: Record<string, unknown> } }>('/users/me')
      .then((res) => {
        if (res.data?.data?.user) updateCallbacksRef.current.updateUser(res.data.data.user);
        if (res.data?.data?.settings) updateCallbacksRef.current.updateSettings(res.data.data.settings);
      })
      .catch(() => {});
  }, []);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const normalizedAvatarUrl = avatarUrl.trim() || null;
    try {
      try {
        const res = await apiClient.patch<{ data: { name: string; username: string; avatarUrl: string | null; timezone: string } }>(
          '/users/me',
          { name, username, avatarUrl: normalizedAvatarUrl, timezone }
        );
        if (res.data?.data) {
          updateUser(res.data.data);
        } else {
          updateUser({ name, username, avatarUrl: normalizedAvatarUrl, timezone });
        }
      } catch (apiErr) {
        console.warn('Server updateMe failed, falling back locally:', apiErr);
        updateUser({ name, username, avatarUrl: normalizedAvatarUrl, timezone });
      }

      const firestoreUid = auth?.currentUser?.uid || user?.firebaseUid || user?.id;
      if (firestoreUid) {
        await firestoreService.upsertUserProfile({
          uid: firestoreUid,
          name,
          username,
          avatarUrl: normalizedAvatarUrl,
          timezone,
        }).catch((err) => console.warn('Firestore upsertUserProfile warning:', err));
      }
      setMessage({ type: 'success', text: 'Account profile updated successfully.' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update account';
      setMessage({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setMessage(null);
    const payload = {
      theme,
      friendVisibilityLevel: Number(friendVisibility),
      leaderboardOptIn,
      notificationPrefs: {
        push: pushNotifs,
        deadlines: deadlineAlerts,
        dailyEveningReminder,
        taskDueReminder,
      },
    };
    try {
      setTheme(theme);
      try {
        await apiClient.patch('/users/me/settings', payload);
      } catch (apiErr) {
        console.warn('Server updateSettings failed, falling back locally:', apiErr);
      }
      updateSettings(payload);

      const firestoreUid = auth?.currentUser?.uid || user?.firebaseUid || user?.id;
      if (firestoreUid) {
        await firestoreService.saveUserSettings(firestoreUid, payload)
          .catch((err) => console.warn('Firestore saveUserSettings warning:', err));
      }

      setMessage({ type: 'success', text: 'Settings preferences saved successfully.' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update settings';
      setMessage({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, theme, privacy levels, and notification preferences."
      />

      {message && (
        <div
          className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-fluid-sm border ${
            message.type === 'success'
              ? 'bg-[var(--color-primary-soft)] border-[var(--color-primary)]/30 text-[var(--color-primary)]'
              : 'bg-red-500/10 border-red-500/20 text-red-500 dark:text-red-400'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b mb-6 overflow-x-auto gap-2" style={{ borderColor: 'var(--color-border)' }}>
        <button
          onClick={() => setActiveTab('account')}
          className={`flex items-center gap-2 pb-3 px-3 text-fluid-sm font-medium border-b-2 transition-all shrink-0 ${
            activeTab === 'account'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <UserIcon size={16} />
          <span>Account</span>
        </button>
        <button
          onClick={() => setActiveTab('appearance')}
          className={`flex items-center gap-2 pb-3 px-3 text-fluid-sm font-medium border-b-2 transition-all shrink-0 ${
            activeTab === 'appearance'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <Palette size={16} />
          <span>Appearance</span>
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex items-center gap-2 pb-3 px-3 text-fluid-sm font-medium border-b-2 transition-all shrink-0 ${
            activeTab === 'privacy'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <Shield size={16} />
          <span>Privacy & Friends</span>
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 pb-3 px-3 text-fluid-sm font-medium border-b-2 transition-all shrink-0 ${
            activeTab === 'notifications'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <Bell size={16} />
          <span>Notifications</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="glass p-6 md:p-8 rounded-2xl max-w-2xl">
        {activeTab === 'account' && (
          <form onSubmit={handleSaveAccount} className="space-y-5">
            {/* Profile Picture Preview & URL */}
            <div
              className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border"
              style={{
                background: 'var(--color-surface-hover)',
                borderColor: 'var(--color-border)',
              }}
            >
              <UserAvatar
                src={avatarUrl.trim() || null}
                name={name || username || user?.email || 'User'}
                size="2xl"
              />
              <div className="flex-1 w-full space-y-2">
                <GlassInput
                  label="Profile Picture URL"
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    Leave blank to use your theme-adaptive initials avatar.
                  </p>
                  {avatarUrl.trim() && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl('')}
                      className="text-[11px] font-semibold hover:underline shrink-0"
                      style={{ color: 'var(--color-danger)' }}
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <GlassInput
              label="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            <GlassInput
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="username"
            />
            <div>
              <label className="block text-fluid-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                Timezone
              </label>
              <input
                type="text"
                className="glass-input w-full min-h-[44px]"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="Asia/Kolkata"
              />
              <p className="text-[12px] mt-1" style={{ color: 'var(--color-text-muted)' }}>
                Fixed to Indian Standard Time (Asia/Kolkata, UTC+05:30) for accurate habit tracking and midnight resets.
              </p>
            </div>
            <GlassButton
              type="submit"
              variant="primary"
              disabled={saving}
              className="flex items-center gap-2 min-h-[44px] px-6"
            >
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </GlassButton>
          </form>
        )}

        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-fluid-base font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                Theme Selection
              </h3>
              <p className="text-fluid-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>
                Choose between warm neutral Light Mode and deep charcoal Dark Mode.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: 'light' as Theme,
                    icon: Sun,
                    label: 'Light Mode',
                    desc: 'Clean warm off-white surfaces with sage green accents',
                  },
                  {
                    id: 'dark' as Theme,
                    icon: Moon,
                    label: 'Dark Mode',
                    desc: 'Deep charcoal background with sage green accents',
                  },
                ].map((preset) => {
                  const Icon = preset.icon;
                  const isSelected = theme === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setTheme(preset.id)}
                      className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                        isSelected
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-1 ring-[var(--color-primary)]'
                          : 'border-[var(--color-border)] hover:border-[var(--color-text-muted)] bg-[var(--color-surface)]'
                      }`}
                    >
                      <div
                        className={`p-2.5 rounded-xl ${
                          isSelected
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-[var(--color-surface-hover)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        <Icon size={20} />
                      </div>
                      <div>
                        <div className="font-semibold text-fluid-sm" style={{ color: 'var(--color-text)' }}>
                          {preset.label}
                        </div>
                        <div className="text-[12px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                          {preset.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <GlassButton onClick={handleSaveSettings} disabled={saving} className="flex items-center gap-2">
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Appearance'}</span>
            </GlassButton>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-fluid-base font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                Friend Privacy Level
              </h3>
              <p className="text-fluid-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>
                Controls what connected friends can see about your productivity.
              </p>
              <div className="space-y-2">
                {[
                  { level: 1, label: 'Level 1: Overall percentage only', desc: 'Friends only see your overall daily completion %.' },
                  { level: 2, label: 'Level 2: Percentage + counts', desc: 'Friends see your % and completed/total counts.' },
                  { level: 3, label: 'Level 3: Task names + status', desc: 'Friends see task titles and completed checks.' },
                  { level: 4, label: 'Level 4: Full profile', desc: 'Friends see daily, weekly, monthly, and streak summaries.' },
                ].map((item) => (
                  <label
                    key={item.level}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      friendVisibility === item.level
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                        : 'border-[var(--color-border)] hover:border-[var(--color-text-muted)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="friendVisibility"
                      checked={friendVisibility === item.level}
                      onChange={() => setFriendVisibility(item.level)}
                      className="mt-1 accent-[var(--color-primary)]"
                    />
                    <div>
                      <div className="text-fluid-sm font-medium" style={{ color: 'var(--color-text)' }}>
                        {item.label}
                      </div>
                      <div className="text-fluid-xs" style={{ color: 'var(--color-text-muted)' }}>
                        {item.desc}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-fluid-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    Opt-in to Friends Leaderboard
                  </div>
                  <div className="text-fluid-xs" style={{ color: 'var(--color-text-muted)' }}>
                    Display your weekly XP and completion % on friends-only leaderboards.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={leaderboardOptIn}
                  onChange={(e) => setLeaderboardOptIn(e.target.checked)}
                  className="w-5 h-5 rounded accent-[var(--color-primary)]"
                />
              </label>
            </div>

            <GlassButton onClick={handleSaveSettings} disabled={saving} className="flex items-center gap-2">
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Privacy'}</span>
            </GlassButton>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer p-3.5 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-text-muted)] transition-all">
                <div className="pr-4">
                  <div className="text-fluid-sm font-medium flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                    <Clock size={16} className="text-[var(--color-primary)] shrink-0" />
                    <span>Scheduled 9:00 PM Habit Check-in</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-semibold uppercase tracking-wider">
                      ON by default
                    </span>
                  </div>
                  <div className="text-fluid-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                    Receive your daily completion summary, remaining percentage, and streak reminder strictly at 9:00 PM India timezone (Asia/Kolkata).
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={dailyEveningReminder}
                  onChange={(e) => setDailyEveningReminder(e.target.checked)}
                  className="w-5 h-5 rounded accent-[var(--color-primary)] cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-3.5 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-text-muted)] transition-all">
                <div className="pr-4">
                  <div className="text-fluid-sm font-medium flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                    <Bell size={16} className="text-[var(--color-warning)] shrink-0" />
                    <span>1-Hour Task Due Reminder Pop-up</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-warning)]/15 text-[var(--color-warning)] font-semibold uppercase tracking-wider">
                      ON by default
                    </span>
                  </div>
                  <div className="text-fluid-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                    Pop up an alert notification 1 hour before each task's scheduled time to remind you to complete it on-time for maximum +15 XP!
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={taskDueReminder}
                  onChange={(e) => setTaskDueReminder(e.target.checked)}
                  className="w-5 h-5 rounded accent-[var(--color-primary)] cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-3.5 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-text-muted)]">
                <div>
                  <div className="text-fluid-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    Push & In-App Notifications
                  </div>
                  <div className="text-fluid-xs" style={{ color: 'var(--color-text-muted)' }}>
                    Receive real-time notifications for friend activities and challenges.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={pushNotifs}
                  onChange={(e) => setPushNotifs(e.target.checked)}
                  className="w-5 h-5 rounded accent-[var(--color-primary)]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-3.5 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-text-muted)]">
                <div>
                  <div className="text-fluid-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    Deadline Urgency Alerts
                  </div>
                  <div className="text-fluid-xs" style={{ color: 'var(--color-text-muted)' }}>
                    Show popups when tasks are approaching (&lt;3h) or urgent (&lt;30m).
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={deadlineAlerts}
                  onChange={(e) => setDeadlineAlerts(e.target.checked)}
                  className="w-5 h-5 rounded accent-[var(--color-primary)]"
                />
              </label>

              <div className="p-3.5 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-text-muted)] flex items-center justify-between">
                <div>
                  <div className="text-fluid-sm font-medium flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                    <Volume2 size={16} className="text-[var(--color-primary)]" />
                    <span>Reward Audio Effects</span>
                  </div>
                  <div className="text-fluid-xs" style={{ color: 'var(--color-text-muted)' }}>
                    Play synthesized chimes on habit check-off, level up fanfares, and streak boosts.
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => playHabitChime()}
                    className="text-[11px] px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-hover)] text-[var(--color-text)] transition-colors"
                  >
                    Test Chime
                  </button>
                  <input
                    type="checkbox"
                    checked={soundEffects}
                    onChange={(e) => {
                      setSoundEffects(e.target.checked);
                      setSoundEnabled(e.target.checked);
                    }}
                    className="w-5 h-5 rounded accent-[var(--color-primary)] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <GlassButton onClick={handleSaveSettings} disabled={saving} className="flex items-center gap-2">
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Notifications'}</span>
            </GlassButton>
          </div>
        )}
      </div>
    </AppShell>
  );
};
