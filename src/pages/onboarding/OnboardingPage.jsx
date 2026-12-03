import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileUp,
  Target,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Mascot,
  ProgressBar,
  sound,
  usePrefersReducedMotion,
  useToast,
} from '../../design';
import { api } from '../../api';

const STEPS = [
  { id: 'welcome', label: 'Welcome', icon: '👋' },
  { id: 'goal', label: 'Goal', icon: '🎯' },
  { id: 'company', label: 'Company', icon: '🏢' },
  { id: 'resume', label: 'Resume', icon: '📄' },
  { id: 'summary', label: 'Ready!', icon: '🚀' },
];

const SUGGESTED_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Meta',
  'Apple',
  'Netflix',
  'Stripe',
  'Shopify',
];

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

function StepDots({ current, total, onSelect }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          onClick={() => onSelect && i < current && onSelect(i)}
          disabled={i >= current}
          className={`h-3 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40 ${
            i === current
              ? 'w-8 bg-brand-navy'
              : i < current
              ? 'w-3 bg-brand-navy/60 cursor-pointer hover:bg-brand-navy/80'
              : 'w-3 bg-slate-300 dark:bg-slate-600'
          }`}
          aria-label={`Step ${i + 1}: ${STEPS[i]?.label}`}
        />
      ))}
    </div>
  );
}

function WelcomeStep({ onNext }) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <motion.div
      initial={reducedMotion ? {} : { y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center py-4"
    >
      <Mascot mood="cheering" size="lg" className="mb-6" />
      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Let's Set Up Your Career Quest!
      </h2>
      <p className="mt-3 text-base font-semibold text-slate-500 dark:text-slate-400 max-w-sm">
        We'll ask a few quick questions to personalize your learning path and help you reach your goals faster.
      </p>
      <div className="mt-8 grid grid-cols-3 gap-3 w-full max-w-xs">
        {[
          { emoji: '🎯', text: 'Set Your Goal' },
          { emoji: '🗺️', text: 'Get a Roadmap' },
          { emoji: '📈', text: 'Track Progress' },
        ].map((item) => (
          <div
            key={item.text}
            className="flex flex-col items-center rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-slate-50 dark:bg-slate-800/50 p-3"
          >
            <span className="text-2xl">{item.emoji}</span>
            <span className="mt-1.5 text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
              {item.text}
            </span>
          </div>
        ))}
      </div>
      <Button size="lg" className="mt-8" onClick={() => { sound.click(); onNext(); }}>
        Let's Go!
        <ArrowRight className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}

function GoalStep({ value, onChange, onNext, onBack }) {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [careers, setCareers] = useState([]);
  const reducedMotion = usePrefersReducedMotion();

  const searchCareers = useCallback(async (query) => {
    setSearch(query);
    if (!query.trim()) {
      setCareers([]);
      return;
    }
    setLoading(true);
    try {
      const result = await api.getCatalog({ q: query, type: 'career' });
      setCareers(result.items || []);
    } catch {
      setCareers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <motion.div
      initial={reducedMotion ? {} : { y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="py-2"
    >
      <div className="mb-5 flex flex-col items-center text-center">
        <Mascot mood="thinking" size="sm" />
        <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
          What's Your Dream Role?
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          Pick a career path or type your own goal.
        </p>
      </div>

      <div className="mb-4">
        <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          Search or type your goal
        </label>
        <input
          type="text"
          value={value || search}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val);
            searchCareers(val);
          }}
          placeholder="e.g., Senior Frontend Engineer"
          className="w-full rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-slate-50 dark:bg-slate-800/70 py-3 px-4 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-brand-teal focus:outline-none focus:ring-4 focus:ring-brand-teal/30"
        />
      </div>

      {loading && (
        <p className="py-4 text-center text-sm font-semibold text-slate-400">Searching...</p>
      )}

      {!loading && careers.length > 0 && (
        <div className="max-h-48 space-y-2 overflow-y-auto mb-4">
          {careers.slice(0, 6).map((career) => (
            <button
              key={career.id}
              type="button"
              onClick={() => { sound.click(); onChange(career.title); setCareers([]); setSearch(''); }}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card p-3 text-left hover:border-brand-navy focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-navy/30 transition-colors"
            >
              <span className="text-xl">{career.emoji || '💼'}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{career.title}</p>
                <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {career.description}
                </p>
              </div>
              <Badge variant={career.difficulty === 'Beginner' ? 'green' : career.difficulty === 'Advanced' ? 'purple' : 'orange'}>
                {career.difficulty || 'Intermediate'}
              </Badge>
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-between mt-6">
        <Button variant="ghost" onClick={() => { sound.click(); onBack(); }}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button
          size="lg"
          disabled={!value?.trim()}
          onClick={() => { sound.click(); onNext(); }}
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

function CompanyStep({ value, onChange, onNext, onBack }) {
  const reducedMotion = usePrefersReducedMotion();
  const [suggestions] = useState(SUGGESTED_COMPANIES);

  return (
    <motion.div
      initial={reducedMotion ? {} : { y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="py-2"
    >
      <div className="mb-5 flex flex-col items-center text-center">
        <Mascot mood="happy" size="sm" />
        <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
          Dream Company? (Optional)
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          We'll tailor your path to match their expectations.
        </p>
      </div>

      <div className="mb-4">
        <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          Target company
        </label>
        <div className="relative">
          <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g., Google, Startup, Any"
            className="w-full rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-10 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-brand-teal focus:outline-none focus:ring-4 focus:ring-brand-teal/30"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <p className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">Popular choices:</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {suggestions.map((company) => (
          <button
            key={company}
            type="button"
            onClick={() => { sound.click(); onChange(company); }}
            className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-colors ${
              value === company
                ? 'border-brand-teal bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300'
                : 'border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-600 dark:text-slate-300 hover:border-brand-teal/50'
            }`}
          >
            {company}
          </button>
        ))}
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => { sound.click(); onBack(); }}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button size="lg" onClick={() => { sound.click(); onNext(); }}>
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

function ResumeStep({ file, onFileChange, onNext, onBack }) {
  const reducedMotion = usePrefersReducedMotion();
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 10 * 1024 * 1024) {
      sound.error();
      return;
    }

    setUploading(true);
    try {
      await api.uploadResume(selected);
      sound.success();
      onFileChange(selected);
    } catch {
      sound.error();
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    onFileChange(null);
  };

  return (
    <motion.div
      initial={reducedMotion ? {} : { y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="py-2"
    >
      <div className="mb-5 flex flex-col items-center text-center">
        <Mascot mood="excited" size="sm" />
        <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
          Upload Your Resume? (Optional)
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          We'll analyze it to find skill gaps and suggest improvements.
        </p>
      </div>

      <label
        className={[
          'flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed p-8 transition-colors',
          file
            ? 'border-brand-navy bg-slate-100/50 dark:bg-slate-800/20'
            : 'border-slate-300 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-800/30 hover:border-brand-teal hover:bg-sky-50/50 dark:hover:bg-sky-950/20',
        ].join(' ')}
      >
        {file ? (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/50">
              <CheckCircle2 className="h-7 w-7 text-brand-navy" />
            </div>
            <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{file.name}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {(file.size / 1024).toFixed(0)} KB
            </p>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); handleRemove(); }}
              className="mt-3 text-xs font-extrabold text-brand-red hover:underline"
            >
              Remove file
            </button>
          </>
        ) : (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200 dark:bg-slate-700">
              {uploading ? (
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
              ) : (
                <Upload className="h-7 w-7 text-slate-500" />
              )}
            </div>
            <p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
              {uploading ? 'Uploading...' : 'Click to upload or drag & drop'}
            </p>
            <p className="text-xs font-semibold text-slate-400">PDF, DOCX up to 10MB</p>
          </>
        )}
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          className="hidden"
          disabled={uploading}
        />
      </label>

      <div className="flex justify-between mt-6">
        <Button variant="ghost" onClick={() => { sound.click(); onBack(); }}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button size="lg" onClick={() => { sound.click(); onNext(); }}>
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

function SummaryStep({ goal, company, hasResume, onStart, onBack }) {
  const reducedMotion = usePrefersReducedMotion();
  const [starting, setStarting] = useState(false);

  const handleStart = async () => {
    setStarting(true);
    try {
      await api.setGoal({ target_role: goal, company: company || undefined });
      sound.success();
      onStart();
    } catch {
      sound.error();
      setStarting(false);
    }
  };

  return (
    <motion.div
      initial={reducedMotion ? {} : { scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="py-2"
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <Mascot mood="proud" size="md" />
        <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
          You're All Set!
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          Here's your career quest summary:
        </p>
      </div>

      <Card variant="tinted" className="mb-6">
        <dl className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-navy-light/15">
              <Target className="h-4.5 w-4.5 text-brand-navy-light" />
            </div>
            <div>
              <dt className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Goal Role
              </dt>
              <dd className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{goal}</dd>
            </div>
          </div>
          {company && (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-teal/15">
                <Building2 className="h-4.5 w-4.5 text-brand-teal" />
              </div>
              <div>
                <dt className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Target Company
                </dt>
                <dd className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{company}</dd>
              </div>
            </div>
          )}
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-amber/15">
              <FileUp className="h-4.5 w-4.5 text-brand-amber" />
            </div>
            <div>
              <dt className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Resume
              </dt>
              <dd className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {hasResume ? 'Uploaded!' : 'Not uploaded (you can add this later)'}
              </dd>
            </div>
          </div>
        </dl>
      </Card>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => { sound.click(); onBack(); }} disabled={starting}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button variant="accent" size="lg" loading={starting} onClick={handleStart}>
          <User className="h-4 w-4" />
          Start Assessment
        </Button>
      </div>
    </motion.div>
  );
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [goal, setGoal] = useState('');
  const [company, setCompany] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const goNext = () => {
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const goToStep = (index) => {
    setDirection(index > currentStep ? 1 : -1);
    setCurrentStep(index);
  };

  const handleStartAssessment = () => {
    toast.xp('Career quest started! Good luck!');
    navigate('/learn', { replace: true });
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-surface-muted dark:bg-surface-dark px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-lg">
        <header className="mb-6">
          <ProgressBar value={progress} className="mb-4" />
          <StepDots current={currentStep} total={STEPS.length} onSelect={goToStep} />
        </header>

        <Card variant="elevated" padding="lg">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reducedMotion ? { duration: 0 } : { duration: 0.3, ease: 'easeInOut' }}
            >
              {currentStep === 0 && <WelcomeStep onNext={goNext} />}
              {currentStep === 1 && (
                <GoalStep
                  value={goal}
                  onChange={setGoal}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 2 && (
                <CompanyStep
                  value={company}
                  onChange={setCompany}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 3 && (
                <ResumeStep
                  file={resumeFile}
                  onFileChange={setResumeFile}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 4 && (
                <SummaryStep
                  goal={goal}
                  company={company}
                  hasResume={!!resumeFile}
                  onStart={handleStartAssessment}
                  onBack={goBack}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </Card>

        <p className="mt-4 text-center text-xs font-semibold text-slate-400 dark:text-slate-500">
          Step {currentStep + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  );
}
