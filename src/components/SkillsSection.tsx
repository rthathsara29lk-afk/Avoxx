import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  PROFILE_DATA,
  type SkillFilter,
  type SkillItem,
} from '../data/profileData';
import { filterSkills, getSkillCounts } from '../utils/profile';

interface SkillsSectionProps {
  onSelectSkill: (skill: SkillItem) => void;
  activeFilter?: SkillFilter;
  searchQuery?: string;
  onFilterChange?: (filter: SkillFilter) => void;
  onSearchChange?: (query: string) => void;
}

const FILTER_OPTIONS: SkillFilter[] = [
  'all',
  'security',
  'development',
  'creative',
];

export function SkillsSection({
  onSelectSkill,
  activeFilter: controlledFilter,
  searchQuery: controlledSearch,
  onFilterChange,
  onSearchChange,
}: SkillsSectionProps) {
  const [internalFilter, setInternalFilter] = useState<SkillFilter>('all');
  const [internalSearch, setInternalSearch] = useState('');

  const activeFilter = controlledFilter ?? internalFilter;
  const searchQuery = controlledSearch ?? internalSearch;

  const setActiveFilter = (next: SkillFilter) => {
    if (onFilterChange) {
      onFilterChange(next);
    } else {
      setInternalFilter(next);
    }
  };

  const setSearchQuery = (next: string) => {
    if (onSearchChange) {
      onSearchChange(next);
    } else {
      setInternalSearch(next);
    }
  };

  const counts = useMemo(() => getSkillCounts(PROFILE_DATA.skills), []);
  const filteredSkills = useMemo(
    () => filterSkills(PROFILE_DATA.skills, activeFilter, searchQuery),
    [activeFilter, searchQuery],
  );

  const hasActiveFilters = activeFilter !== 'all' || searchQuery.trim() !== '';

  function resetFilters() {
    setActiveFilter('all');
    setSearchQuery('');
  }

  return (
    <section
      id="skills"
      className="scroll-mt-16 py-20 lg:py-24 bg-[var(--surface-alt-veil)] border-t border-b border-[var(--line)] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
              Skills &amp; Interests
            </h2>
            <p className="mt-3 text-base text-[var(--ink-muted)] max-w-2xl">
              Select any discipline to view a short overview, or filter by focus
              area below.
            </p>
          </div>

          <p className="text-sm text-[var(--ink-muted)] tabular-nums whitespace-nowrap shrink-0">
            Showing {filteredSkills.length} of {PROFILE_DATA.skills.length}
          </p>
        </div>

        {/* Interactive controls: segmented category tabs + search input */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[var(--surface)] border border-[var(--line)] rounded-lg"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${CATEGORY_LABELS[option]} (${counts[option]})`}
                  onClick={() => setActiveFilter(option)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                    isActive
                      ? 'theme-cta font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <span>{CATEGORY_LABELS[option]}</span>{' '}
                  <span
                    aria-hidden="true"
                    className={`ml-1 text-xs tabular-nums ${
                      isActive ? 'opacity-80' : 'opacity-70'
                    }`}
                  >
                    {counts[option]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="skill-search" className="sr-only">
              Search skills
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[var(--ink-muted)] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              id="skill-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search skills..."
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 border border-[var(--line)] focus:border-[var(--accent)] rounded-lg outline-none transition-colors min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Grid of skills */}
        {filteredSkills.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSkills.map((skill, index) => (
              <button
                key={skill.id}
                type="button"
                onClick={() => onSelectSkill(skill)}
                className="theme-card-glow group flex flex-col justify-between text-left p-6 rounded-xl bg-[var(--surface-glass)] border border-[var(--line)] hover:bg-[var(--surface-elevated)] min-h-[164px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                    <span>
                      <span className="tabular-nums font-mono mr-2 opacity-80">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true" className="mr-2 text-[var(--line-strong)]">
                        ·
                      </span>{' '}
                      <span>{skill.categoryLabel}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                    />
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {skill.name}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">
                    {skill.shortNote}
                  </p>
                </div>

                <span className="mt-5 text-xs font-semibold text-[var(--accent)] opacity-90 group-hover:opacity-100">
                  View details
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-10 py-14 px-6 text-center rounded-xl bg-[var(--surface)] border border-[var(--line)]">
            <p className="font-display text-xl font-semibold text-[var(--ink)]">
              No matching skills found
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              Try a different keyword or reset the category filter.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="theme-cta mt-6 inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg min-h-[44px]"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
