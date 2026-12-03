import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Filter,
  Search,
  Star,
  X,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  sound,
  usePrefersReducedMotion,
  useToast,
} from '../../design';
import { api } from '../../api';

const CATEGORIES = ['All', 'Engineering', 'Data & AI', 'Infrastructure', 'Design', 'Product', 'Management'];
const TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'career', label: 'Career Paths' },
  { id: 'skill', label: 'Skills' },
];

const DIFFICULTY_VARIANT = {
  Beginner: 'green',
  Intermediate: 'orange',
  Advanced: 'neutral',
  Expert: 'red',
};

function CatalogCard({ item, isSelected, onSelect, onClick, loading }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      layout
      initial={reducedMotion ? {} : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? {} : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        variant={isSelected ? 'elevated' : 'default'}
        interactive
        className={`relative overflow-hidden transition-all ${
          isSelected
            ? 'border-zinc-200 ring-4 ring-zinc-200 dark:border-zinc-700 dark:ring-zinc-700'
            : ''
        }`}
        onClick={() => {
          sound.click();
          onClick?.(item);
        }}
      >
        {isSelected && (
          <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 dark:bg-zinc-100">
            <svg className="h-3.5 w-3.5 text-white dark:text-zinc-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        <div className="mb-3 flex items-start justify-between">
          <span className="text-2xl">{item.emoji || (item.type === 'career' ? '💼' : '🔧')}</span>
          <Badge variant={DIFFICULTY_VARIANT[item.difficulty] || 'neutral'}>
            {item.difficulty || 'Intermediate'}
          </Badge>
        </div>

        <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 line-clamp-1">
          {item.title}
        </h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2">
          {item.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(item.skills || []).slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {skill}
            </span>
          ))}
          {(item.skills || []).length > 3 && (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              +{(item.skills || []).length - 3} more
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            {item.estimated_hours && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {item.estimated_hours}h
              </span>
            )}
            {item.xp_reward && (
              <span className="flex items-center gap-1 font-medium text-amber-600">
                <Zap className="h-3.5 w-3.5 fill-current" />
                {item.xp_reward} XP
              </span>
            )}
          </div>
          <Badge variant={item.type === 'career' ? 'green' : 'neutral'} className="text-[10px]">
            {item.type === 'career' ? 'Career Path' : 'Skill'}
          </Badge>
        </div>

        {isSelected && (
          <div className="mt-3">
            <Button
              size="sm"
              fullWidth
              loading={loading}
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(item);
              }}
            >
              <Star className="h-3.5 w-3.5" />
              Set as goal
            </Button>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

export function CatalogPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeType, setActiveType] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [settingGoal, setSettingGoal] = useState(false);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (activeCategory !== 'All') params.category = activeCategory;
      if (activeType !== 'all') params.type = activeType;

      const result = await api.getCatalog(params);
      setItems(Array.isArray(result) ? result : result?.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load catalog.');
      sound.error();
    } finally {
      setLoading(false);
    }
  }, [searchQuery, activeCategory, activeType]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog();
    }, searchQuery ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchCatalog]);

  const handleSetAsGoal = async (item) => {
    setSettingGoal(true);
    try {
      await api.setGoal({ target_role: item.target_role || item.title });
      let roadmapReady = true;
      try {
        await api.regenerateRoadmap();
      } catch {
        roadmapReady = false;
      }
      sound.success();
      toast.success(`"${item.title}" set as your career goal. ${roadmapReady ? 'Your roadmap is updated.' : 'Your goal is saved; regenerate your roadmap when ready.'}`);
      setSelectedId(null);
    } catch (err) {
      sound.error();
      toast.error(err?.message || 'Failed to set goal.');
    } finally {
      setSettingGoal(false);
    }
  };

  const handleCardClick = (item) => {
    setSelectedId(selectedId === item.id ? null : item.id);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setActiveType('all');
    setSelectedId(null);
  };

  const hasActiveFilters = searchQuery || activeCategory !== 'All' || activeType !== 'all';

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            Career catalog
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Explore career paths and skills to level up your professional journey.
          </p>
        </header>

        <div className="mb-5 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search careers, skills, technologies..."
              className="field pl-12"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {TYPE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => { sound.click(); setActiveType(filter.id); }}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeType === filter.id
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Filter className="mr-1 h-4 w-4 self-center text-zinc-400" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => { sound.click(); setActiveCategory(cat); }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  activeCategory === cat
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <Card variant="danger" className="mb-4">
            <p className="text-sm font-medium">Error loading catalog: {error}</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={fetchCatalog}>
              Try again
            </Button>
          </Card>
        )}

        {loading ? (
          <LoadingState message="Discovering career paths..." />
        ) : items.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="No results found"
            description={
              hasActiveFilters
                ? "Try adjusting your search or filters to find what you're looking for."
                : 'No career paths available yet. Check back soon!'
            }
          >
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </EmptyState>
        ) : (
          <>
            <p className="mb-4 text-xs font-medium text-zinc-400">
              Showing {items.length} {items.length === 1 ? 'result' : 'results'}
            </p>
            <motion.div
              layout
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <CatalogCard
                    key={item.id}
                    item={item}
                    isSelected={selectedId === item.id}
                    loading={settingGoal}
                    onSelect={handleSetAsGoal}
                    onClick={handleCardClick}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}

        {!loading && items.length > 0 && selectedId && (
          <motion.div
            initial={reducedMotion ? {} : { y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="mx-auto flex max-w-5xl items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Selected a career path!
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Set it as your goal to start learning.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedId(null)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  loading={settingGoal}
                  onClick={() => {
                    const selectedItem = items.find((i) => i.id === selectedId);
                    if (selectedItem) handleSetAsGoal(selectedItem);
                  }}
                >
                  <Star className="h-4 w-4" />
                  Set as goal
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
