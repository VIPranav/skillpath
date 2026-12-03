import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail, Moon, Sun, User, Zap } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Mascot,
  sound,
  useTheme,
  useToast,
} from '../../design';
import { useAuth } from '../../auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupPage() {
  const { signup, loginDemo, isMockAuth } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const validate = () => {
    const errors = {};
    if (!displayName.trim()) {
      errors.displayName = 'What should we call you?';
    } else if (displayName.trim().length < 2) {
      errors.displayName = 'Name must be at least 2 characters.';
    }
    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_RE.test(email.trim())) {
      errors.email = 'That does not look like a valid email address.';
    }
    if (!password) {
      errors.password = 'Please create a password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) {
      sound.error();
      return;
    }

    setSubmitting(true);
    try {
      await signup(email.trim(), password, displayName.trim());
      sound.success();
      toast.success('Welcome to PathUp! Your career quest begins now!');
      navigate('/onboarding', { replace: true });
    } catch (err) {
      sound.error();
      setFormError(err?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormError('');
    setDemoLoading(true);
    try {
      await loginDemo();
      sound.success();
      toast.xp('Signed in as Alex Rivera (Demo Account)');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      sound.error();
      setFormError(err?.message || 'Could not start demo login.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted dark:bg-surface-dark px-4 py-6 sm:px-6 flex flex-col">
      <header className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-extrabold text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-700 dark:text-slate-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40"
        >
          {isDark ? <Sun className="h-5 w-5 text-brand-amber" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>

      <main className="mx-auto my-auto w-full max-w-md py-6">
        <div className="mb-5 flex flex-col items-center text-center">
          <Mascot mood="happy" size="md" />
          <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Join PathUp!
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            Create your account and start your career quest.
          </p>
          {isMockAuth && (
            <Badge variant="blue" className="mt-2">
              Sandbox Mode Active
            </Badge>
          )}
        </div>

        <Card variant="elevated" padding="lg">
          <div className="mb-5 rounded-2xl border-2 border-brand-teal/30 bg-sky-50/80 dark:bg-sky-950/30 p-3.5">
            <p className="mb-2 text-center text-xs font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              Hackathon Judges &amp; Quick Preview
            </p>
            <Button
              variant="secondary"
              fullWidth
              loading={demoLoading}
              onClick={handleDemoLogin}
            >
              <Zap className="h-4 w-4 fill-current" />
              Instant Demo Login
            </Button>
          </div>

          <div className="relative mb-5 flex items-center justify-center">
            <div className="h-0.5 w-full bg-surface-border dark:bg-surface-dark-border" />
            <span className="bg-white dark:bg-surface-dark-card px-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Or create an account
            </span>
            <div className="h-0.5 w-full bg-surface-border dark:bg-surface-dark-border" />
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-2xl border-2 border-rose-300 bg-rose-50 px-3.5 py-3 text-sm font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Display Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (fieldErrors.displayName) setFieldErrors((p) => ({ ...p, displayName: '' }));
                  }}
                  placeholder="Alex Rivera"
                  aria-invalid={Boolean(fieldErrors.displayName)}
                  className={[
                    'w-full rounded-2xl border-2 bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-4 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-teal/30',
                    fieldErrors.displayName
                      ? 'border-brand-red'
                      : 'border-surface-border dark:border-surface-dark-border focus:border-brand-teal',
                  ].join(' ')}
                />
              </div>
              {fieldErrors.displayName && (
                <p className="mt-1.5 text-xs font-bold text-brand-red">{fieldErrors.displayName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={[
                    'w-full rounded-2xl border-2 bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-4 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-teal/30',
                    fieldErrors.email
                      ? 'border-brand-red'
                      : 'border-surface-border dark:border-surface-dark-border focus:border-brand-teal',
                  ].join(' ')}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs font-bold text-brand-red">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="At least 6 characters"
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={[
                    'w-full rounded-2xl border-2 bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-11 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-teal/30',
                    fieldErrors.password
                      ? 'border-brand-red'
                      : 'border-surface-border dark:border-surface-dark-border focus:border-brand-teal',
                  ].join(' ')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs font-bold text-brand-red">{fieldErrors.password}</p>
              )}
            </div>

            <Button type="submit" fullWidth size="lg" loading={submitting}>
              Create Account
            </Button>
          </form>

          <p className="mt-5 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-navy hover:underline">
              Log in
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
