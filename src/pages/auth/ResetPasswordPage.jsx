import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, Moon, Sun } from 'lucide-react';
import {
  Button,
  Card,
  Mascot,
  sound,
  useTheme,
  useToast,
} from '../../design';
import { useAuth } from '../../auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    if (!email.trim()) {
      setFieldError('Please enter your email address.');
      return false;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFieldError('That does not look like a valid email address.');
      return false;
    }
    setFieldError('');
    return true;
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
      await resetPassword(email.trim());
      sound.success();
      setSuccess(true);
      toast.success('Reset link sent! Check your inbox.');
    } catch (err) {
      sound.error();
      setFormError(err?.message || 'Unable to send reset email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted dark:bg-surface-dark px-4 py-6 sm:px-6 flex flex-col">
      <header className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-extrabold text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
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
          <Mascot mood={success ? 'happy' : 'thinking'} size="md" />
          <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
            {success ? 'Check Your Email!' : 'Forgot Password?'}
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {success
              ? "We've sent password reset instructions to your email."
              : "No worries! Enter your email and we'll send you a reset link."}
          </p>
        </div>

        <Card variant="elevated" padding="lg">
          {success ? (
            <div className="flex flex-col items-center text-center py-4">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50">
                <CheckCircle2 className="h-8 w-8 text-brand-navy" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Email Sent!
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                If an account exists for{' '}
                <span className="font-bold text-slate-700 dark:text-slate-200">{email}</span>,
                you'll receive a password reset link shortly.
              </p>
              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                Don't see it? Check your spam folder.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSuccess(false);
                  setEmail('');
                }}
              >
                Try Another Email
              </Button>
            </div>
          ) : (
            <>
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
                    htmlFor="reset-email"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldError) setFieldError('');
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(fieldError)}
                      className={[
                        'w-full rounded-2xl border-2 bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-4 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-teal/30',
                        fieldError
                          ? 'border-brand-red'
                          : 'border-surface-border dark:border-surface-dark-border focus:border-brand-teal',
                      ].join(' ')}
                    />
                  </div>
                  {fieldError && (
                    <p className="mt-1.5 text-xs font-bold text-brand-red">{fieldError}</p>
                  )}
                </div>

                <Button type="submit" fullWidth size="lg" loading={submitting}>
                  Send Reset Link
                </Button>
              </form>

              <p className="mt-5 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
                Remember your password?{' '}
                <Link to="/login" className="text-brand-navy hover:underline">
                  Log in
                </Link>
              </p>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
