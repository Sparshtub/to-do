import { useState, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { 
  $filters, 
  setFilter, 
  resetFilters, 
  addToast, 
  setPaletteOpen 
} from '../store/tasksStore';

export default function TopNav() {
  const filters = useStore($filters);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);

  // Sync theme when custom event fires (e.g. from Command Palette)
  useEffect(() => {
    const handleThemeChange = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    };
    window.addEventListener('theme-changed', handleThemeChange);
    return () => window.removeEventListener('theme-changed', handleThemeChange);
  }, []);

  // Detect theme on client-side mount
  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    window.dispatchEvent(new Event('theme-changed'));
  };

  // Keyboard shortcuts listener
  useEffect(() => {
    const isOverlayActive = () => {
      const isPalette = document.querySelector('[role="dialog"]') || document.querySelector('.bg-black\\/45');
      if (isPalette) return true;
      if (isMobileMenuOpen) return true;
      if (isShortcutsModalOpen) return true;
      const bottomSheet = document.getElementById('mobile-bottom-sheet');
      const searchOverlay = document.getElementById('mobile-search-overlay');
      if (bottomSheet && !bottomSheet.classList.contains('translate-y-full')) return true;
      if (searchOverlay && !searchOverlay.classList.contains('hidden')) return true;
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl) {
        const tag = activeEl.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || activeEl.hasAttribute('contenteditable')) {
          if (e.key === 'Escape') {
            (activeEl as HTMLElement).blur();
          }
          return;
        }
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        const input = document.getElementById('d-editor-title') || document.getElementById('m-editor-title');
        if (input) {
          input.focus();
        }
      } else if (e.key === '/') {
        e.preventDefault();
        const input = document.getElementById('desktop-search-input');
        if (input) {
          input.focus();
        } else {
          const btn = document.querySelector('button[aria-label="Open search filters"]') as HTMLButtonElement;
          btn?.click();
        }
      } else if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsModalOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        if (isShortcutsModalOpen) {
          setIsShortcutsModalOpen(false);
          return;
        }
        if (isOverlayActive()) {
          return;
        }
        e.preventDefault();
        resetFilters();
        addToast('Cleared all active filters', 'info');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen, isShortcutsModalOpen]);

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

        {/* Command Palette Button */}
        <button
          onClick={() => {
            console.log('Header Search Button Clicked!');
            setPaletteOpen(true);
          }}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-hairline hover:bg-surface-soft hover:shadow-airbnb transition-all duration-200 cursor-pointer text-ink font-sans text-xs focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none select-none font-semibold"
          aria-label="Open Command Palette"
        >
          <svg width="14" height="14" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true" className="shrink-0 text-muted">
            <circle cx="14" cy="14" r="9" />
            <line x1="21" y1="21" x2="29" y2="29" strokeLinecap="round" />
          </svg>
          <span>Search</span>
          <kbd className="bg-surface-strong px-1.5 py-0.5 rounded-xs border border-hairline text-[9px] font-bold text-muted ml-0.5 select-none">⌘K</kbd>
        </button>

        {/* Dark Mode Toggle Button */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center w-10 h-10 rounded-full border border-hairline hover:bg-surface-soft hover:shadow-airbnb transition-all duration-200 cursor-pointer text-ink focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-scale-up">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-scale-up">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>

        {/* User menu / Mobile Toggle button */}
        <div className="relative">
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

          {/* Desktop User Menu Dropdown */}
          {isMobileMenuOpen && (
            <div 
              className="hidden md:block absolute right-0 top-11 mt-2 w-56 bg-canvas border border-hairline rounded-md shadow-airbnb py-2 z-50 animate-scale-up"
              role="menu"
            >
              <button
                onClick={() => {
                  setPaletteOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft flex items-center justify-between cursor-pointer focus-visible:bg-surface-soft focus-visible:outline-none"
                role="menuitem"
              >
                <span>Command Search</span>
                <kbd className="bg-surface-strong px-1.5 py-0.5 rounded-xs border border-hairline text-[9px] font-bold text-muted select-none">⌘K</kbd>
              </button>
              <button
                onClick={() => {
                  toggleTheme();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft flex items-center justify-between cursor-pointer focus-visible:bg-surface-soft focus-visible:outline-none"
                role="menuitem"
              >
                <span>Toggle Dark Mode</span>
                <span className="text-[10px] text-muted-soft">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                onClick={() => {
                  setIsShortcutsModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft flex items-center justify-between cursor-pointer focus-visible:bg-surface-soft focus-visible:outline-none"
                role="menuitem"
              >
                <span>Keyboard Shortcuts</span>
                <kbd className="bg-surface-strong px-1.5 py-0.5 rounded-xs border border-hairline text-[9px] font-bold text-muted select-none">?</kbd>
              </button>
              <button
                onClick={() => {
                  resetFilters();
                  setIsMobileMenuOpen(false);
                  addToast('Cleared all active filters', 'info');
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft cursor-pointer focus-visible:bg-surface-soft focus-visible:outline-none"
                role="menuitem"
              >
                Clear All Filters
              </button>
              <div className="border-t border-hairline my-1" aria-hidden="true"></div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  const btn = document.querySelector('button[title="Export tasks as a JSON file"]') as HTMLButtonElement;
                  btn?.click();
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft cursor-pointer focus-visible:bg-surface-soft focus-visible:outline-none"
                role="menuitem"
              >
                Export JSON Data
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  const btn = document.querySelector('button[title="Import tasks from a JSON file"]') as HTMLButtonElement;
                  btn?.click();
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft cursor-pointer focus-visible:bg-surface-soft focus-visible:outline-none"
                role="menuitem"
              >
                Import JSON Data
              </button>
            </div>
          )}
        </div>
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
            {/* Command Palette Row in Mobile Drawer */}
            <div className="flex items-center justify-between py-2 border-b border-hairline-soft">
              <span className="text-sm font-semibold text-ink">Command Search</span>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setPaletteOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-hairline hover:bg-surface-soft cursor-pointer text-ink font-semibold text-xs focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
                aria-label="Open Command Search"
              >
                <svg width="12" height="12" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true" className="shrink-0 text-muted">
                  <circle cx="14" cy="14" r="9" />
                  <line x1="21" y1="21" x2="29" y2="29" strokeLinecap="round" />
                </svg>
                <span>Search</span>
              </button>
            </div>

            {/* Theme Toggle row in Mobile Drawer */}
            <div className="flex items-center justify-between py-2 border-b border-hairline-soft">
              <span className="text-sm font-semibold text-ink">Dark Mode</span>
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-10 h-10 rounded-full border border-hairline hover:bg-surface-soft transition-colors cursor-pointer text-ink focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-scale-up">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-scale-up">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
            </div>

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
      {/* Keyboard Shortcuts Help Modal */}
      {isShortcutsModalOpen && (
        <div className="fixed inset-0 z-[9999] bg-scrim/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="absolute inset-0" onClick={() => setIsShortcutsModalOpen(false)}></div>
          
          <div className="relative bg-canvas border border-hairline max-w-md w-full rounded-md shadow-airbnb p-6 animate-scale-up z-50 text-ink select-none">
            <div className="flex items-center justify-between border-b border-hairline pb-4 mb-4">
              <h2 className="text-lg font-bold">Keyboard Shortcuts</h2>
              <button
                onClick={() => setIsShortcutsModalOpen(false)}
                className="w-8 h-8 rounded-full border border-hairline hover:bg-surface-soft flex items-center justify-center cursor-pointer focus-visible:outline-none"
                aria-label="Close shortcuts help dialog"
              >
                <svg width="14" height="14" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                  <path d="M6 6l20 20M26 6L6 26" />
                </svg>
              </button>
            </div>
            
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Create New Task</span>
                <kbd className="bg-surface-strong border border-hairline rounded-sm px-2.5 py-1 text-xs font-mono font-bold text-ink">N</kbd>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Focus Search Input</span>
                <kbd className="bg-surface-strong border border-hairline rounded-sm px-2.5 py-1 text-xs font-mono font-bold text-ink">/</kbd>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Command Palette Search</span>
                <kbd className="bg-surface-strong border border-hairline rounded-sm px-2.5 py-1 text-xs font-mono font-bold text-ink">⌘ K</kbd>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Clear All Active Filters</span>
                <kbd className="bg-surface-strong border border-hairline rounded-sm px-2.5 py-1 text-xs font-mono font-bold text-ink">Esc</kbd>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Show Shortcuts Help</span>
                <kbd className="bg-surface-strong border border-hairline rounded-sm px-2.5 py-1 text-xs font-mono font-bold text-ink">?</kbd>
              </div>
            </div>
            
            <div className="mt-6 text-center text-xs text-muted">
              Press <kbd className="bg-surface-strong border border-hairline rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">Esc</kbd> or click outside to close.
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
