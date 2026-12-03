import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Target, Lock, CheckCircle, Circle, ArrowRight, Clock, Zap, ChevronDown, ChevronUp, ListTodo, ExternalLink, BookOpen, Code2 } from 'lucide-react';
import { Button, Card, Badge, ProgressBar, LoadingState, EmptyState, ErrorState, useToast, usePrefersReducedMotion } from '../../design';
import { api } from '../../api';

const STATUS_STYLES = {
  completed: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-200 dark:border-emerald-900', text: 'text-emerald-700 dark:text-emerald-400', icon: CheckCircle, pulse: false },
  active: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-300 dark:border-emerald-800', text: 'text-emerald-700 dark:text-emerald-400', icon: Circle, pulse: true },
  locked: { bg: 'bg-zinc-50 dark:bg-zinc-900/60', border: 'border-zinc-200 dark:border-zinc-800', text: 'text-zinc-400', icon: Lock, pulse: false }
};

const itemName = (item) => typeof item === 'string' ? item : item?.name || item?.skill || '';

const buildCurrentState = (skills, certifications) => ({
  skills: skills.map((skill) => ({ name: skill.name, level: skill.level || 0 })),
  certifications: certifications.map((cert) => ({ name: cert.name, issuer: cert.issuer || '' })),
});

const buildTargetState = (match) => {
  const matched = match?.matched || [];
  const missing = match?.missing || [];
  return {
    skills: [...matched, ...missing]
      .filter((item) => item.importance !== 'certification' && item.source !== 'certification')
      .map((item) => ({ name: itemName(item), required: item.required || null }))
      .filter((item) => item.name),
    certifications: [...matched, ...missing]
      .filter((item) => item.importance === 'certification' || item.source === 'certification')
      .map(itemName)
      .filter(Boolean),
  };
};

export function RoadmapPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [roadmap, setRoadmap] = useState(null);
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [expandedStep, setExpandedStep] = useState(null);

  const fetchRoadmap = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [roadmapData, profileData, skillsData, certificationData] = await Promise.all([
        api.getRoadmap(),
        api.getMe(),
        api.getSkills(),
        api.getCertifications(),
      ]);
      const data = roadmapData?.roadmap ?? roadmapData;
      const currentSkills = skillsData || [];
      const currentCertifications = certificationData || [];
      const role = data?.goal_role || profileData?.goal_role;
      const company = data?.goal_company || profileData?.goal_company || '';
      let matchData = null;
      if (role) {
        try {
          matchData = await api.getMatch({ role, company });
        } catch {
          matchData = null;
        }
      }
      setProfile(profileData);
      setSkills(currentSkills);
      setCertifications(currentCertifications);
      setMatch(matchData);
      setRoadmap(data ? {
        ...data,
        current_state: data.current_state || buildCurrentState(currentSkills, currentCertifications),
        target_state: data.target_state || buildTargetState(matchData),
        readiness_score: data.readiness_score ?? matchData?.percent ?? null,
      } : null);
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
      fetchRoadmap();
      toast.success('Roadmap regenerated successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to regenerate roadmap');
    } finally {
      setRegenerating(false);
    }
  };

  const handleNodeClick = (step) => {
    if (step.status === 'active') {
      navigate(`/learn?skill=${encodeURIComponent(step.skill_name)}`);
    }
  };

  const handleTaskToggle = async (step, taskIndex) => {
    const normalizeTask = (task) => {
      const base = typeof task === 'string' ? { title: task, completed: false } : { ...task };
      const type = base.type || (String(base.title || '').toLowerCase().includes('project') ? 'project' : 'learn');
      const fallbackQuery = encodeURIComponent(`learn ${(step.skill_name || step.title || 'skill').trim()} ${type === 'project' ? 'project' : 'tutorial'}`);
      return {
        ...base,
        title: base.title || 'Task',
        completed: Boolean(base.completed),
        xp: Number(base.xp || (type === 'project' ? 40 : 20)),
        estimated_minutes: Number(base.estimated_minutes || base.minutes || (type === 'project' ? 120 : 45)),
        type,
        resource_url: base.resource_url || base.url || (type === 'project'
          ? `https://github.com/search?q=${fallbackQuery}&type=repositories`
          : `https://www.youtube.com/results?search_query=${fallbackQuery}`),
        resource_title: base.resource_title || base.source || (type === 'project' ? 'GitHub Projects' : 'YouTube'),
      };
    };
    const tasks = (step.tasks?.length ? step.tasks : [
      { title: `Review ${step.skill_name || 'the core concepts'}`, completed: false },
      { title: `Complete a practical ${step.skill_name || 'role'} exercise`, completed: false },
    ]).map(normalizeTask);
    const nextTasks = tasks.map((task, index) => index === taskIndex ? { ...task, completed: !task.completed } : task);
    setRoadmap((previous) => ({
      ...previous,
      steps: previous.steps.map((item) => item.id === step.id ? { ...item, tasks: nextTasks } : item),
    }));
    try {
      await api.updateRoadmapStepTasks(step.id, nextTasks);
    } catch {
      toast.error('Could not update task');
      fetchRoadmap();
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchRoadmap} />;
  const currentState = roadmap?.current_state || buildCurrentState(skills, certifications);
  const targetState = roadmap?.target_state || buildTargetState(match);
  const currentSkillMap = new Map((currentState.skills || []).map((skill) => [itemName(skill).toLowerCase(), skill]));
  const ownedCerts = new Set((currentState.certifications || []).map((cert) => itemName(cert).toLowerCase()));
  const goalRole = roadmap?.goal_role || profile?.goal_role;
  const readiness = roadmap?.readiness_score ?? match?.percent;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              <Target className="h-7 w-7 text-zinc-800 dark:text-zinc-100" />
              Personalized learning roadmap
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              Skill-gap-driven steps, resources, time estimates, and XP to reach your target role.
            </p>
            {goalRole && (
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
                Goal:{' '}
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{goalRole}</span>
                {(roadmap?.goal_company || profile?.goal_company) && (
                  <> at <span className="font-medium text-zinc-900 dark:text-zinc-100">{roadmap?.goal_company || profile.goal_company}</span></>
                )}
              </p>
            )}
          </div>
          <Button variant="outline" onClick={handleRegenerate} disabled={regenerating}>
            <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Regenerating...' : 'Regenerate roadmap'}
          </Button>
        </div>

        {goalRole && (
          <Card className="mb-8 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Current state vs target state</h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Your profile compared with the skills and credentials needed for {goalRole}.</p>
              </div>
              <div className="min-w-36 text-right">
                <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{readiness == null ? '—' : `${Math.round(readiness)}%`}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Current readiness</p>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <section>
                <h3 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">Current state</h3>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {(currentState.skills || []).length ? currentState.skills.map((skill, index) => (
                    <Badge key={`${itemName(skill)}-${index}`} variant="success">
                      {itemName(skill)}{skill.level != null ? ` · ${skill.level}%` : ''}
                    </Badge>
                  )) : <span className="text-sm text-zinc-500">No skills added</span>}
                </div>
                <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wide text-zinc-400">Certifications</p>
                <div className="flex flex-wrap gap-2">
                  {(currentState.certifications || []).length ? currentState.certifications.map((cert, index) => (
                    <Badge key={`${itemName(cert)}-${index}`} variant="info">{itemName(cert)}</Badge>
                  )) : <span className="text-sm text-zinc-500">No certifications added</span>}
                </div>
              </section>
              <section>
                <h3 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">Target state</h3>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">Required skills</p>
                <div className="space-y-2">
                  {(targetState.skills || []).length ? targetState.skills.map((skill, index) => {
                    const name = itemName(skill);
                    const current = currentSkillMap.get(name.toLowerCase());
                    return (
                      <div key={`${name}-${index}`} className="flex items-center justify-between gap-3 text-sm">
                        <span className="truncate text-zinc-700 dark:text-zinc-300">{name}</span>
                        <Badge variant={current ? 'success' : 'orange'}>{current ? `Have${current.level != null ? ` · ${current.level}%` : ''}` : 'Gap'}</Badge>
                      </div>
                    );
                  }) : <span className="text-sm text-zinc-500">Regenerate the roadmap to calculate target requirements.</span>}
                </div>
                <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wide text-zinc-400">Target certifications</p>
                <div className="space-y-2">
                  {(targetState.certifications || []).length ? targetState.certifications.map((cert, index) => {
                    const name = itemName(cert);
                    const owned = ownedCerts.has(name.toLowerCase());
                    return (
                      <div key={`${name}-${index}`} className="flex items-center justify-between gap-3 text-sm">
                        <span className="truncate text-zinc-700 dark:text-zinc-300">{name}</span>
                        <Badge variant={owned ? 'success' : 'orange'}>{owned ? 'Have' : 'Gap'}</Badge>
                      </div>
                    );
                  }) : <span className="text-sm text-zinc-500">No target certification requirement identified.</span>}
                </div>
              </section>
            </div>
          </Card>
        )}

        {!roadmap?.steps?.length && (
          <div className="py-10 text-center">
            <EmptyState message="No roadmap yet. Generate a plan from your current skills and target." icon={Target} compact />
            <Button className="mt-4" onClick={handleRegenerate} disabled={regenerating}>
              <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
              {regenerating ? 'Generating...' : 'Generate personalized roadmap'}
            </Button>
          </div>
        )}

        {roadmap?.steps?.length > 0 && <div className="relative">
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
                            +{step.xp || (step.tasks || []).reduce((sum, t) => sum + Number((t && t.xp) || 0), 0)} XP
                          </span>
                          <span className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
                            <Clock className="h-4 w-4 text-zinc-500" />
                            ~{step.estimated_hours || step.hours || Math.max(1, Math.round(((step.tasks || []).reduce((sum, t) => sum + Number((t && t.estimated_minutes) || 0), 0) / 60) * 10) / 10)} hours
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

                        <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                            <ListTodo className="h-4 w-4" />
                            Tasks & projects
                          </h4>
                          <div className="space-y-3">
                            {(step.tasks?.length ? step.tasks : [
                              { title: `Review ${step.skill_name || 'the core concepts'}`, completed: false, xp: 20, estimated_minutes: 45, type: 'learn' },
                              { title: `Build a small ${step.skill_name || 'role'} project`, completed: false, xp: 40, estimated_minutes: 120, type: 'project' },
                            ]).map((task, taskIndex) => {
                              const taskItem = typeof task === 'string' ? { title: task, completed: false } : task;
                              const minutes = Number(taskItem.estimated_minutes || taskItem.minutes || (taskItem.type === 'project' ? 120 : 45));
                              const xp = Number(taskItem.xp || (taskItem.type === 'project' ? 40 : 20));
                              const type = taskItem.type || (String(taskItem.title).toLowerCase().includes('project') ? 'project' : 'learn');
                              const fallbackQuery = encodeURIComponent(`learn ${(step.skill_name || step.title || 'skill').trim()} ${type === 'project' ? 'project' : 'tutorial'}`);
                              const resourceUrl = taskItem.resource_url || taskItem.url || (type === 'project'
                                ? `https://github.com/search?q=${fallbackQuery}&type=repositories`
                                : `https://www.youtube.com/results?search_query=${fallbackQuery}`);
                              const resourceTitle = taskItem.resource_title || taskItem.source || (type === 'project' ? 'GitHub Projects' : 'YouTube');
                              return (
                                <label key={`${taskItem.title}-${taskIndex}`} className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(taskItem.completed)}
                                    onChange={() => handleTaskToggle(step, taskIndex)}
                                    aria-label={`${taskItem.completed ? 'Mark incomplete' : 'Complete'}: ${taskItem.title}`}
                                    className="mt-1 h-4 w-4 accent-emerald-600"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className={taskItem.completed ? 'text-zinc-400 line-through' : 'text-zinc-800 dark:text-zinc-200'}>{taskItem.title}</span>
                                      <Badge variant={type === 'project' ? 'warning' : 'default'} size="sm">{type}</Badge>
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                                      <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5" />+{xp} XP</span>
                                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />~{minutes} min</span>
                                      {resourceUrl && (
                                        <a
                                          href={resourceUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400"
                                        >
                                          <ExternalLink className="h-3.5 w-3.5" />
                                          {resourceTitle}
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>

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
        </div>}
      </div>
    </div>
  );
}
