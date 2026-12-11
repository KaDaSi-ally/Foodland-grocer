import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId } from '../types/grocery';

export type ActiveTab = 'popular' | 'all' | CategoryId;

interface SearchAndTabsProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  counts: {
    popular: number;
    all: number;
    byCategory: Record<CategoryId, number>;
  };
  matchingSearchCount: number;
}

export function SearchAndTabs({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  counts,
  matchingSearchCount,
}: SearchAndTabsProps) {
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="sticky top-0 z-30 border-b border-[#E4E1DA] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search atta, dal, chini, sarson tel, Maggi..."
            aria-label="Search grocery items by name, brand, category, or Hindi name"
            className="h-11 w-full rounded-[6px] border border-[#E4E1DA] bg-white pl-9 pr-10 text-sm text-[#18181B] placeholder:text-[#52525B]/80 transition-colors duration-150 focus:border-[#1B4332] focus:outline-none"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[6px] text-[#52525B] transition-colors duration-150 hover:bg-[#FAF9F6] hover:text-[#18181B]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isSearching ? (
          <div className="flex items-center justify-between gap-2 py-2.5 text-xs text-[#52525B]">
            <p>
              Showing{' '}
              <span className="tabular-nums font-semibold text-[#18181B]">
                {matchingSearchCount}
              </span>{' '}
              {matchingSearchCount === 1 ? 'result' : 'results'} across all{' '}
              <span className="tabular-nums">{counts.all}</span> items
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="font-semibold text-[#1B4332] underline-offset-2 hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <nav
            aria-label="Grocery categories"
            className="-mx-4 mt-2 flex items-center gap-1 overflow-x-auto px-4 no-scrollbar sm:-mx-6 sm:px-6"
          >
            <TabButton
              active={activeTab === 'popular'}
              label="Popular Staples"
              count={counts.popular}
              onClick={() => onTabChange('popular')}
            />
            <TabButton
              active={activeTab === 'all'}
              label="All Items"
              count={counts.all}
              onClick={() => onTabChange('all')}
            />
            {CATEGORIES.map((category) => (
              <TabButton
                key={category.id}
                active={activeTab === category.id}
                label={category.shortLabel}
                count={counts.byCategory[category.id] ?? 0}
                onClick={() => onTabChange(category.id)}
              />
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}

function TabButton({ active, label, count, onClick }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-2.5 py-2 text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332] ${
        active
          ? 'border-[#1B4332] font-semibold text-[#1B4332]'
          : 'border-transparent font-medium text-[#52525B] hover:text-[#18181B]'
      }`}
    >
      <span>{label}</span>
      <span
        className={`tabular-nums text-[11px] ${
          active ? 'text-[#1B4332]' : 'text-[#52525B]/80'
        }`}
      >
        {count}
      </span>
    </button>
  );
}
