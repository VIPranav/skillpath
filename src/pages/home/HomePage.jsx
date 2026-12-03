import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  Gamepad2,
  Map,
  Moon,
  Sun,
  Target,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ProgressBar,
  usePrefersReducedMotion,
  useTheme,
} from '../../design';
import { useAuth } from '../../auth';

const STEPS = [
  {
    step: '01',
    title: 'Define your target',
    description: 'Choose the role you want and the company you are aiming for. Upload a resume if you want a faster start.',
    icon: Target,
  },
  {
    step: '02',
    title: 'Measure the gap',
    description: 'A short placement check calibrates your current skills, so the plan focuses on what you actually need.',
    icon: Compass,
  },
  {
    step: '03',
    title: 'Follow the plan',
    description: 'Work through an adaptive roadmap with focused lessons, job match insights, and interview practice.',
    icon: Map,
  },
];

const FEATURES = [
  {
    title: 'Adaptive roadmap',
    description: 'A clear sequence of milestones that updates as your skills grow or your target role changes.',
    icon: Map,
  },
  {
    title: 'Focused practice',
    description: 'Short, interactive exercises that build real recall instead of passive reading.',
    icon: Gamepad2,
  },
  {
    title: 'Live job matching',
    description: 'Compare your skills against real roles and see the exact gaps worth closing next.',
    icon: Briefcase,
  },
  {
    title: 'Interview preparation',
    description: 'Rehearse technical and behavioral questions with structured, instant feedback.',
    icon: Bot,
  },
];

const PREVIEW_STEPS = [
  { title: 'Python fundamentals', status: 'complete' },
  { title: 'SQL joins and indexing', status: 'active' },
  { title: 'API design patterns', status: 'locked' },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const navigate = useNavigate();

  const fadeUp = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: 'easeOut' },
        };

  const primaryTarget = isAuthenticated ? '/dashboard' : '/signup';

  return (
    <div className="min-h-screen bg-[#faf9f7] text-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#faf9f7]/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="app-container flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
              P
            </span>
            <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">PathUp</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-zinc-500 dark:text-zinc-400 md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              How it works
            </a>
            <a href="#features" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              Features
            </a>
            <a href="#get-started" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              Get started
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <Button size="sm" onClick={() => navigate('/dashboard')}>
                Open dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')} className="hidden sm:inline-flex">
                  Log in
                </Button>
                <Button size="sm" onClick={() => navigate('/signup')}>
                  Get started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="app-container pb-20 pt-14 sm:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <motion.div {...fadeUp(0)} className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-soft dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Career development, made measurable
              </div>

              <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-[3.4rem]">
                Build the skills your next role actually requires.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
                PathUp turns an unclear career goal into a practical plan: measure your current skills, close the right
                gaps, and rehearse the conversations that matter.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button size="lg" onClick={() => navigate(primaryTarget)}>
                  {isAuthenticated ? 'Continue your plan' : 'Create your plan'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg" onClick={() => navigate('/catalog')}>
                  Explore career tracks
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Personalized in minutes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Cancel anytime
                </span>
              </div>
            </motion.div>

            {/* Product preview */}
            <motion.div {...fadeUp(0.1)} className="relative lg:col-span-6">
              <div className="rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="rounded-xl border border-zinc-200 bg-[#faf9f7] p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="section-label">Active plan</p>
                      <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                        Backend Engineer
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Target: Stripe</p>
                    </div>
                    <Badge variant="green">78% match</Badge>
                  </div>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-600 dark:text-zinc-300">Unit 2 of 5</span>
                      <span className="text-zinc-500 dark:text-zinc-400">64%</span>
                    </div>
                    <ProgressBar value={64} />
                  </div>

                  <div className="mt-5 space-y-2">
                    {PREVIEW_STEPS.map((step) => (
                      <div
                        key={step.title}
                        className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                          step.status === 'active'
                            ? 'border-emerald-200 bg-emerald-50/60 text-zinc-900 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-zinc-100'
                            : 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          {step.status === 'complete' ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                step.status === 'active' ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-600'
                              }`}
                            />
                          )}
                          <span className={step.status === 'complete' ? 'line-through decoration-zinc-300' : ''}>
                            {step.title}
                          </span>
                        </span>
                        {step.status === 'active' && (
                          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">In progress</span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">Estimated 6 weeks remaining</span>
                    <Button size="sm" onClick={() => navigate(primaryTarget)}>
                      Continue
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-3 hidden rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:block">
                <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Interview readiness</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">82</span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400">+9 this week</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Capability strip */}
        <section className="border-y border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="app-container grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
            {[
              ['Skill gap analysis', 'Know what to learn next'],
              ['Adaptive roadmap', 'A plan that stays current'],
              ['Mock interviews', 'Practice with feedback'],
              ['Job matching', 'Compare against real roles'],
            ].map(([title, subtitle]) => (
              <div key={title}>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{title}</p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="app-container py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="section-label">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              A clear path from where you are to where you want to be.
            </h2>
            <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
              No vague advice and no endless course catalog. Just the next useful thing to do.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-medium tabular-nums text-zinc-400">{item.step}</span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-zinc-900 dark:text-zinc-50">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-y border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="app-container py-20 sm:py-24">
            <div className="max-w-2xl">
              <p className="section-label">What you get</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
                Everything you need to prepare, in one place.
              </h2>
            </div>

            <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800 sm:grid-cols-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="bg-white p-7 dark:bg-zinc-900">
                    <Icon className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
                    <h3 className="mt-5 text-base font-semibold text-zinc-900 dark:text-zinc-50">{feature.title}</h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="get-started" className="app-container py-20 sm:py-24">
          <div className="rounded-2xl bg-zinc-900 px-6 py-12 text-white dark:bg-zinc-900 sm:px-12 sm:py-14">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Start with one clear next step.
                </h2>
                <p className="mt-3 text-sm leading-6 text-zinc-300">
                  Build your profile, set a target role, and get a plan you can act on today.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => navigate(primaryTarget)}
                  className="!bg-white !text-zinc-900 hover:!bg-zinc-100"
                >
                  {isAuthenticated ? 'Open dashboard' : 'Create free account'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => navigate('/catalog')}
                  className="!text-zinc-200 hover:!bg-zinc-800"
                >
                  Browse tracks
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="app-container flex flex-col items-center justify-between gap-3 py-8 text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-[11px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
              P
            </span>
            <span>PathUp</span>
          </div>
          <p>© {new Date().getFullYear()} PathUp. Career development, made practical.</p>
        </div>
      </footer>
    </div>
  );
}
