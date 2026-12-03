import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import { Button, useTheme, useToast } from '../../design';
import { useAuth } from '../../auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupPage() {
  const { signup, loginWithGoogle } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [signupNotice, setSignupNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validate = () => {
    const errors = {};
    if (!displayName.trim()) {
      errors.displayName = 'Please enter your name.';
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
    setSignupNotice('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { session } = await signup(email.trim(), password, displayName.trim());
      if (session) {
        toast.success('Account created. Welcome to PathUp.');
        navigate('/onboarding', { replace: true });
      } else {
        setSignupNotice('Account created. Confirm your email, then sign in to finish setting up your profile and roadmap.');
      }
    } catch (err) {
      const message = err?.message || '';
      setFormError(message.toLowerCase().includes('email rate limit exceeded')
        ? 'Supabase has reached its email sending limit. Try Google sign-up, wait for the email quota to reset, or configure custom SMTP in Supabase Dashboard > Authentication > SMTP Settings. If you may already have an account, try signing in.'
        : message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignup = async () => {
    setFormError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle('/onboarding');
    } catch (err) {
      setFormError(err?.message || 'Could not start Google sign-up.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f7] px-4 dark:bg-zinc-950">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between py-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center pb-16">
        <div className="mb-8">
          <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
            P
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Create your account</h1>
          </div>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Set up your profile and get a plan.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900 sm:p-7">
          <Button variant="outline" fullWidth loading={googleLoading} disabled={submitting} onClick={handleGoogleSignup}>
            Continue with Google
          </Button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span className="text-xs text-zinc-400">or sign up with email</span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {signupNotice && (
            <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
              {signupNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="signup-name" className="label">
                Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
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
                    'field pl-9',
                    fieldErrors.displayName ? '!border-rose-400 focus:!border-rose-500' : '',
                  ].join(' ')}
                />
              </div>
              {fieldErrors.displayName && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.displayName}</p>}
            </div>

            <div>
              <label htmlFor="signup-email" className="label">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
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
                    'field pl-9',
                    fieldErrors.email ? '!border-rose-400 focus:!border-rose-500' : '',
                  ].join(' ')}
                />
              </div>
              {fieldErrors.email && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="signup-password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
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
                    'field pl-9 pr-10',
                    fieldErrors.password ? '!border-rose-400 focus:!border-rose-500' : '',
                  ].join(' ')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.password}</p>}
            </div>

            <Button type="submit" fullWidth size="lg" loading={submitting} disabled={googleLoading}>
              Create account
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
