import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileUp,
  Rocket,
  Target,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ProgressBar,
  sound,
  usePrefersReducedMotion,
  useToast,
} from '../../design';
import { api } from '../../api';

const STEPS = [
  { id: 'welcome', label: 'Welcome', icon: Rocket },
  { id: 'goal', label: 'Goal', icon: Target },
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'resume', label: 'Resume', icon: FileUp },
  { id: 'summary', label: 'Ready!', icon: CheckCircle2 },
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
    x: direction > 0 ? 40 : -40,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -40 : 40,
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
          className={`h-2 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40 ${
            i === current
              ? 'w-8 bg-zinc-900 dark:bg-zinc-100'
              : i < current
              ? 'w-2 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-600 dark:hover:bg-zinc-500'
              : 'w-2 bg-zinc-200 dark:bg-zinc-800'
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
      initial={reducedMotion ? {} : { y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center text-center py-4"
    >
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-xl font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
        P
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Let's set up your career plan
      </h2>
      <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-500 dark:text-zinc-400">
        We'll ask a few quick questions to personalize your learning path and help you reach your goals faster.
      </p>
      <div className="mt-8 grid w-full max-w-xs grid-cols-3 gap-3">
        {[
          { icon: Target, label: 'Set your goal' },
          { icon: Building2, label: 'Target role' },
          { icon: FileUp, label: 'Add resume' },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center rounded-xl border border-zinc-200 bg-white p-3 text-center dark:border-zinc-800 dark:bg-zinc-900"
          >
            <item.icon className="h-5 w-5 text-zinc-600 dark:text-zinc-300" />
            <span className="mt-2 text-[11px] font-medium leading-4 text-zinc-600 dark:text-zinc-300">{item.label}</span>
          </div>
        ))}
      </div>
      <Button size="lg" className="mt-8" onClick={() => { sound.click(); onNext(); }}>
        Get started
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
      initial={reducedMotion ? {} : { y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="py-2"
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-base font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
          P
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">What's your dream role?</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Pick a career path or type your own goal.</p>
      </div>

      <div className="mb-4">
        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Search or type your goal</label>
        <input
          type="text"
          value={value || search}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val);
            searchCareers(val);
          }}
          placeholder="e.g., Senior Frontend Engineer"
          className="field"
        />
      </div>

      {loading && (
        <p className="py-4 text-center text-sm text-zinc-400">Searching...</p>
      )}

      {!loading && careers.length > 0 && (
        <div className="mb-4 max-h-72 space-y-2 overflow-y-auto">
          {careers.slice(0, 6).map((career) => (
            <button
              key={career.id}
              type="button"
              onClick={() => { sound.click(); onChange(career.title); setCareers([]); setSearch(''); }}
              className="flex w-full items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30"
            >
              <span className="text-lg">{career.emoji || '💼'}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{career.title}</p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {career.description}
                </p>
              </div>
              <Badge variant={career.difficulty === 'Beginner' ? 'green' : career.difficulty === 'Advanced' ? 'neutral' : 'orange'}>
                {career.difficulty || 'Intermediate'}
              </Badge>
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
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
      initial={reducedMotion ? {} : { y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="py-2"
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-base font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
          P
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Dream company? (Optional)</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">We'll tailor your path to match their expectations.</p>
      </div>

      <div className="mb-4">
        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Target company</label>
        <div className="relative">
          <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g., Google, Startup, Any"
            className="field pl-9"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              aria-label="Clear company"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <p className="mb-3 text-xs font-medium text-zinc-500">Popular choices:</p>
      <div className="mb-6 flex flex-wrap gap-2">
        {suggestions.map((company) => (
          <button
            key={company}
            type="button"
            onClick={() => { sound.click(); onChange(company); }}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              value === company
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            {company}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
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
      initial={reducedMotion ? {} : { y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="py-2"
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-base font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
          P
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Upload your resume? (Optional)</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          We'll analyze it to find skill gaps and suggest improvements.
        </p>
      </div>

      <label
        className={[
          'flex cursor-pointer flex-col items-center rounded-xl border border-dashed p-8 text-center transition-colors',
          file
            ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-700 dark:bg-emerald-950/20'
            : 'border-zinc-300 bg-zinc-50 hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-zinc-700 dark:bg-zinc-900/60 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/20',
        ].join(' ')}
      >
        {file ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60">
              <CheckCircle2 className="h-6 w-6 text-emerald-700 dark:text-emerald-400" />
            </div>
            <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">{file.name}</p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {(file.size / 1024).toFixed(0)} KB
            </p>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); handleRemove(); }}
              className="mt-3 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
            >
              Remove file
            </button>
          </>
        ) : (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
              {uploading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-400 border-t-transparent" />
              ) : (
                <Upload className="h-6 w-6 text-zinc-500" />
              )}
            </div>
            <p className="mt-3 text-sm font-medium text-zinc-700 dark:text-zinc-200">
              {uploading ? 'Uploading...' : 'Click to upload or drag & drop'}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">PDF, DOCX up to 10MB</p>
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

      <div className="mt-6 flex items-center justify-between">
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
      initial={reducedMotion ? {} : { scale: 0.98, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="py-2"
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 text-base font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
          P
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">You're all set!</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Here's your career plan summary:</p>
      </div>

      <Card variant="tinted" className="mb-6">
        <dl className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <Target className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Goal role</dt>
              <dd className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">{goal}</dd>
            </div>
          </div>
          {company && (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                <Building2 className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Target company</dt>
                <dd className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">{company}</dd>
              </div>
            </div>
          )}
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <FileUp className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Resume</dt>
              <dd className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {hasResume ? 'Uploaded!' : 'Not uploaded (you can add this later)'}
              </dd>
            </div>
          </div>
        </dl>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => { sound.click(); onBack(); }} disabled={starting}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button variant="primary" size="lg" loading={starting} onClick={handleStart}>
          Start assessment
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
    toast.xp('Career assessment started! Good luck!');
    navigate('/learn', { replace: true });
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-xl">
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
              transition={reducedMotion ? { duration: 0 } : { duration: 0.25, ease: 'easeInOut' }}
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

        <p className="mt-4 text-center text-xs font-medium text-zinc-400">
          Step {currentStep + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  );
}
