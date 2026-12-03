import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail, Moon, Sun } from 'lucide-react';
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

export function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_RE.test(email.trim())) {
      errors.email = 'That does not look like a valid email address.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    } else if (password.length < 4) {
      errors.password = 'Password must be at least 4 characters.';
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
      await login(email.trim(), password);
      sound.success();
      toast.success('Welcome back! Ready to keep your streak alive?');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      sound.error();
      setFormError(err?.message || 'Unable to log in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setFormError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      sound.error();
      setFormError(err?.message || 'Could not start Google sign-in.');
      setGoogleLoading(false);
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
          <Mascot mood={formError ? 'sad' : 'happy'} size="md" />
          <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back!
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            Log in to continue your PathUp career quest.
          </p>
        </div>

        <Card variant="elevated" padding="lg">
          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-2xl border-2 border-rose-300 bg-rose-50 px-3.5 py-3 text-sm font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleLogin}
            className="mb-5 flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-teal/30 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            {googleLoading ? (
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            Sign in with Google
          </button>

          <div className="relative mb-5 flex items-center justify-center">
            <div className="h-0.5 w-full bg-surface-border dark:bg-surface-dark-border" />
            <span className="bg-white dark:bg-surface-dark-card px-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Or with email
            </span>
            <div className="h-0.5 w-full bg-surface-border dark:bg-surface-dark-border" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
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
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Password
                </label>
                <Link
                  to="/reset-password"
                  className="text-xs font-extrabold text-brand-teal hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="At least 4 characters"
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
              Log In
            </Button>
          </form>

          <p className="mt-5 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
            New to PathUp?{' '}
            <Link to="/signup" className="text-brand-navy hover:underline">
              Create an account
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
