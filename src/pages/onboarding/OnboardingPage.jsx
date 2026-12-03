import { useState, useCallback, useEffect } from 'react';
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
import { useAuth } from '../../auth';

const STEPS = [
  { id: 'welcome', label: 'Welcome', icon: Rocket },
  { id: 'profile', label: 'Profile', icon: User },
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
  'OpenAI',
  'Anthropic',
  'NVIDIA',
  'Adobe',
  'Salesforce',
  'Uber',
  'Airbnb',
  'Atlassian',
  'Figma',
  'Spotify',
  'Datadog',
  'Cloudflare',
];

const SUGGESTED_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Engineer',
  'Full-Stack Developer',
  'Data Analyst',
  'Data Scientist',
  'AI & ML Engineer',
  'Cloud & DevOps Engineer',
  'Product Manager',
  'UX Designer',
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

function ProfileDetailsStep({ name, onNameChange, skills, onSkillsChange, certifications, onCertificationsChange, onNext, onBack }) {
  const reducedMotion = usePrefersReducedMotion();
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
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Tell us where you're starting</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Add your name, skills, and completed certifications.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="onboarding-name" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Your name</label>
          <input id="onboarding-name" value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="Your name" className="field" />
        </div>
        <div>
          <label htmlFor="onboarding-skills" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Skills you already have</label>
          <textarea id="onboarding-skills" value={skills} onChange={(event) => onSkillsChange(event.target.value)} placeholder="Python, SQL, React" rows={3} className="field resize-y" />
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Separate skills with commas. You can update levels from your profile later.</p>
        </div>
        <div>
          <label htmlFor="onboarding-certifications" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Certifications completed</label>
          <textarea id="onboarding-certifications" value={certifications} onChange={(event) => onCertificationsChange(event.target.value)} placeholder="AWS Certified Cloud Practitioner" rows={2} className="field resize-y" />
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Separate certifications with commas. Leave blank if you have none yet.</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="ghost" onClick={() => { sound.click(); onBack(); }}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button size="lg" disabled={!name.trim()} onClick={() => { sound.click(); onNext(); }}>
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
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

      <p className="mb-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">Popular roles:</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {SUGGESTED_ROLES.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => { sound.click(); onChange(role); setCareers([]); setSearch(''); }}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              value === role
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            {role}
          </button>
        ))}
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

function SummaryStep({ name, skills, certifications, goal, company, hasResume, onStart, onBack }) {
  const reducedMotion = usePrefersReducedMotion();
  const toast = useToast();
  const [starting, setStarting] = useState(false);
  const [generationStage, setGenerationStage] = useState('');
  const [generationError, setGenerationError] = useState('');

  const handleStart = async () => {
    setStarting(true);
    setGenerationError('');
    let activeStage = 'Starting onboarding';
    const runStage = async (stage, operation) => {
      activeStage = stage;
      setGenerationStage(stage);
      try {
        return await operation();
      } catch (error) {
        throw new Error(`${stage}: ${error?.message || 'request failed'}`);
      }
    };

    try {
      const [currentSkills, currentCertifications] = await runStage(
        'Loading your existing profile...',
        () => Promise.all([api.getSkills(), api.getCertifications()]),
      );
      const existingSkillNames = new Set((currentSkills || []).map((skill) => skill.name.toLowerCase()));
      const skillsToAdd = skills.split(',').map((item) => item.trim()).filter(Boolean);
      const newSkills = skillsToAdd.filter((skillName) => {
        const key = skillName.toLowerCase();
        if (existingSkillNames.has(key)) return false;
        existingSkillNames.add(key);
        return true;
      });
      const existingCertificationNames = new Set((currentCertifications || []).map((certification) => certification.name.toLowerCase()));
      const certificationsToAdd = certifications.split(',').map((item) => item.trim()).filter(Boolean);
      const newCertifications = certificationsToAdd.filter((certificationName) => {
        const key = certificationName.toLowerCase();
        if (existingCertificationNames.has(key)) return false;
        existingCertificationNames.add(key);
        return true;
      });

      await runStage('Saving your profile...', () => api.updateProfile({ display_name: name.trim() }));
      if (newSkills.length) {
        await runStage(`Saving ${newSkills.length} skill${newSkills.length === 1 ? '' : 's'}...`, () =>
          Promise.all(newSkills.map((skillName) => api.addSkill({ name: skillName, level: 0, source: 'manual' }))),
        );
      }
      if (newCertifications.length) {
        await runStage(`Saving ${newCertifications.length} certification${newCertifications.length === 1 ? '' : 's'}...`, () =>
          Promise.all(newCertifications.map((certificationName) => api.addCertification({ name: certificationName }))),
        );
      }
      await runStage('Saving your career goal...', () =>
        api.setGoal({ target_role: goal, company: company || undefined }),
      );

      activeStage = 'Preparing your skill assessment...';
      setGenerationStage(activeStage);
      sound.success();
      onStart(skillsToAdd[0] || 'Python');
    } catch (error) {
      sound.error();
      const message = error?.message || `${activeStage}: could not save your profile. Please try again.`;
      setGenerationError(message);
      toast.error(message);
      setStarting(false);
      setGenerationStage('');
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
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">We'll use your profile and target to build a personalized roadmap.</p>
      </div>

      <Card variant="tinted" className="mb-6">
        <dl className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <User className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Name</dt>
              <dd className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">{name}</dd>
            </div>
          </div>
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
          {starting ? generationStage || 'Preparing assessment...' : 'Continue to skill assessment'}
        </Button>
      </div>
      {generationError && (
        <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
          {generationError}
        </p>
      )}
    </motion.div>
  );
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [displayName, setDisplayName] = useState(user?.user_metadata?.display_name || user?.user_metadata?.full_name || '');
  const [skills, setSkills] = useState('');
  const [certifications, setCertifications] = useState('');
  const [goal, setGoal] = useState('');
  const [company, setCompany] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    async function hydrateProfile() {
      try {
        const [profile, currentSkills, currentCertifications] = await Promise.all([
          api.getMe(),
          api.getSkills(),
          api.getCertifications(),
        ]);
        setDisplayName((current) => current || profile?.display_name || '');
        setSkills((current) => current || (currentSkills || []).map((skill) => skill.name).join(', '));
        setCertifications((current) => current || (currentCertifications || []).map((certification) => certification.name).join(', '));
        setGoal((current) => current || profile?.goal_role || '');
        setCompany((current) => current || profile?.goal_company || '');
      } catch {
        // New profiles may not have optional profile data yet.
      }
    }
    hydrateProfile();
  }, []);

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

  const handleStartAssessment = (skill) => {
    toast.success('Profile saved. Let’s measure your starting skills.');
    navigate(`/assessment?skill=${encodeURIComponent(skill)}`, { replace: true });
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
                <ProfileDetailsStep
                  name={displayName}
                  onNameChange={setDisplayName}
                  skills={skills}
                  onSkillsChange={setSkills}
                  certifications={certifications}
                  onCertificationsChange={setCertifications}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 2 && (
                <GoalStep
                  value={goal}
                  onChange={setGoal}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 3 && (
                <CompanyStep
                  value={company}
                  onChange={setCompany}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 4 && (
                <ResumeStep
                  file={resumeFile}
                  onFileChange={setResumeFile}
                  onNext={goNext}
                  onBack={goBack}
                />
              )}
              {currentStep === 5 && (
                <SummaryStep
                  name={displayName}
                  skills={skills}
                  certifications={certifications}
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
