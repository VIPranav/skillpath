import { Component } from 'react';

export class AppErrorBoundary extends Component {
  state = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || String(error) };
  }

  componentDidCatch(error, info) {
    console.error('SkillPath encountered a rendering error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#faf9f7] px-4 dark:bg-zinc-950">
          <section role="alert" className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">This page ran into a problem</h1>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Your data is safe. Reload SkillPath to recover, and check the browser console if the problem returns.
            </p>
            {this.state.errorMessage && (
              <details className="mt-4 rounded-lg bg-zinc-50 p-3 text-left dark:bg-zinc-800">
                <summary className="cursor-pointer text-xs font-medium text-zinc-600 dark:text-zinc-300">Technical details</summary>
                <code className="mt-2 block break-words text-xs text-rose-700 dark:text-rose-300">{this.state.errorMessage}</code>
              </details>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              Reload page
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
