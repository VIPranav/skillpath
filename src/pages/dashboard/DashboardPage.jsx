import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Bell, Target, Zap, Trophy, ArrowRight, Settings, TrendingUp, Star, ChevronRight } from 'lucide-react';
import { Button, Card, ProgressBar, Badge, Mascot, XPCounter, HeartsBar, StreakFlame, LoadingState, EmptyState, useToast, usePrefersReducedMotion } from '../../design';
import { useAuth } from '../../auth';
import { api } from '../../api';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [gamification, setGamification] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [gamData, roadData, notifData, skillsData] = await Promise.all([
          api.getGamification(),
          api.getRoadmap(),
          api.getNotifications(),
          api.getSkills()
        ]);
        setGamification(gamData);
        setRoadmap(roadData);
        setNotifications(notifData.slice(0, 3));
        setSkills(skillsData);
      } catch (error) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <LoadingState />;

  const dailyGoalPercent = gamification?.daily_goal_progress || 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (dailyGoalPercent / 100) * circumference;

  const quickActions = [
    { icon: BookOpen, label: 'Continue Learning', path: '/learn', bg: 'bg-emerald-600' },
    { icon: Target, label: 'View Roadmap', path: '/roadmap', bg: 'bg-zinc-700' },
    { icon: Trophy, label: 'My Profile', path: '/profile', bg: 'bg-zinc-700' },
    { icon: Zap, label: 'Job Match', path: '/match', bg: 'bg-zinc-700' },
  ];

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-[#faf9f7] text-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
              P
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
                Welcome back, {user?.name?.split(' ')[0] || 'Learner'}!
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{today}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>
            <Settings className="h-4 w-4" />
            Settings
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="flex items-center gap-3 p-4">
            <StreakFlame streak={gamification?.streak || 0} />
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Day streak</p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {gamification?.streak || 0}
              </p>
            </div>
          </Card>

          <Card className="flex items-center gap-3 p-4">
            <XPCounter value={gamification?.xp || 0} showLabel={false} size="md" />
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Total XP</p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {gamification?.xp || 0}
              </p>
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Hearts</p>
            <div className="mt-2">
              <HeartsBar hearts={gamification?.hearts || 5} maxHearts={5} compact />
            </div>
          </Card>

          <Card className="flex items-center justify-center p-4">
            <div className="relative">
              <svg width="90" height="90" className="-rotate-90">
                <circle cx="45" cy="45" r="45" stroke="currentColor" strokeWidth="8" fill="none" className="text-zinc-100 dark:text-zinc-800" />
                <circle
                  cx="45"
                  cy="45"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  className="text-emerald-600"
                  style={{
                    strokeDasharray: circumference,
                    strokeDashoffset,
                    transition: prefersReducedMotion ? 'none' : 'stroke-dashoffset 1s ease-out'
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{dailyGoalPercent}%</span>
                <span className="text-[10px] text-zinc-500">Daily Goal</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="cursor-pointer p-6 transition-shadow hover:shadow-md lg:col-span-2" onClick={() => navigate('/learn')}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                <BookOpen className="h-5 w-5 text-emerald-600" />
                Next lesson
              </h2>
              <ArrowRight className="h-5 w-5 text-zinc-400" />
            </div>
            {roadmap?.steps?.[0] && (
              <>
                <h3 className="mb-2 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                  {roadmap.steps[0].title}
                </h3>
                <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                  {roadmap.steps[0].skill_name} · ~{roadmap.steps[0].hours} hours · +{roadmap.steps[0].xp} XP
                </p>
                <ProgressBar value={roadmap.steps[0].progress || 0} color="green" />
              </>
            )}
            {!roadmap?.steps?.length && (
              <EmptyState message="No lessons yet. Start your journey!" icon={BookOpen} compact />
            )}
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Bell className="h-5 w-5 text-zinc-500" />
              Recent notifications
            </h2>
            <div className="space-y-3">
              {notifications.length > 0 ? notifications.map((notif, i) => (
                <div key={i} className="flex items-start gap-3 p-2 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60">
                  <div className={`mt-2 h-2 w-2 rounded-full ${notif.read ? 'bg-zinc-300 dark:bg-zinc-600' : 'bg-emerald-600'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">{notif.title}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{notif.message}</p>
                  </div>
                </div>
              )) : (
                <EmptyState message="No new notifications" icon={Bell} compact />
              )}
            </div>
            {notifications.length > 0 && (
              <Button variant="ghost" size="sm" className="mt-3 w-full" onClick={() => navigate('/notifications')}>
                View all
              </Button>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <TrendingUp className="h-5 w-5 text-zinc-500" />
              Skill levels
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>Manage</Button>
          </div>
          <div className="space-y-4">
            {skills.length > 0 ? skills.map((skill) => (
              <div key={skill.id}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{skill.name}</span>
                  <span className="text-xs text-zinc-500">Level {skill.level || 1}</span>
                </div>
                <ProgressBar
                  value={Math.min(skill.progress || 0, 100)}
                  color={(skill.progress || 0) >= 90 ? 'gold' : (skill.progress || 0) >= 70 ? 'green' : (skill.progress || 0) >= 40 ? 'blue' : 'gray'}
                />
              </div>
            )) : (
              <EmptyState message="No skills tracked yet. Start learning!" icon={Star} compact />
            )}
          </div>
        </Card>

        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Quick actions</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {quickActions.map((action) => (
              <Card key={action.path} className="cursor-pointer p-4 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700" onClick={() => navigate(action.path)}>
                <div className={`${action.bg} flex h-12 w-12 items-center justify-center rounded-lg text-white`}>
                  <action.icon className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">{action.label}</p>
              </Card>
            ))}
          </div>
        </div>

        {gamification?.recent_badges?.length > 0 && (
          <Card className="p-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Trophy className="h-5 w-5 text-amber-500" />
              Recent achievements
            </h2>
            <div className="flex flex-wrap gap-3">
              {gamification.recent_badges.map((badge, i) => (
                <Badge key={i} variant={badge.rarity || 'common'} size="lg">
                  🏆 {badge.name}
                </Badge>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
