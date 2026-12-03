import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  Gamepad2,
  Map,
  Moon,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Mascot,
  ProgressBar,
  StreakFlame,
  XPCounter,
  sound,
  usePrefersReducedMotion,
  useTheme,
  useToast,
} from '../../design';
import { useAuth } from '../../auth';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Pick Goal or Upload Resume',
    description:
      'Choose a dream role like Backend Engineer at Stripe or drop your resume to extract your existing skills in seconds.',
    icon: Target,
    accent: 'bg-brand-navy/15 text-brand-navy-dark dark:text-brand-navy-light border-brand-navy/40',
  },
  {
    step: '02',
    title: 'Play a Quick Placement Game',
    description:
      'Skip boring forms. Answer 5 bite-sized interactive challenges to calibrate your Python, SQL, or System Design level.',
    icon: Gamepad2,
    accent: 'bg-brand-teal/15 text-cyan-700 dark:text-cyan-400 border-brand-teal/40',
  },
  {
    step: '03',
    title: 'Adaptive Roadmap & AI Mentor',
    description:
      'Follow a winding Duolingo-style skill path with live job gap research, mock interviews, and Pip cheering you on.',
    icon: Sparkles,
    accent: 'bg-brand-navy-light/15 text-brand-navy-dark dark:text-brand-navy border-brand-navy-light/40',
  },
];

const FEATURES = [
  {
    title: 'Winding Roadmap',
    description:
      'Visual milestone units that adapt whenever your skills grow or your target company changes.',
    icon: Map,
    badge: 'Adaptive Path',
    badgeVariant: 'green',
  },
  {
    title: 'Interactive Skill Games',
    description:
      'Fill-in-the-blank code, pair matching, step ordering, and speed rounds that build real muscle memory.',
    icon: Gamepad2,
    badge: 'Bite-Sized',
    badgeVariant: 'blue',
  },
  {
    title: 'Live Job Match & Research',
    description:
      'Benchmark your skill levels against real roles at Stripe, Google, Airbnb, and see exact gaps to close.',
    icon: Briefcase,
    badge: 'Role Intel',
    badgeVariant: 'orange',
  },
  {
    title: 'AI Mentor & Mock Interviews',
    description:
      'Chat with an always-on career coach and rehearse technical + behavioral questions with instant scoring.',
    icon: Bot,
    badge: '24/7 Coach',
    badgeVariant: 'purple',
  },
];

const PREVIEW_NODES = [
  { title: 'Pythonic Async & Typing', status: 'completed', xp: 60 },
  { title: 'SQL Joins, CTEs & Indexing', status: 'active', xp: 75 },
  { title: 'Stripe Idempotency Patterns', status: 'locked', xp: 90 },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const navigate = useNavigate();

  const [previewXp, setPreviewXp] = useState(1420);
  const [previewClaimed, setPreviewClaimed] = useState(false);

  const handlePreviewBoost = () => {
    if (previewClaimed) return;
    sound.xp();
    setPreviewXp((prev) => prev + 25);
    setPreviewClaimed(true);
  };

  const fadeUp = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: 'easeOut' },
        };

  return (
    <div className="min-h-screen bg-surface-light text-slate-900 dark:bg-surface-dark dark:text-slate-100 transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-surface-border dark:border-surface-dark-border bg-white/90 dark:bg-surface-dark/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40"
          >
            <Mascot mood="happy" size="sm" className="!gap-0" />
            <div className="flex flex-col">
              <span className="font-display text-2xl font-bold tracking-tight text-brand-navy">
                PathUp
              </span>
              <span className="hidden text-[11px] font-extrabold uppercase tracking-wider text-slate-400 sm:block">
                Career Quest Portal
              </span>
            </div>
          </Link>

          <nav aria-label="Primary actions" className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40"
            >
              {isDark ? <Sun className="h-5 w-5 text-brand-amber" /> : <Moon className="h-5 w-5 text-slate-600" />}
            </button>

            {isAuthenticated ? (
              <Button size="sm" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
                  Log In
                </Button>
                <Button size="sm" onClick={() => navigate('/signup')} className="hidden sm:inline-flex">
                  Get Started
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-brand-navy/10 blur-3xl dark:bg-brand-navy/15"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
            {/* Hero Left */}
            <motion.div {...fadeUp(0)} className="lg:col-span-7 text-center lg:text-left">
              <div className="mb-5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
                <Badge variant="green" icon={<Sparkles className="h-3.5 w-3.5" />}>
                  Gamified Career Guidance
                </Badge>
                <Badge variant="blue" icon={<Compass className="h-3.5 w-3.5" />}>
                  AI Mentor + Live Job Match
                </Badge>
              </div>

              <div className="mb-4 flex flex-col items-center gap-4 sm:flex-row lg:items-start">
                <Mascot
                  mood="waving"
                  size="lg"
                  className="shrink-0"
                />
                <div>
                  <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
                    Level up your career,{' '}
                    <span className="text-brand-navy">one quest</span> at a time.
                  </h1>
                  <p className="mt-4 max-w-xl text-base font-semibold leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                    Turn career anxiety into daily momentum. Map your skill gaps for top engineering
                    &amp; AI roles, play 5-minute coding challenges, and practice mock interviews with Pip.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
                <Button
                  size="lg"
                  onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signup')}
                >
                  {isAuthenticated ? 'Continue Your Quest' : 'Start Your Quest'}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>

              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                No credit card required · Sign in with Google or email
              </p>
            </motion.div>

            {/* Hero Right: Interactive Preview Card */}
            <motion.div {...fadeUp(0.12)} className="lg:col-span-5">
              <Card variant="elevated" padding="lg" className="relative overflow-hidden">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StreakFlame streak={7} showLabel />
                    <XPCounter value={previewXp} size="md" />
                  </div>
                  <Badge variant="gold">Gold League</Badge>
                </div>

                <div className="mb-4 rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-surface-muted dark:bg-slate-800/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                        Active Quest
                      </p>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Backend Engineer @ Stripe
                      </h2>
                    </div>
                    <Badge variant="green">78% Match</Badge>
                  </div>
                  <ProgressBar
                    value={previewClaimed ? 76 : 64}
                    max={100}
                    color="green"
                    label="Unit 2 Progress"
                    showPercent
                    className="mt-3"
                  />
                </div>

                <div className="space-y-2.5">
                  {PREVIEW_NODES.map((node, idx) => {
                    const isCompleted = node.status === 'completed';
                    const isActive = node.status === 'active';
                    return (
                      <div
                        key={node.title}
                        className={[
                          'flex items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-bold',
                          isCompleted
                            ? 'border-brand-navy/40 bg-blue-50/70 text-blue-900 dark:bg-blue-950/30 dark:text-blue-200'
                            : isActive
                            ? 'border-brand-teal bg-cyan-50/80 text-cyan-950 dark:bg-cyan-950/40 dark:text-cyan-100'
                            : 'border-surface-border dark:border-surface-dark-border bg-slate-50/60 text-slate-400 dark:bg-slate-800/40',
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={[
                              'flex h-7 w-7 items-center justify-center rounded-xl text-xs font-extrabold',
                              isCompleted
                                ? 'bg-brand-navy text-white'
                                : isActive
                                ? 'bg-brand-teal text-white'
                                : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400',
                            ].join(' ')}
                          >
                            {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                          </span>
                          <span>{node.title}</span>
                        </div>
                        <span className="text-xs font-extrabold uppercase text-amber-600 dark:text-amber-400">
                          +{node.xp} XP
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {previewClaimed ? 'Bonus XP claimed!' : 'Try clicking the preview reward:'}
                  </span>
                  <Button
                    variant={previewClaimed ? 'outline' : 'gold'}
                    size="sm"
                    onClick={handlePreviewBoost}
                    disabled={previewClaimed}
                  >
                    {previewClaimed ? 'Claimed +25 XP' : 'Tap for +25 XP'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-y-2 border-surface-border dark:border-surface-dark-border bg-surface-muted/70 dark:bg-slate-900/40 px-4 py-14 sm:px-6 sm:py-18">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <Badge variant="blue">3 Simple Steps</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                How PathUp Works
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-base font-semibold text-slate-600 dark:text-slate-300">
                Go from uncertain to interview-ready with a personalized quest tailored to your target role.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.step} variant="elevated" className="flex flex-col justify-between">
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 ${item.accent}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className="font-display text-2xl font-bold text-slate-300 dark:text-slate-600">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section className="px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <Badge variant="purple">Everything You Need</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                Built like a game. Backed by real career intel.
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Card key={feat.title} variant="elevated" interactive className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-brand-navy">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          {feat.title}
                        </h3>
                        <Badge variant={feat.badgeVariant}>{feat.badge}</Badge>
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300">
                        {feat.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="px-4 pb-16 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-4xl border-2 border-brand-navy-dark bg-brand-navy px-6 py-10 text-white shadow-chunky-navy sm:px-10 sm:py-12">
            <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <Mascot mood="cheering" size="md" className="shrink-0" />
                <div>
                  <h2 className="font-display text-2xl font-bold sm:text-3xl">
                    Ready to start your streak today?
                  </h2>
                  <p className="mt-1.5 max-w-xl text-sm font-bold text-emerald-50 sm:text-base">
                    Pick your target role in 30 seconds and begin your personalized quest.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="gold"
                  size="lg"
                  onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signup')}
                >
                  {isAuthenticated ? 'Open Dashboard' : 'Create Free Account'}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
