import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Bell, Target, Zap, Trophy, ArrowRight, Settings, Calendar, TrendingUp, Star, ChevronRight } from 'lucide-react';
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
    { icon: BookOpen, label: 'Continue Learning', path: '/learn', color: 'bg-green-500' },
    { icon: Target, label: 'View Roadmap', path: '/roadmap', color: 'bg-blue-500' },
    { icon: Trophy, label: 'My Profile', path: '/profile', color: 'bg-purple-500' },
    { icon: Zap, label: 'Job Match', path: '/match', color: 'bg-orange-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Mascot mood="excited" size="lg" />
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white">
                Welcome back, {user?.name?.split(' ')[0] || 'Learner'}!
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Ready to level up your career today?
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 flex items-center gap-3">
            <StreakFlame streak={gamification?.streak || 0} size="md" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Day Streak</p>
              <p className="text-2xl font-display font-bold text-orange-500">{gamification?.streak || 0}</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-3">
            <XPCounter xp={gamification?.xp || 0} showLabel={false} size="md" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total XP</p>
              <p className="text-2xl font-display font-bold text-yellow-500">{gamification?.xp || 0}</p>
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Hearts</p>
            <HeartsBar hearts={gamification?.hearts || 5} maxHearts={5} compact />
          </Card>

          <Card className="p-4 flex items-center justify-center">
            <div className="relative">
              <svg width="90" height="90" className="-rotate-90">
                <circle cx="45" cy="45" r="45" stroke="currentColor" strokeWidth="8" fill="none" className="text-gray-200 dark:text-gray-700" />
                <circle
                  cx="45"
                  cy="45"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  className="text-green-500"
                  style={{
                    strokeDasharray: circumference,
                    strokeDashoffset,
                    transition: prefersReducedMotion ? 'none' : 'stroke-dashoffset 1s ease-out'
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-display font-bold text-gray-900 dark:text-white">{dailyGoalPercent}%</span>
                <span className="text-[10px] text-gray-500">Daily Goal</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/learn')}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-500" />
                Next Lesson
              </h2>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </div>
            {roadmap?.steps?.[0] && (
              <>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  {roadmap.steps[0].title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {roadmap.steps[0].skill_name} · ~{roadmap.steps[0].hours} hours · +{roadmap.steps[0].xp} XP
                </p>
                <ProgressBar percent={roadmap.steps[0].progress || 0} color="green" />
              </>
            )}
            {!roadmap?.steps?.length && (
              <EmptyState message="No lessons yet. Start your journey!" icon={BookOpen} />
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-blue-500" />
              Recent Notifications
            </h2>
            <div className="space-y-3">
              {notifications.length > 0 ? notifications.map((notif, i) => (
                <div key={i} className="flex items-start gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-2 ${notif.read ? 'bg-gray-300' : 'bg-blue-500 animate-pulse'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{notif.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{notif.message}</p>
                  </div>
                </div>
              )) : (
                <EmptyState message="No new notifications" icon={Bell} compact />
              )}
            </div>
            {notifications.length > 0 && (
              <Button variant="ghost" size="sm" className="w-full mt-3" onClick={() => navigate('/notifications')}>
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              Skill Levels
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>Manage</Button>
          </div>
          <div className="space-y-4">
            {skills.length > 0 ? skills.map((skill) => (
              <div key={skill.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{skill.name}</span>
                  <span className="text-xs text-gray-500">Level {skill.level || 1}</span>
                </div>
                <ProgressBar percent={Math.min(skill.progress || 0, 100)} color={
                  (skill.progress || 0) >= 90 ? 'gold' :
                  (skill.progress || 0) >= 70 ? 'green' :
                  (skill.progress || 0) >= 40 ? 'blue' : 'gray'
                } />
              </div>
            )) : (
              <EmptyState message="No skills tracked yet. Start learning!" icon={Star} />
            )}
          </div>
        </Card>

        <div>
          <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Card key={action.path} className="p-4 cursor-pointer hover:scale-105 hover:shadow-lg transition-all group" onClick={() => navigate(action.path)}>
                <div className={`${action.color} w-12 h-12 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{action.label}</p>
              </Card>
            ))}
          </div>
        </div>

        {gamification?.recent_badges?.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Recent Achievements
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
