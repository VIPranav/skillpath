import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Gamepad2,
  Compass,
  Briefcase,
  Bot,
  User,
  Bell,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  MessageCircle,
  LogOut,
  Mic,
} from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth';
import {
  HeartsBar,
  StreakFlame,
  XPCounter,
  useSound,
  useTheme,
  Mascot,
  Button,
} from '../design';
import { useMentor } from './MentorContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/roadmap', label: 'Roadmap', icon: Map },
  { to: '/learn', label: 'Learn', icon: Gamepad2 },
  { to: '/catalog', label: 'Catalog', icon: Compass },
  { to: '/match', label: 'Job Match', icon: Briefcase },
  { to: '/interview', label: 'Interview', icon: Mic },
  { to: '/agent-log', label: 'Agent Log', icon: Bot },
  { to: '/profile', label: 'Profile', icon: User },
];

const MOBILE_NAV = NAV_ITEMS.slice(0, 5);

export function AppShell({ mentorSlot }) {
  const { isDark, toggleTheme } = useTheme();
  const { muted, toggleMute } = useSound();
  const { logout, user } = useAuth();
  const { openMentor } = useMentor();
  const navigate = useNavigate();

  const [gamification, setGamification] = useState({ xp: 0, streak: 0, hearts: 5, league: 'bronze' });
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const loadHeaderData = async () => {
    try {
      const [g, notifs] = await Promise.all([api.getGamification(), api.getNotifications()]);
      if (g) setGamification(g);
      if (Array.isArray(notifs)) setNotifications(notifs);
    } catch {
      // keep existing state on transient errors
    }
  };

  useEffect(() => {
    loadHeaderData();
    const handler = () => loadHeaderData();
    window.addEventListener('pathup:state-updated', handler);
    return () => window.removeEventListener('pathup:state-updated', handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (n) => {
    try {
      await api.markNotificationRead(n.id);
      setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, read: true } : item)));
      if (n.action_url) {
        setNotifOpen(false);
        navigate(n.action_url);
      }
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-surface-muted dark:bg-surface-dark text-slate-800 dark:text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card p-4 lg:flex"
      >
        <NavLink to="/dashboard" className="mb-6 flex items-center gap-3 px-2">
          <Mascot mood="happy" size="sm" className="!gap-0" />
          <div>
            <span className="font-display text-2xl font-bold tracking-tight text-brand-navy">
              PathUp
            </span>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Career Quest
            </p>
          </div>
        </NavLink>

        <nav className="flex flex-1 flex-col gap-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal',
                  isActive
                    ? 'border-brand-teal/50 bg-cyan-50 dark:bg-cyan-950/50 dark:text-brand-teal'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 space-y-2 border-t-2 border-surface-border dark:border-surface-dark-border pt-4">
          <Button
            variant="purple"
            size="sm"
            fullWidth
            onClick={() => openMentor()}
          >
            <MessageCircle className="h-4 w-4" />
            Ask AI Mentor
          </Button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold uppercase tracking-wide text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Sign Out {user?.display_name ? `(${user.display_name.split(' ')[0]})` : ''}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Status Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b-2 border-surface-border dark:border-surface-dark-border bg-white/95 dark:bg-surface-dark-card/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <NavLink to="/dashboard" className="font-display text-xl font-bold text-brand-navy">
              PathUp
            </NavLink>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:ml-auto">
            <StreakFlame streak={gamification.streak} />
            <XPCounter value={gamification.xp} size="sm" />
            <HeartsBar hearts={gamification.hearts} compact />

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-black text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Notifications list"
                  className="absolute right-0 mt-2 w-80 rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card p-3 shadow-xl z-40"
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-bold text-brand-teal hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs font-semibold text-slate-400">
                        All caught up!
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleMarkRead(n)}
                          className={`w-full rounded-xl border p-2.5 text-left transition-colors ${
                            n.read
                              ? 'border-transparent bg-slate-50 dark:bg-slate-800/40 opacity-75'
                              : 'border-brand-teal/40 bg-sky-50/70 dark:bg-sky-950/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                              {n.title}
                            </span>
                            {!n.read && <span className="h-2 w-2 rounded-full bg-brand-teal" />}
                          </div>
                          <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sound Mute Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={muted ? 'Unmute sound' : 'Mute sound'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
            >
              {muted ? <VolumeX className="h-5 w-5 text-slate-400" /> : <Volume2 className="h-5 w-5 text-brand-navy" />}
            </button>

            {/* Dark/Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
            >
              {isDark ? <Sun className="h-5 w-5 text-brand-amber" /> : <Moon className="h-5 w-5 text-slate-600" />}
            </button>

            {/* Mobile Mentor Trigger */}
            <button
              type="button"
              onClick={() => openMentor()}
              aria-label="Open AI Mentor"
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-brand-navy-light/50 bg-blue-50 dark:bg-blue-950/50 text-brand-navy-dark dark:text-brand-navy-light lg:hidden"
            >
              <MessageCircle className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card px-2 py-2 lg:hidden"
      >
        {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-extrabold',
                isActive ? 'text-brand-teal' : 'text-slate-500 dark:text-slate-400',
              ].join(' ')
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Slide-in Mentor Chat Slot */}
      {mentorSlot}
    </div>
  );
}
