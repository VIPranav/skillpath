import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Bell, Target, Zap, Trophy, ArrowRight, Settings, TrendingUp, Star, Building2, CheckCircle2, AlertCircle, ClipboardCheck, Bot, Brain, Sparkles } from 'lucide-react';
import { Button, Card, ProgressBar, Badge, XPCounter, StreakFlame, LoadingState, EmptyState, useToast, usePrefersReducedMotion } from '../../design';
import { useAuth } from '../../auth';
import { api } from '../../api';

const matchItemName = (item) => item?.skill || item?.name || '';
const isCertificationMatchItem = (item) => item?.importance === 'certification' || item?.source === 'certification';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [gamification, setGamification] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const results = await Promise.allSettled([
          api.getMe(),
          api.getGamification(),
          api.getRoadmap(),
          api.getNotifications(),
          api.getSkills(),
          api.getCertifications(),
        ]);
        const [profileResult, gamificationResult, roadmapResult, notificationResult, skillsResult, certificationsResult] = results;
        if (profileResult.status === 'rejected') {
          throw new Error(`Profile: ${profileResult.reason?.message || 'failed to load'}`);
        }
        const profileData = profileResult.value;
        const gamData = gamificationResult.status === 'fulfilled' ? gamificationResult.value : null;
        const roadData = roadmapResult.status === 'fulfilled' ? roadmapResult.value : null;
        const notifData = notificationResult.status === 'fulfilled' ? notificationResult.value : [];
        const skillsData = skillsResult.status === 'fulfilled' ? skillsResult.value : [];
        const certificationData = certificationsResult.status === 'fulfilled' ? certificationsResult.value : [];
        const failedSections = [
          ['gamification', gamificationResult],
          ['roadmap', roadmapResult],
          ['notifications', notificationResult],
          ['skills', skillsResult],
          ['certifications', certificationsResult],
        ].filter(([, result]) => result.status === 'rejected');

        setProfile(profileData);
        setGamification(gamData);
        const savedRoadmap = roadData?.roadmap ?? roadData;
        setRoadmap(savedRoadmap);
        setNotifications((notifData || []).slice(0, 3));
        setSkills(skillsData || []);
        setCertifications(certificationData || []);
        if (failedSections.length) {
          const details = failedSections.map(([section, result]) => `${section}: ${result.reason?.message || 'unavailable'}`).join('; ');
          toast.error(`Dashboard loaded with limited data. ${details}`);
        }
        if (profileData?.goal_role) {
          try {
            const matchData = await api.getMatch({
              role: profileData.goal_role,
              company: profileData.goal_company || '',
            });
            setMatch(matchData);
          } catch {
            const currentSkillMap = new Map((savedRoadmap?.current_state?.skills || [])
              .map((skill) => [matchItemName(skill).toLowerCase(), skill]));
            const currentCertificationNames = new Set((savedRoadmap?.current_state?.certifications || [])
              .map((certification) => matchItemName(certification).toLowerCase()));
            const targetSkills = (savedRoadmap?.target_state?.skills || [])
              .map((skill) => typeof skill === 'string' ? skill : matchItemName(skill))
              .filter(Boolean);
            const targetCertifications = (savedRoadmap?.target_state?.certifications || [])
              .map((certification) => typeof certification === 'string' ? certification : matchItemName(certification))
              .filter(Boolean);
            setMatch(savedRoadmap?.target_state ? {
              percent: savedRoadmap.readiness_score || 0,
              matched: [
                ...targetSkills.filter((name) => currentSkillMap.has(name.toLowerCase())).map((name) => ({
                  name,
                  skill: name,
                  status: 'have',
                  level: currentSkillMap.get(name.toLowerCase())?.level,
                })),
                ...targetCertifications.filter((name) => currentCertificationNames.has(name.toLowerCase())).map((name) => ({
                  name,
                  skill: name,
                  status: 'have',
                  source: 'certification',
                  importance: 'certification',
                })),
              ],
              missing: [
                ...targetSkills.filter((name) => !currentSkillMap.has(name.toLowerCase())).map((name) => ({
                  name,
                  skill: name,
                  status: 'missing',
                })),
                ...targetCertifications.filter((name) => !currentCertificationNames.has(name.toLowerCase())).map((name) => ({
                  name,
                  skill: name,
                  status: 'missing',
                  importance: 'certification',
                })),
              ],
            } : null);
          }
        }
      } catch (error) {
        toast.error(error?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (!loading && profile && !profile.goal_role) {
      navigate('/onboarding', { replace: true });
    }
  }, [loading, profile, navigate]);

  if (loading) return <LoadingState />;

  const dailyGoalPercent = gamification?.daily_goal_percent || 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (dailyGoalPercent / 100) * circumference;
  const readinessPercent = Math.min(100, Math.max(0, match?.percent || 0));
  const readinessCircumference = 2 * Math.PI * 41;
  const matchedItems = match?.matched || [];
  const missingItems = match?.missing || [];
  const matchedNames = new Set(matchedItems.map((item) => matchItemName(item).toLowerCase()));
  const targetSkills = [...matchedItems, ...missingItems]
    .filter((item) => !isCertificationMatchItem(item))
    .map((item) => ({
      name: matchItemName(item),
      matched: item.status === 'have' || matchedNames.has(matchItemName(item).toLowerCase()),
      level: item.level,
    }))
    .filter((item, index, list) => item.name && list.findIndex((entry) => entry.name.toLowerCase() === item.name.toLowerCase()) === index);
  const targetCertifications = [...matchedItems, ...missingItems]
    .filter(isCertificationMatchItem)
    .map((item) => ({
      name: matchItemName(item),
      matched: item.status === 'have' || matchedNames.has(matchItemName(item).toLowerCase()),
    }))
    .filter((item, index, list) => item.name && list.findIndex((entry) => entry.name.toLowerCase() === item.name.toLowerCase()) === index);
  const displayName = profile?.display_name
    || user?.user_metadata?.display_name
    || user?.user_metadata?.full_name
    || user?.email?.split('@')[0]
    || 'Learner';

  const quickActions = [
    { icon: Brain, label: 'Skill Analysis', path: '/assessment', bg: 'bg-amber-600' },
    { icon: Target, label: 'Career Match', path: '/match', bg: 'bg-zinc-700' },
    { icon: BookOpen, label: 'Learning Plan', path: '/roadmap', bg: 'bg-emerald-600' },
    { icon: Bot, label: 'Agent Activity', path: '/agent-log', bg: 'bg-zinc-700' },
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
                Welcome back, {displayName.split(' ')[0]}!
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{today}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
            <Settings className="h-4 w-4" />
            Profile settings
          </Button>
        </div>

        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Your target</p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {profile?.goal_role || 'Choose a target role'}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                <Building2 className="h-4 w-4 text-zinc-400" />
                <span>{profile?.goal_company || 'Open to any company'}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 sm:min-w-56 sm:justify-end">
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90" aria-label={`${readinessPercent}% role readiness`}>
                  <circle cx="48" cy="48" r="41" stroke="currentColor" strokeWidth="7" fill="none" className="text-zinc-100 dark:text-zinc-800" />
                  <circle
                    cx="48"
                    cy="48"
                    r="41"
                    stroke="currentColor"
                    strokeWidth="7"
                    fill="none"
                    strokeLinecap="round"
                    className="text-emerald-600"
                    style={{
                      strokeDasharray: readinessCircumference,
                      strokeDashoffset: readinessCircumference - (readinessPercent / 100) * readinessCircumference,
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{readinessPercent}%</p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">ready</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Role readiness</p>
                <p className="mt-1 max-w-40 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  {match ? `${match.missing?.length || 0} skills to build for this target` : 'Set a role to see your readiness'}
                </p>
              </div>
            </div>
          </div>
          {!profile?.goal_role && (
            <Button className="mt-5" size="sm" onClick={() => navigate('/onboarding')}>
              Set your target
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </Card>

        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Progress tracking</h2>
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

          <Card className="flex items-center gap-3 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Skills tracked</p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {skills.length}
              </p>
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
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="cursor-pointer p-6 transition-shadow hover:shadow-md lg:col-span-2" onClick={() => navigate('/learn')}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                <BookOpen className="h-5 w-5 text-emerald-600" />
                Learning recommendations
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
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <TrendingUp className="h-5 w-5 text-zinc-500" />
              Skill analysis &amp; career matching
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>Edit profile</Button>
          </div>
          <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">Strengths, gaps, and role requirements compared against your current profile.</p>
          <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-zinc-500 dark:text-zinc-400">
            <span>Target role: <strong className="font-medium text-zinc-800 dark:text-zinc-200">{profile?.goal_role || 'Not set'}</strong></span>
            <span>Target company: <strong className="font-medium text-zinc-800 dark:text-zinc-200">{profile?.goal_company || 'Open to any company'}</strong></span>
          </div>
          {match ? (
            <div className="grid gap-6 lg:grid-cols-3">
              <section aria-labelledby="advantages-heading">
                <h3 id="advantages-heading" className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Advantages
                </h3>
                <div className="space-y-2">
                  {matchedItems.length ? matchedItems.map((item, index) => (
                    <div key={`${matchItemName(item)}-${index}`} className="flex items-start gap-2 text-sm">
                      <span className="mt-1 text-emerald-600">+</span>
                      <span className="text-zinc-700 dark:text-zinc-300">{matchItemName(item)}</span>
                    </div>
                  )) : <p className="text-sm text-zinc-500">No matching requirements identified yet.</p>}
                </div>
                {certifications.length > 0 && (
                  <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{certifications.length} completed certification{certifications.length === 1 ? '' : 's'} in your profile</p>
                )}
              </section>
              <section aria-labelledby="gaps-heading">
                <h3 id="gaps-heading" className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  Disadvantages / gaps
                </h3>
                <div className="space-y-2">
                  {missingItems.length ? missingItems.map((item, index) => (
                    <div key={`${matchItemName(item)}-${index}`} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 text-amber-600">−</span>
                      <span className="text-zinc-700 dark:text-zinc-300">{matchItemName(item)}</span>
                    </div>
                  )) : <p className="text-sm text-zinc-500">No identified gaps for these requirements.</p>}
                </div>
              </section>
              <section aria-labelledby="requirements-heading">
                <h3 id="requirements-heading" className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  <Target className="h-4 w-4 text-zinc-500" />
                  Required skills
                </h3>
                <div className="space-y-2">
                  {targetSkills.length ? targetSkills.map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate text-zinc-700 dark:text-zinc-300">{item.name}</span>
                      <Badge variant={item.matched ? 'success' : 'orange'}>{item.matched ? 'Have' : 'Needed'}</Badge>
                    </div>
                  )) : <p className="text-sm text-zinc-500">No skill requirements found.</p>}
                </div>
                <h4 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Required certifications</h4>
                <div className="space-y-2">
                  {targetCertifications.length ? targetCertifications.map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 text-zinc-700 dark:text-zinc-300">{item.name}</span>
                      <Badge variant={item.matched ? 'success' : 'orange'}>{item.matched ? 'Have' : 'Needed'}</Badge>
                    </div>
                  )) : <p className="text-sm text-zinc-500">No certification requirements found.</p>}
                </div>
              </section>
            </div>
          ) : (
            <EmptyState message={profile?.goal_role ? 'Role requirements are not available yet. Regenerate your roadmap to refresh the comparison.' : 'Set a target role to see your advantages and gaps.'} icon={Star} compact />
          )}
        </Card>

        <Card className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                <Bot className="h-5 w-5 text-zinc-500" />
                AI mentor &amp; agent collaboration
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
                Specialized agents track your goal, assess skills, research role requirements, plan your roadmap, and adapt recommendations when your goal changes or performance drops.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate('/agent-log')}>View agent log</Button>
              <Button size="sm" onClick={() => navigate('/learn')}>Ask mentor</Button>
            </div>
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
