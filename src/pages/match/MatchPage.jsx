import { useState, useEffect, useRef } from 'react';
import { Search, Target, AlertTriangle, CheckCircle, ExternalLink, Loader2, XCircle, Sparkles, BarChart3, Link as LinkIcon } from 'lucide-react';
import { Button, Card, Badge, LoadingState, EmptyState, ErrorState, useToast, usePrefersReducedMotion } from '../../design';
import { api } from '../../api';

function getMatchColor(percent) {
  if (percent >= 90) return { stroke: '#fbbf24', label: 'Excellent!', bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-400' };
  if (percent >= 75) return { stroke: '#22c55e', label: 'Great Match', bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400' };
  if (percent >= 50) return { stroke: '#f97316', label: 'Good Start', bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-400' };
  return { stroke: '#ef4444', label: 'Keep Going', bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-400' };
}

function AnimatedGauge({ percent, size = 180 }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const colors = getMatchColor(percent);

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
            className="text-gray-200 dark:text-gray-700"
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
          <span className="text-4xl font-display font-bold" style={{ color: colors.stroke }}>
            {animatedPercent}%
          </span>
          <p className={`text-sm font-medium ${colors.text}`}>{colors.label}</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white flex items-center justify-center gap-3">
            <Target className="w-8 h-8 text-purple-500" />
            Job Match Analyzer
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-lg mx-auto">
            See how your skills match up against any dream job. Get personalized gaps and learning paths.
          </p>
        </div>

        <Card className="p-6 md:p-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Company
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g., Google, Microsoft, Startup..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 outline-none transition-all text-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Role
                </label>
                <div className="relative">
                  <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., Senior Frontend Engineer..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 outline-none transition-all text-lg"
                  />
                </div>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing Match...
                </>
              ) : (
                <>
                  <Target className="w-5 h-5 mr-2" />
                  Analyze My Match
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
              <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Your match for <strong>{role}</strong> at <strong>{company}</strong>
              </p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Matched Skills ({result.matched?.length || 0})
                </h3>
                {result.matched?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {result.matched.map((skill, i) => (
                      <Badge key={i} variant="success" size="lg">
                        ✓ {typeof skill === 'string' ? skill : skill.name}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No matched skills found</p>
                )}
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Missing Skills ({result.missing?.length || 0})
                </h3>
                {result.missing?.length > 0 ? (
                  <div className="space-y-2">
                    {result.missing.map((skill, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                        <span className="font-medium text-red-700 dark:text-red-400 text-sm">
                          ✗ {typeof skill === 'string' ? skill : skill.name}
                        </span>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-100">
                          Fix it →
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-green-600 text-sm font-medium">🎉 No missing skills!</p>
                )}
              </Card>
            </div>

            {result.breakdown?.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-blue-500" />
                  Skill Breakdown by Category
                </h3>
                <div className="space-y-4">
                  {result.breakdown.map((cat, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{cat.category}</span>
                        <span className="text-sm font-bold" style={{ color: getMatchColor(cat.score).stroke }}>
                          {cat.score}%
                        </span>
                      </div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${cat.score}%`, backgroundColor: getMatchColor(cat.score).stroke }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {result.sources?.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <LinkIcon className="w-5 h-5 text-purple-500" />
                  Sources
                </h3>
                <div className="space-y-2">
                  {result.sources.map((source, i) => (
                    <a key={i} href={source.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                      <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-purple-500" />
                      <span className="text-sm text-blue-600 dark:text-blue-400 group-hover:underline">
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
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Enter a company and role to see your match percentage</p>
          </div>
        )}
      </div>
    </div>
  );
}
