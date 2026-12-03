import { useState, useEffect, useRef } from 'react';
import { Search, Target, AlertTriangle, CheckCircle, ExternalLink, Loader2, Sparkles, BarChart3, Link as LinkIcon } from 'lucide-react';
import { Button, Card, Badge, LoadingState, EmptyState, ErrorState, useToast, usePrefersReducedMotion } from '../../design';
import { api } from '../../api';

function getMatchTone(percent) {
  if (percent >= 90) return { stroke: '#059669', label: 'Excellent', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', bar: 'bg-emerald-600' };
  if (percent >= 75) return { stroke: '#059669', label: 'Great match', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', bar: 'bg-emerald-600' };
  if (percent >= 50) return { stroke: '#d97706', label: 'Good start', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300', bar: 'bg-amber-500' };
  return { stroke: '#dc2626', label: 'Keep going', badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300', bar: 'bg-rose-500' };
}

function AnimatedGauge({ percent, size = 180 }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const colors = getMatchTone(percent);

  useEffect(() => {
    if (prefersReducedMotion) {
      setAnimatedPercent(percent);
      return;
    }
    const duration = 1500;
    const steps = 60;
    const increment = percent / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= percent) {
        setAnimatedPercent(percent);
        clearInterval(timer);
      } else {
        setAnimatedPercent(Math.round(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [percent, prefersReducedMotion]);

  const strokeDashoffset = circumference - (animatedPercent / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={size} height={size / 2 + 40} viewBox={`0 0 ${size} ${size / 2 + 40}`}>
          <path
            d={`M 10 ${size / 2 + 10} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2 + 10}`}
            stroke="currentColor"
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
            className="text-zinc-100 dark:text-zinc-800"
          />
          <path
            d={`M 10 ${size / 2 + 10} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2 + 10}`}
            stroke={colors.stroke}
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset,
              transition: prefersReducedMotion ? 'none' : 'stroke-dashoffset 0.3s ease-out'
            }}
          />
        </svg>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
          <span className="text-4xl font-semibold" style={{ color: colors.stroke }}>
            {animatedPercent}%
          </span>
          <p className={`text-sm font-medium ${colors.badge}`}>{colors.label}</p>
        </div>
      </div>
    </div>
  );
}

export function MatchPage() {
  const toast = useToast();
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const resultRef = useRef(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      toast.error('Please enter both company and role');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setSearched(true);

    try {
      const data = await api.researchJob({ company: company.trim(), role: role.trim() });
      setResult(data);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err.message || 'Failed to analyze job match');
      toast.error('Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const tone = result ? getMatchTone(result.percent || 0) : null;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="text-center">
          <h1 className="flex items-center justify-center gap-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            <Target className="h-7 w-7 text-zinc-800 dark:text-zinc-100" />
            Career matching
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
            Compare your current skills and certifications against a target job role to identify gaps and next steps.
          </p>
        </div>

        <Card className="p-6 md:p-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Company</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g., Google, Microsoft, Startup..."
                    className="field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Role</label>
                <div className="relative">
                  <Sparkles className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., Senior Frontend Engineer..."
                    className="field pl-10"
                  />
                </div>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5" />
                  Analyzing match...
                </>
              ) : (
                <>
                  <Target className="h-5 w-5" />
                  Analyze my match
                </>
              )}
            </Button>
          </form>
        </Card>

        {loading && (
          <LoadingState message="Researching the role and analyzing your skills..." />
        )}

        {error && (
          <ErrorState message={error} onRetry={() => handleSearch({ preventDefault: () => {} })} />
        )}

        {result && (
          <div ref={resultRef} className="space-y-6 opacity-0 animate-fade-in" style={{ animationFillMode: 'forwards' }}>
            <Card className="p-8 text-center">
              <AnimatedGauge percent={result.percent || 0} />
              <p className="mx-auto mt-4 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                Your match for <strong className="font-medium text-zinc-900 dark:text-zinc-100">{role}</strong> at{' '}
                <strong className="font-medium text-zinc-900 dark:text-zinc-100">{company}</strong>
              </p>
            </Card>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card className="p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                  Matched skills ({result.matched?.length || 0})
                </h3>
                {result.matched?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {result.matched.map((skill, i) => (
                      <Badge key={i} variant="green" size="lg">
                        ✓ {typeof skill === 'string' ? skill : skill.name}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500">No matched skills found</p>
                )}
              </Card>

              <Card className="p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  <AlertTriangle className="h-5 w-5 text-rose-600" />
                  Missing skills ({result.missing?.length || 0})
                </h3>
                {result.missing?.length > 0 ? (
                  <div className="space-y-2">
                    {result.missing.map((skill, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-rose-100 bg-rose-50/60 p-3 dark:border-rose-900/50 dark:bg-rose-950/20">
                        <span className="text-sm font-medium text-rose-700 dark:text-rose-300">
                          ✗ {typeof skill === 'string' ? skill : skill.name}
                        </span>
                        <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-100 dark:hover:bg-rose-950/40">
                          Fix it →
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-emerald-700">No missing skills!</p>
                )}
              </Card>
            </div>

            {result.breakdown?.length > 0 && (
              <Card className="p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  <BarChart3 className="h-5 w-5 text-zinc-500" />
                  Skill breakdown by category
                </h3>
                <div className="space-y-4">
                  {result.breakdown.map((cat, i) => {
                    const catTone = getMatchTone(cat.score);
                    return (
                      <div key={i}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{cat.category}</span>
                          <span className="text-sm font-semibold" style={{ color: catTone.stroke }}>
                            {cat.score}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${cat.score}%`, backgroundColor: catTone.stroke }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {result.sources?.length > 0 && (
              <Card className="p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  <LinkIcon className="h-5 w-5 text-zinc-500" />
                  Sources
                </h3>
                <div className="space-y-2">
                  {result.sources.map((source, i) => (
                    <a key={i} href={source.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg p-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60 group">
                      <ExternalLink className="h-4 w-4 text-zinc-400 group-hover:text-zinc-700" />
                      <span className="text-sm text-zinc-700 group-hover:underline dark:text-zinc-300">
                        {source.title || source.url}
                      </span>
                    </a>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}

        {!loading && !error && !result && searched && (
          <EmptyState message="Try searching for a company and role above" icon={Target} />
        )}

        {!searched && (
          <div className="py-12 text-center">
            <Target className="mx-auto mb-4 h-16 w-16 text-zinc-300 dark:text-zinc-600" />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Enter a company and role to see your match percentage</p>
          </div>
        )}
      </div>
    </div>
  );
}
