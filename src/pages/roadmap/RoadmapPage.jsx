import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Target, Lock, CheckCircle, Circle, ArrowRight, Clock, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { Button, Card, Badge, ProgressBar, LoadingState, EmptyState, ErrorState, useToast, usePrefersReducedMotion } from '../../design';
import { api } from '../../api';

const STATUS_COLORS = {
  completed: { bg: 'bg-green-100 dark:bg-green-900/30', border: 'border-green-500', text: 'text-green-700 dark:text-green-400', icon: CheckCircle, pulse: false },
  active: { bg: 'bg-blue-100 dark:bg-blue-900/30', border: 'border-blue-500', text: 'text-blue-700 dark:text-blue-400', icon: Circle, pulse: true },
  locked: { bg: 'bg-gray-100 dark:bg-gray-800', border: 'border-gray-300 dark:border-gray-600', text: 'text-gray-500', icon: Lock, pulse: false }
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
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Target className="w-8 h-8 text-blue-500" />
              Your Career Roadmap
            </h1>
            {roadmap.goal_role && (
              <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
                Goal: <span className="font-semibold text-blue-600 dark:text-blue-400">{roadmap.goal_role}</span>
                {roadmap.goal_company && <> at <span className="font-semibold text-purple-600 dark:text-purple-400">{roadmap.goal_company}</span></>}
              </p>
            )}
          </div>
          <Button variant="outline" onClick={handleRegenerate} disabled={regenerating}>
            <RefreshCw className={`w-4 h-4 mr-2 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Regenerating...' : 'Regenerate Roadmap'}
          </Button>
        </div>

        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-green-400 via-blue-400 to-gray-300 dark:from-green-600 dark:via-blue-600 dark:to-gray-700 rounded-full" />

          <div className="space-y-6">
            {roadmap.steps.map((step, index) => {
              const statusConfig = STATUS_COLORS[step.status] || STATUS_COLORS.locked;
              const StatusIcon = statusConfig.icon;
              const isExpanded = expandedStep === step.id;
              const delay = prefersReducedMotion ? 0 : index * 100;

              return (
                <div
                  key={step.id || index}
                  className={`relative flex items-start gap-6 opacity-0 animate-fade-in-up`}
                  style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
                >
                  <div className={`relative z-10 w-16 h-16 rounded-2xl border-4 ${statusConfig.bg} ${statusConfig.border} flex items-center justify-center flex-shrink-0 cursor-${step.status === 'active' ? 'pointer' : 'default'} hover:scale-110 transition-transform`}
                    onClick={() => handleNodeClick(step)}
                  >
                    <StatusIcon className={`w-7 h-7 ${statusConfig.text} ${statusConfig.pulse && !prefersReducedMotion ? 'animate-pulse' : ''}`} />
                    {step.status === 'completed' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>

                  <Card className={`flex-1 p-5 border-l-4 ${statusConfig.border} ${step.status === 'active' ? 'ring-2 ring-blue-300 dark:ring-blue-700 shadow-lg' : ''}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={step.status === 'completed' ? 'success' : step.status === 'active' ? 'info' : 'default'}>
                            Step {index + 1}
                          </Badge>
                          {step.unit_label && (
                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                              {step.unit_label}
                            </span>
                          )}
                        </div>
                        <h3 className={`text-lg font-display font-bold ${statusConfig.text}`}>
                          {step.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {step.skill_name}
                        </p>

                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Zap className="w-4 h-4 text-yellow-500" />
                            +{step.xp || 0} XP
                          </span>
                          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="w-4 h-4 text-blue-500" />
                            ~{step.hours || 0} hours
                          </span>
                        </div>

                        {(step.description || step.resources?.length) && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setExpandedStep(isExpanded ? null : step.id); }}
                            className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600 mt-2"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            {isExpanded ? 'Less' : 'More details'}
                          </button>
                        )}

                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                            {step.description && (
                              <p className="text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
                            )}
                            {step.resources?.length > 0 && (
                              <div className="space-y-1">
                                <p className="text-xs font-semibold text-gray-500 uppercase">Resources</p>
                                {step.resources.map((r, i) => (
                                  <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                                    className="block text-sm text-blue-500 hover:underline truncate">
                                    {r.title || r.url}
                                  </a>
                                ))}
                              </div>
                            )}
                            {step.status !== 'locked' && (
                              <div className="mt-2">
                                <ProgressBar percent={step.progress || 0} color={step.status === 'completed' ? 'green' : 'blue'} />
                                <p className="text-xs text-gray-500 mt-1">{step.progress || 0}% complete</p>
                              </div>
                            )}
                          </div>
                        )}

                        {step.status === 'active' && (
                          <Button size="sm" className="mt-3" onClick={() => handleNodeClick(step)}>
                            Start Learning <ArrowRight className="w-4 h-4 ml-1" />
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
