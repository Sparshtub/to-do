import { useState, useEffect, type FormEvent } from 'react';
import { useStore } from '@nanostores/react';
import { $filters, setFilter } from '../store/tasksStore';

export default function SearchBar() {
  const filters = useStore($filters);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Temporary local state for mobile overlay to apply filters only on submission
  const [localQuery, setLocalQuery] = useState(filters.searchQuery);
  const [localStatus, setLocalStatus] = useState(filters.status);
  const [localPriority, setLocalPriority] = useState(filters.priority);

  // Sync local search filters state with global store filters
  useEffect(() => {
    setLocalQuery(filters.searchQuery);
    setLocalStatus(filters.status);
    setLocalPriority(filters.priority);
  }, [filters]);

  const handleSearchSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();
    setFilter('searchQuery', localQuery);
    setFilter('status', localStatus);
    setFilter('priority', localPriority);
    setIsMobileSearchOpen(false);
  };

  const handleOpenMobileSearch = () => {
    setLocalQuery(filters.searchQuery);
    setLocalStatus(filters.status);
    setLocalPriority(filters.priority);
    setIsMobileSearchOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFilter('searchQuery', val);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as any;
    setFilter('status', val);
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setFilter('priority', val);
  };

  return (
    <div className="w-full px-6 md:px-12 py-6 flex justify-center">
      {/* Mobile Collapsed Search Bar Pill (<744px) */}
      <button
        onClick={handleOpenMobileSearch}
        className="md:hidden w-full max-w-md h-12 bg-canvas border border-hairline rounded-full flex items-center justify-between px-4 shadow-sm hover:shadow-airbnb transition-all duration-200 cursor-pointer text-left focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
        aria-label="Open search filters"
      >
        <span className="flex items-center gap-3">
          <svg width="14" height="14" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="4" className="text-primary" aria-hidden="true">
            <circle cx="14" cy="14" r="9" />
            <line x1="21" y1="21" x2="29" y2="29" strokeLinecap="round" />
          </svg>
          <span className="text-sm font-semibold text-ink">
            {filters.searchQuery ? `"${filters.searchQuery}"` : 'Where to? Start searching...'}
          </span>
        </span>
        <span className="text-xs text-muted bg-surface-soft border border-hairline-soft px-2 py-0.5 rounded-full font-semibold">
          Filters
        </span>
      </button>

      {/* Desktop 3-Segment Search Pill (>=744px) */}
      <div className="hidden md:flex w-full max-w-3xl h-16 bg-canvas border border-hairline rounded-full items-center shadow-sm hover:shadow-airbnb transition-all duration-200 pl-6 pr-2 py-2 gap-2 relative z-20">
        
        {/* Segment 1: Title Keyword Search */}
        <div className="flex-1 min-w-[120px] h-full flex flex-col justify-center text-left relative group">
          <label htmlFor="desktop-search-input" className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
            Search Tasks
          </label>
          <input
            type="text"
            id="desktop-search-input"
            value={filters.searchQuery}
            onChange={handleInputChange}
            placeholder="Search by title…"
            className="w-full bg-transparent border-none outline-none text-sm text-ink placeholder-muted font-medium pr-2 focus:ring-0 focus:outline-none p-0 mt-0.5"
          />
          {/* Divider line */}
          <div className="absolute right-0 top-1/4 bottom-1/4 w-[1px] bg-hairline"></div>
        </div>

        {/* Segment 2: Status Selection */}
        <div className="w-[140px] h-full flex flex-col justify-center text-left pl-3 relative group">
          <label htmlFor="desktop-search-status" className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
            Status
          </label>
          <select
            id="desktop-search-status"
            value={filters.status}
            onChange={handleStatusChange}
            className="w-full bg-transparent border-none outline-none text-sm text-ink font-medium pr-4 cursor-pointer focus:ring-0 focus:outline-none p-0 mt-0.5 appearance-none"
          >
            <option value="all">Any Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="starred">Starred Only</option>
          </select>
          {/* Divider line */}
          <div className="absolute right-0 top-1/4 bottom-1/4 w-[1px] bg-hairline"></div>
        </div>

        {/* Segment 3: Priority Selection */}
        <div className="w-[140px] h-full flex flex-col justify-center text-left pl-3 relative group">
          <label htmlFor="desktop-search-priority" className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
            Priority
          </label>
          <select
            id="desktop-search-priority"
            value={filters.priority}
            onChange={handlePriorityChange}
            className="w-full bg-transparent border-none outline-none text-sm text-ink font-medium pr-4 cursor-pointer focus:ring-0 focus:outline-none p-0 mt-0.5 appearance-none"
          >
            <option value="all">Any Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Search Orb Button */}
        <button
          onClick={() => handleSearchSubmit()}
          className="w-12 h-12 rounded-full bg-primary hover:bg-primary-active text-on-primary flex items-center justify-center transition-colors shadow-sm shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
          aria-label="Apply search filters"
        >
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="4" className="w-4.5 h-4.5" aria-hidden="true">
            <circle cx="14" cy="14" r="9" />
            <line x1="21" y1="21" x2="29" y2="29" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Mobile Search Overlay Modal (<744px) */}
      {isMobileSearchOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-canvas flex flex-col p-6 animate-scale-up">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-ink">Search Tasks</h2>
            <button
              onClick={() => setIsMobileSearchOpen(false)}
              className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center hover:bg-surface-soft cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
              aria-label="Close search overlay"
            >
              <svg width="14" height="14" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M6 6l20 20M26 6L6 26" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-6 flex-1">
            {/* Input: Keyword */}
            <div className="flex flex-col border border-hairline rounded-sm px-3 py-2 bg-canvas focus-within:border-2 focus-within:border-ink focus-within:py-[7px] focus-within:px-[11px] transition-all">
              <label htmlFor="mobile-search-input" className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
                Keyword Search
              </label>
              <input
                type="text"
                id="mobile-search-input"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="What are you looking for?…"
                className="bg-transparent border-none outline-none text-sm text-ink placeholder-muted font-medium w-full mt-0.5 focus:ring-0 p-0"
              />
            </div>

            {/* Select: Status */}
            <div className="flex flex-col border border-hairline rounded-sm px-3 py-2 bg-canvas focus-within:border-2 focus-within:border-ink focus-within:py-[7px] focus-within:px-[11px] transition-all">
              <label htmlFor="mobile-search-status" className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
                Task Status
              </label>
              <select
                id="mobile-search-status"
                value={localStatus}
                onChange={(e) => setLocalStatus(e.target.value as any)}
                className="bg-transparent border-none outline-none text-sm text-ink font-medium w-full mt-0.5 cursor-pointer focus:ring-0 p-0 appearance-none"
              >
                <option value="all">Any Status</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="starred">Starred Only</option>
              </select>
            </div>

            {/* Select: Priority */}
            <div className="flex flex-col border border-hairline rounded-sm px-3 py-2 bg-canvas focus-within:border-2 focus-within:border-ink focus-within:py-[7px] focus-within:px-[11px] transition-all">
              <label htmlFor="mobile-search-priority" className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
                Priority Level
              </label>
              <select
                id="mobile-search-priority"
                value={localPriority}
                onChange={(e) => setLocalPriority(e.target.value)}
                className="bg-transparent border-none outline-none text-sm text-ink font-medium w-full mt-0.5 cursor-pointer focus:ring-0 p-0 appearance-none"
              >
                <option value="all">Any Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="mt-auto w-full bg-primary hover:bg-primary-active text-on-primary font-bold py-3.5 px-4 rounded-sm transition-all focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <svg width="16" height="16" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="4" className="w-4.5 h-4.5" aria-hidden="true">
                <circle cx="14" cy="14" r="9" />
                <line x1="21" y1="21" x2="29" y2="29" strokeLinecap="round" />
              </svg>
              <span>Search Tasks</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
