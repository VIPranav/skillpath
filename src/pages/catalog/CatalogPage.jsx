import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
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
  Advanced: 'purple',
  Expert: 'red',
};

function CatalogCard({ item, isSelected, onSelect, onClick }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      layout
      initial={reducedMotion ? {} : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? {} : { opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        variant={isSelected ? 'elevated' : 'default'}
        interactive
        className={`relative overflow-hidden transition-all ${
          isSelected
            ? 'ring-4 ring-brand-navy/40 border-brand-navy'
            : ''
        }`}
        onClick={() => {
          sound.click();
          onClick?.(item);
        }}
      >
        {isSelected && (
          <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand-navy">
            <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        <div className="mb-3 flex items-start justify-between">
          <span className="text-3xl">{item.emoji || (item.type === 'career' ? '💼' : '🔧')}</span>
          <Badge variant={DIFFICULTY_VARIANT[item.difficulty] || 'neutral'}>
            {item.difficulty || 'Intermediate'}
          </Badge>
        </div>

        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white line-clamp-1">
          {item.title}
        </h3>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400 line-clamp-2">
          {item.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(item.skills || []).slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300"
            >
              {skill}
            </span>
          ))}
          {(item.skills || []).length > 3 && (
            <span className="rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              +{(item.skills || []).length - 3} more
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-surface-border dark:border-surface-dark-border pt-3">
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {item.estimated_hours && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {item.estimated_hours}h
              </span>
            )}
            {item.xp_reward && (
              <span className="flex items-center gap-1 text-brand-amber font-extrabold">
                <Zap className="h-3.5 w-3.5 fill-current" />
                {item.xp_reward} XP
              </span>
            )}
          </div>
          <Badge variant={item.type === 'career' ? 'blue' : 'purple'} className="text-[10px]">
            {item.type === 'career' ? 'Career Path' : 'Skill'}
          </Badge>
        </div>

        {isSelected && (
          <div className="mt-3">
            <Button
              size="sm"
              fullWidth
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(item);
              }}
            >
              <Star className="h-3.5 w-3.5" />
              Set as Goal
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
      setItems(result.items || []);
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
      await api.setGoal({ target_role: item.title });
      sound.success();
      toast.xp(`"${item.title}" set as your career goal! +50 XP`);
      setSelectedId(item.id);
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
    <div className="min-h-screen bg-surface-muted dark:bg-surface-dark px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Career Catalog
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            Explore career paths and skills to level up your professional journey.
          </p>
        </header>

        <div className="mb-5 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search careers, skills, technologies..."
              className="w-full rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card py-3.5 pl-12 pr-10 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-brand-teal focus:outline-none focus:ring-4 focus:ring-brand-teal/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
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
                  className={`rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-colors ${
                    activeType === filter.id
                      ? 'border-brand-teal bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300'
                      : 'border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-600 dark:text-slate-300 hover:border-brand-teal/50'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-xs font-extrabold text-brand-teal hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Filter className="mr-1 h-4 w-4 self-center text-slate-400" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => { sound.click(); setActiveCategory(cat); }}
                className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold uppercase tracking-wide transition-colors ${
                  activeCategory === cat
                    ? 'border-brand-navy-light bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300'
                    : 'border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-500 dark:text-slate-400 hover:border-brand-navy-light/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <Card variant="danger" className="mb-4">
            <p className="text-sm font-bold">Error loading catalog: {error}</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={fetchCatalog}>
              Try Again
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
                Clear Filters
              </Button>
            )}
          </EmptyState>
        ) : (
          <>
            <p className="mb-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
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
            className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card p-4 shadow-chunky-gray dark:shadow-chunky-dark"
          >
            <div className="mx-auto flex max-w-5xl items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Selected a career path!
                </p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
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
                  Set as Goal
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
