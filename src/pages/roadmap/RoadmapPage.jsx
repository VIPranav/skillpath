import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Target, Lock, CheckCircle, Circle, ArrowRight, Clock, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { Button, Card, Badge, ProgressBar, LoadingState, EmptyState, ErrorState, useToast, usePrefersReducedMotion } from '../../design';
import { api } from '../../api';

const STATUS_STYLES = {
  completed: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-200 dark:border-emerald-900', text: 'text-emerald-700 dark:text-emerald-400', icon: CheckCircle, pulse: false },
  active: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-300 dark:border-emerald-800', text: 'text-emerald-700 dark:text-emerald-400', icon: Circle, pulse: true },
  locked: { bg: 'bg-zinc-50 dark:bg-zinc-900/60', border: 'border-zinc-200 dark:border-zinc-800', text: 'text-zinc-400', icon: Lock, pulse: false }
};

export function RoadmapPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [expandedStep, setExpandedStep] = useState(null);

  const fetchRoadmap = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getRoadmap();
      setRoadmap(data);
    } catch (err) {
      setError(err.message || 'Failed to load roadmap');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoadmap();
  }, [fetchRoadmap]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const data = await api.regenerateRoadmap();
      setRoadmap(data);
      toast.success('Roadmap regenerated successfully!');
    } catch (err) {
      toast.error('Failed to regenerate roadmap');
    } finally {
      setRegenerating(false);
    }
  };

  const handleNodeClick = (step) => {
    if (step.status === 'active') {
      navigate(`/learn?skill=${encodeURIComponent(step.skill_name)}`);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchRoadmap} />;
  if (!roadmap?.steps?.length) return <EmptyState message="No roadmap available. Generate one to get started!" icon={Target} />;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              <Target className="h-7 w-7 text-zinc-800 dark:text-zinc-100" />
              Your career roadmap
            </h1>
            {roadmap.goal_role && (
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
                Goal:{' '}
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{roadmap.goal_role}</span>
                {roadmap.goal_company && (
                  <> at <span className="font-medium text-zinc-900 dark:text-zinc-100">{roadmap.goal_company}</span></>
                )}
              </p>
            )}
          </div>
          <Button variant="outline" onClick={handleRegenerate} disabled={regenerating}>
            <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Regenerating...' : 'Regenerate roadmap'}
          </Button>
        </div>

        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" />

          <div className="space-y-6">
            {roadmap.steps.map((step, index) => {
              const statusConfig = STATUS_STYLES[step.status] || STATUS_STYLES.locked;
              const StatusIcon = statusConfig.icon;
              const isExpanded = expandedStep === step.id;
              const delay = prefersReducedMotion ? 0 : index * 80;

              return (
                <div
                  key={step.id || index}
                  className="relative flex items-start gap-5 opacity-0 animate-fade-in-up"
                  style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
                >
                  <div className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border bg-white dark:bg-zinc-900 ${statusConfig.border} ${statusConfig.bg} ${step.status === 'active' ? 'cursor-pointer' : ''}`}
                    onClick={() => handleNodeClick(step)}
                  >
                    <StatusIcon className={`h-6 w-6 ${statusConfig.text} ${statusConfig.pulse && !prefersReducedMotion ? 'animate-pulse' : ''}`} />
                    {step.status === 'completed' && (
                      <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600">
                        <CheckCircle className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>

                  <Card className={`flex-1 p-5 ${step.status === 'active' ? 'border-zinc-200 shadow-sm dark:border-zinc-800' : ''}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <Badge variant={step.status === 'completed' ? 'success' : step.status === 'active' ? 'info' : 'neutral'}>
                            Step {index + 1}
                          </Badge>
                          {step.unit_label && (
                            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                              {step.unit_label}
                            </span>
                          )}
                        </div>
                        <h3 className={`text-lg font-semibold ${statusConfig.text}`}>
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{step.skill_name}</p>

                        <div className="mt-3 flex items-center gap-4 flex-wrap">
                          <span className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
                            <Zap className="h-4 w-4 text-amber-500" />
                            +{step.xp || 0} XP
                          </span>
                          <span className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
                            <Clock className="h-4 w-4 text-zinc-500" />
                            ~{step.hours || 0} hours
                          </span>
                        </div>

                        {(step.description || step.resources?.length) && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setExpandedStep(isExpanded ? null : step.id); }}
                            className="mt-2 flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            {isExpanded ? 'Less' : 'More details'}
                          </button>
                        )}

                        {isExpanded && (
                          <div className="mt-3 space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                            {step.description && (
                              <p className="text-sm text-zinc-600 dark:text-zinc-400">{step.description}</p>
                            )}
                            {step.resources?.length > 0 && (
                              <div className="space-y-1">
                                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Resources</p>
                                {step.resources.map((r, i) => (
                                  <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                                    className="block truncate text-sm text-zinc-600 hover:underline dark:text-zinc-400">
                                    {r.title || r.url}
                                  </a>
                                ))}
                              </div>
                            )}
                            {step.status !== 'locked' && (
                              <div className="mt-2">
                                <ProgressBar percent={step.progress || 0} color={step.status === 'completed' ? 'green' : 'emerald'} />
                                <p className="mt-1 text-xs text-zinc-500">{step.progress || 0}% complete</p>
                              </div>
                            )}
                          </div>
                        )}

                        {step.status === 'active' && (
                          <Button size="sm" className="mt-3" onClick={() => handleNodeClick(step)}>
                            Start learning
                            <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
