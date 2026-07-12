import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { $filters, setFilter } from '../store/tasksStore';

export default function TopNav() {
  const filters = useStore($filters);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleTabClick = (status: 'all' | 'starred' | 'completed') => {
    setFilter('status', status);
    setIsMobileMenuOpen(false);
  };

  const currentStatus = filters.status;

  return (
    <header className="sticky top-0 z-50 bg-canvas h-20 border-b border-hairline px-6 md:px-12 flex items-center justify-between">
      {/* Brand Logo */}
      <button
        onClick={() => handleTabClick('all')}
        className="flex items-center gap-2 text-primary focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm transition-transform duration-200 hover:scale-105"
        aria-label="Tasknest Homepage"
      >
        <svg width="34" height="32" viewBox="0 0 34 32" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
          <path d="M17 3C13.5 -1.5 6.5 -0.5 3.5 3.5C0.5 7.5 0.5 13.5 3.5 17.5C6.5 21.5 13 27.5 17 31C21 27.5 27.5 21.5 30.5 17.5C33.5 13.5 33.5 7.5 30.5 3.5C27.5 -0.5 20.5 -1.5 17 3Z" fill="currentColor" />
          <path d="M12 15L15.5 18.5L22 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        <span className="font-bold text-[22px] tracking-tight hidden sm:block text-primary">tasknest</span>
      </button>

      {/* Desktop Product Tabs (Hidden on mobile <744px) */}
      <nav className="hidden md:flex items-center h-full gap-6 md:gap-8" role="tablist" aria-label="Task lists">
        <button
          role="tab"
          aria-selected={currentStatus === 'all'}
          aria-controls="tasks-grid"
          id="desktop-tab-all"
          onClick={() => handleTabClick('all')}
          className={`nav-tab relative flex flex-col justify-center items-center h-full font-semibold text-sm md:text-base border-b-2 pt-1 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm ${
            currentStatus === 'all'
              ? 'text-ink border-ink'
              : 'text-muted border-transparent hover:text-ink hover:border-hairline'
          }`}
        >
          All Tasks
        </button>

        <button
          role="tab"
          aria-selected={currentStatus === 'starred'}
          aria-controls="tasks-grid"
          id="desktop-tab-starred"
          onClick={() => handleTabClick('starred')}
          className={`nav-tab relative flex flex-col justify-center items-center h-full font-semibold text-sm md:text-base border-b-2 pt-1 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm ${
            currentStatus === 'starred'
              ? 'text-ink border-ink'
              : 'text-muted border-transparent hover:text-ink hover:border-hairline'
          }`}
        >
          <span className="flex items-center gap-1.5">
            Starred
            <svg width="12" height="12" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
              <path d="M16 2l4.9 10h11.1L23.7 19.3l3.2 10.7-10.9-6.6-10.9 6.6 3.2-10.7L3.7 12H14.9L16 2z" />
            </svg>
          </span>
        </button>

        <button
          role="tab"
          aria-selected={currentStatus === 'completed'}
          aria-controls="tasks-grid"
          id="desktop-tab-completed"
          onClick={() => handleTabClick('completed')}
          className={`nav-tab relative flex flex-col justify-center items-center h-full font-semibold text-sm md:text-base border-b-2 pt-1 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm ${
            currentStatus === 'completed'
              ? 'text-ink border-ink'
              : 'text-muted border-transparent hover:text-ink hover:border-hairline'
          }`}
        >
          Completed
        </button>
      </nav>

      {/* User Utilities & Hamburger Button */}
      <div className="flex items-center gap-4">
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center text-sm font-semibold text-ink px-4 py-2.5 rounded-full hover:bg-surface-soft transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
        >
          Tasknest your work
        </a>

        {/* User menu / Mobile Toggle button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center gap-3 border border-hairline rounded-full p-1.5 pl-3 hover:shadow-airbnb transition-shadow cursor-pointer bg-canvas focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
        >
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            {isMobileMenuOpen ? (
              <path d="M6 6l20 20M26 6L6 26" />
            ) : (
              <path d="M4 8h24M4 16h24M4 24h24" />
            )}
          </svg>
          <div className="w-8 h-8 rounded-full bg-surface-strong text-muted flex items-center justify-center font-bold text-sm border border-hairline overflow-hidden">
            <svg viewBox="0 0 32 32" fill="currentColor" className="w-full h-full text-muted pt-1" aria-hidden="true">
              <path d="M16 8a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm-9 15c0-4 4-5 9-5s9 1 9 5v1H7v-1z" />
            </svg>
          </div>
        </button>
      </div>

      {/* Mobile Drawer Overlay / Bottom Sheet */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-20 z-40 bg-canvas/95 backdrop-blur-md flex flex-col p-6 gap-6 animate-scale-up">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-muted uppercase tracking-wider select-none">Task Lists</span>
            <div className="flex flex-col border border-hairline rounded-sm overflow-hidden" role="tablist">
              <button
                role="tab"
                aria-selected={currentStatus === 'all'}
                onClick={() => handleTabClick('all')}
                className={`py-3 px-4 text-left font-semibold text-base border-b border-hairline transition-colors focus-visible:bg-surface-soft focus-visible:outline-none ${
                  currentStatus === 'all' ? 'bg-surface-soft text-ink' : 'text-muted'
                }`}
              >
                All Tasks
              </button>
              <button
                role="tab"
                aria-selected={currentStatus === 'starred'}
                onClick={() => handleTabClick('starred')}
                className={`py-3 px-4 text-left font-semibold text-base border-b border-hairline flex items-center justify-between transition-colors focus-visible:bg-surface-soft focus-visible:outline-none ${
                  currentStatus === 'starred' ? 'bg-surface-soft text-ink' : 'text-muted'
                }`}
              >
                <span>Starred Tasks</span>
                <svg width="14" height="14" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <path d="M16 2l4.9 10h11.1L23.7 19.3l3.2 10.7-10.9-6.6-10.9 6.6 3.2-10.7L3.7 12H14.9L16 2z" />
                </svg>
              </button>
              <button
                role="tab"
                aria-selected={currentStatus === 'completed'}
                onClick={() => handleTabClick('completed')}
                className={`py-3 px-4 text-left font-semibold text-base transition-colors focus-visible:bg-surface-soft focus-visible:outline-none ${
                  currentStatus === 'completed' ? 'bg-surface-soft text-ink' : 'text-muted'
                }`}
              >
                Completed Tasks
              </button>
            </div>
          </div>

          <div className="mt-auto border-t border-hairline-soft pt-6 flex flex-col gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center bg-ink text-on-dark font-bold py-3.5 px-4 rounded-sm transition-all focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
            >
              Tasknest your work
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
