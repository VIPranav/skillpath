import { useState, useEffect } from 'react';
import { Bot, Search, Clock, Tag, Map, GraduationCap, Gamepad2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { Button, Card, Badge, LoadingState, EmptyState, ErrorState, useToast } from '../../design';
import { api } from '../../api';

const AGENT_CONFIGS = {
  all: { label: 'All agents', icon: Bot, color: 'text-zinc-500 dark:text-zinc-400' },
  job_researcher: { label: 'Job Researcher', icon: Search, color: 'text-zinc-600 dark:text-zinc-300' },
  roadmap_planner: { label: 'Roadmap Planner', icon: Map, color: 'text-emerald-600' },
  assessment_coach: { label: 'Assessment Coach', icon: GraduationCap, color: 'text-zinc-600 dark:text-zinc-300' },
  gamification: { label: 'Gamification', icon: Gamepad2, color: 'text-amber-600' }
};

function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

function MetadataBadges({ metadata }) {
  if (!metadata || Object.keys(metadata).length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {Object.entries(metadata).map(([key, value]) => (
        <span key={key} className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          <Tag className="h-3 w-3" />
          <span className="font-medium">{key}:</span>
          <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
        </span>
      ))}
    </div>
  );
}

export function AgentLogPage() {
  const toast = useToast();
  const [activeFilter, setActiveFilter] = useState('all');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchLogs(activeFilter);
  }, [activeFilter]);

  const fetchLogs = async (agent) => {
    try {
      setLoading(true);
      setError(null);
      const params = agent !== 'all' ? { agent } : {};
      const data = await api.getAgentLog(params);
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load agent logs');
      toast.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              <Bot className="h-7 w-7 text-zinc-800 dark:text-zinc-100" />
              AI agent collaboration
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              See how specialized agents analyze skills, adapt your roadmap, and respond to goal or assessment changes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(AGENT_CONFIGS).map(([key, config]) => {
            const Icon = config.icon;
            const isActive = activeFilter === key;
            return (
              <Button
                key={key}
                variant={isActive ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(key)}
                className="flex items-center gap-2"
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : config.color}`} />
                {config.label}
              </Button>
            );
          })}
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={() => fetchLogs(activeFilter)} />}

        {!loading && !error && (
          <>
            {logs.length > 0 ? (
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" />
                <div className="space-y-4">
                  {logs.map((log) => {
                    const agentConfig = AGENT_CONFIGS[log.agent] || AGENT_CONFIGS.all;
                    const AgentIcon = agentConfig.icon;
                    const isExpanded = expandedId === log.id;

                    return (
                      <div key={log.id} className="relative flex items-start gap-4">
                        <div className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm flex-shrink-0`}>
                          <AgentIcon className={`h-5 w-5 ${agentConfig.color}`} />
                        </div>

                        <Card className={`flex-1 p-4 transition-all ${isExpanded ? 'border-zinc-300 shadow-sm dark:border-zinc-700' : ''}`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex items-center gap-2 flex-wrap">
                                <Badge variant="neutral" size="sm">
                                  {agentConfig.label}
                                </Badge>
                                <span className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                                  <Clock className="h-3 w-3" />
                                  {formatRelativeTime(log.timestamp || log.created_at)}
                                </span>
                              </div>
                              <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                                {log.action || log.type || 'Agent action'}
                              </h3>

                              {log.reasoning && (
                                <p className={`mt-1 text-sm text-zinc-600 dark:text-zinc-400 ${!isExpanded ? 'line-clamp-2' : ''}`}>
                                  {log.reasoning}
                                </p>
                              )}

                              <MetadataBadges metadata={log.metadata} />

                              {(log.details || log.result || log.input) && (
                                <button
                                  onClick={() => toggleExpand(log.id)}
                                  className="mt-2 flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                >
                                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                  {isExpanded ? 'Show less' : 'Show details'}
                                </button>
                              )}

                              {isExpanded && (
                                <div className="mt-3 space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                                  {log.input && (
                                    <div className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50">
                                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Input</p>
                                      <pre className="whitespace-pre-wrap break-all text-xs text-zinc-700 dark:text-zinc-300">
                                        {typeof log.input === 'string' ? log.input : JSON.stringify(log.input, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {log.result && (
                                    <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/30">
                                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Result</p>
                                      <pre className="whitespace-pre-wrap break-all text-xs text-emerald-900 dark:text-emerald-100">
                                        {typeof log.result === 'string' ? log.result : JSON.stringify(log.result, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {log.details && (
                                    <div className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50">
                                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Details</p>
                                      <pre className="whitespace-pre-wrap break-all text-xs text-zinc-700 dark:text-zinc-300">
                                        {typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {log.external_link && (
                              <a href={log.external_link} target="_blank" rel="noopener noreferrer"
                                className="flex-shrink-0 rounded-xl p-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                <ExternalLink className="h-4 w-4 text-zinc-400" />
                              </a>
                            )}
                          </div>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <EmptyState
                message={activeFilter === 'all' ? 'No agent activity yet. Start learning to see your agents in action!' : `No activity from ${AGENT_CONFIGS[activeFilter].label} yet.`}
                icon={Bot}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
