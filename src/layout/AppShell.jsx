import { useEffect, useState } from 'react';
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
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/roadmap', label: 'Roadmap', icon: Map },
  { to: '/learn', label: 'Learn', icon: Gamepad2 },
  { to: '/catalog', label: 'Catalog', icon: Compass },
  { to: '/match', label: 'Career Match', icon: Briefcase },
  { to: '/interview', label: 'Interview', icon: Mic },
  { to: '/agent-log', label: 'AI Agents', icon: Bot },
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
    <div className="min-h-screen bg-[#faf9f7] text-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop sidebar */}
      <aside
        aria-label="Primary navigation"
        className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-zinc-200 bg-white px-3 py-4 dark:border-zinc-800 dark:bg-zinc-900 lg:flex"
      >
        <NavLink to="/dashboard" className="mb-6 flex items-center gap-2.5 rounded-lg px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30">
          <Mascot size="sm" />
          <div className="leading-tight">
            <span className="block text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              PathUp
            </span>
            <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">Career platform</span>
          </div>
        </NavLink>

        <p className="section-label mb-2 px-2">Menu</p>
        <nav className="flex flex-1 flex-col gap-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30',
                  isActive
                    ? 'bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-emerald-700 dark:text-emerald-400' : ''}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <Button variant="secondary" size="sm" fullWidth onClick={() => openMentor()}>
            <MessageCircle className="h-4 w-4" />
            Ask AI mentor
          </Button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out {user?.display_name ? `(${user.display_name.split(' ')[0]})` : ''}
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/85">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
            <NavLink to="/dashboard" className="flex items-center gap-2 lg:hidden">
              <Mascot size="sm" />
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">PathUp</span>
            </NavLink>

            <div className="ml-auto flex items-center gap-1.5">
              <div className="hidden items-center gap-1.5 sm:flex">
                <StreakFlame streak={gamification.streak} />
                <XPCounter value={gamification.xp} size="sm" />
                <HeartsBar hearts={gamification.hearts} compact />
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="relative flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="region"
                    aria-label="Notifications list"
                    className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <div className="mb-1 flex items-center justify-between px-2 py-1.5">
                      <span className="section-label">Notifications</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        Close
                      </button>
                    </div>
                    <div className="max-h-72 space-y-1 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-sm text-zinc-400">You're all caught up.</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleMarkRead(n)}
                            className={`w-full rounded-lg px-2.5 py-2 text-left transition-colors ${
                              n.read
                                ? 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                                : 'bg-emerald-50/60 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-100">{n.title}</span>
                              {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
                            </div>
                            <p className="mt-0.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                title={muted ? 'Unmute sound' : 'Mute sound'}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Light mode' : 'Dark mode'}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => openMentor()}
                aria-label="Open AI mentor"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:hidden"
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-zinc-200 bg-white px-1 py-1.5 dark:border-zinc-800 dark:bg-zinc-900 lg:hidden"
      >
        {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex flex-col items-center gap-0.5 rounded-md px-3 py-1 text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-500 dark:text-zinc-400',
              ].join(' ')
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {mentorSlot}
    </div>
  );
}
