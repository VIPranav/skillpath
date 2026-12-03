import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, Moon, Sun } from 'lucide-react';
import { Button, useTheme, useToast } from '../../design';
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
    if (!validate()) return;

    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setSuccess(true);
      toast.success('Reset link sent. Check your inbox.');
    } catch (err) {
      setFormError(err?.message || 'Unable to send reset email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f7] px-4 dark:bg-zinc-950">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between py-5">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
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
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {success ? 'Check your email' : 'Reset your password'}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            {success
              ? 'We sent password reset instructions to your inbox.'
              : 'Enter your email and we will send you a reset link.'}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900 sm:p-7">
          {success ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/40">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                If an account exists for{' '}
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{email}</span>, you will receive a
                password reset link shortly.
              </p>
              <p className="mt-1.5 text-xs text-zinc-400 dark:text-zinc-500">Don't see it? Check your spam folder.</p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSuccess(false);
                  setEmail('');
                }}
              >
                Try another email
              </Button>
            </div>
          ) : (
            <>
              {formError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="label">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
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
                      className={['field pl-9', fieldError ? '!border-rose-400 focus:!border-rose-500' : ''].join(' ')}
                    />
                  </div>
                  {fieldError && <p className="mt-1.5 text-xs text-rose-600">{fieldError}</p>}
                </div>

                <Button type="submit" fullWidth size="lg" loading={submitting}>
                  Send reset link
                </Button>
              </form>

              <p className="mt-5 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Remember your password?{' '}
                <Link to="/login" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
