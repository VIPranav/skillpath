import { useState, useEffect } from 'react';
import { Bot, Search, Filter, Clock, Tag, FileText, Map, GraduationCap, Gamepad2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { Button, Card, Badge, LoadingState, EmptyState, ErrorState, useToast } from '../../design';
import { api } from '../../api';

const AGENT_CONFIGS = {
  all: { label: 'All Agents', icon: Bot, color: 'text-gray-600 dark:text-gray-400' },
  job_researcher: { label: 'Job Researcher', icon: Search, color: 'text-blue-500' },
  roadmap_planner: { label: 'Roadmap Planner', icon: Map, color: 'text-green-500' },
  assessment_coach: { label: 'Assessment Coach', icon: GraduationCap, color: 'text-purple-500' },
  gamification: { label: 'Gamification', icon: Gamepad2, color: 'text-orange-500' }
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
    <div className="flex flex-wrap gap-1.5 mt-2">
      {Object.entries(metadata).map(([key, value]) => (
        <span key={key} className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
          <Tag className="w-3 h-3" />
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
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Bot className="w-8 h-8 text-indigo-500" />
              Agent Activity Log
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              See what your AI agents have been working on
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
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : config.color}`} />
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
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
                <div className="space-y-4">
                  {logs.map((log) => {
                    const agentConfig = AGENT_CONFIGS[log.agent] || AGENT_CONFIGS.all;
                    const AgentIcon = agentConfig.icon;
                    const isExpanded = expandedId === log.id;

                    return (
                      <div key={log.id} className="relative flex items-start gap-4">
                        <div className={`relative z-10 w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-center flex-shrink-0`}>
                          <AgentIcon className={`w-5 h-5 ${agentConfig.color}`} />
                        </div>

                        <Card className={`flex-1 p-4 transition-all ${isExpanded ? 'ring-2 ring-indigo-200 dark:ring-indigo-800' : ''}`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <Badge variant="default" size="sm">
                                  {agentConfig.label}
                                </Badge>
                                <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                  <Clock className="w-3 h-3" />
                                  {formatRelativeTime(log.timestamp || log.created_at)}
                                </span>
                              </div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {log.action || log.type || 'Agent Action'}
                              </h3>
                              
                              {log.reasoning && (
                                <p className={`text-sm text-gray-600 dark:text-gray-400 mt-1 ${!isExpanded ? 'line-clamp-2' : ''}`}>
                                  {log.reasoning}
                                </p>
                              )}

                              <MetadataBadges metadata={log.metadata} />

                              {(log.details || log.result || log.input) && (
                                <button
                                  onClick={() => toggleExpand(log.id)}
                                  className="flex items-center gap-1 text-sm text-indigo-500 hover:text-indigo-600 mt-2"
                                >
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                  {isExpanded ? 'Show less' : 'Show details'}
                                </button>
                              )}

                              {isExpanded && (
                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                                  {log.input && (
                                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Input</p>
                                      <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-all">
                                        {typeof log.input === 'string' ? log.input : JSON.stringify(log.input, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {log.result && (
                                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3">
                                      <p className="text-xs font-semibold text-green-600 uppercase mb-1">Result</p>
                                      <pre className="text-xs text-green-800 dark:text-green-300 whitespace-pre-wrap break-all">
                                        {typeof log.result === 'string' ? log.result : JSON.stringify(log.result, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {log.details && (
                                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Details</p>
                                      <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-all">
                                        {typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {log.external_link && (
                              <a href={log.external_link} target="_blank" rel="noopener noreferrer"
                                className="flex-shrink-0 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                <ExternalLink className="w-4 h-4 text-gray-400" />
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
