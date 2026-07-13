import { useState, useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { 
  $isPaletteOpen, 
  setPaletteOpen, 
  $tasks, 
  startEditing,
  setFilter, 
  resetFilters, 
  importTasks,
  addToast
} from '../store/tasksStore';

interface CommandItem {
  id: string;
  name: string;
  section: 'Filters' | 'Actions' | 'Data' | 'System';
  action: () => void;
}

export default function CommandPalette() {
  const isPaletteOpen = useStore($isPaletteOpen);
  const tasks = useStore($tasks);
  
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Close palette helper
  const closePalette = () => {
    setPaletteOpen(false);
    setSearch('');
  };

  // Keyboard shortcut listener to open Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(!$isPaletteOpen.get());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      // Prevent body scrolling
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isPaletteOpen]);

  if (!isPaletteOpen) return null;

  // System actions logic
  const handleExport = () => {
    try {
      const dataStr = JSON.stringify(tasks, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tasknest-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      addToast('Tasks exported successfully!', 'success');
    } catch (e) {
      addToast('Export failed', 'error');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          importTasks(parsed);
        } catch (err) {
          addToast('Failed to parse JSON file', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleToggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    const nextTheme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    window.dispatchEvent(new Event('theme-changed'));
    addToast(`Switched to ${nextTheme} mode`, 'success');
  };

  // Define static commands
  const commands: CommandItem[] = [
    { id: 'f-all', name: 'Filter: All Tasks', section: 'Filters', action: () => setFilter('status', 'all') },
    { id: 'f-starred', name: 'Filter: Starred Tasks', section: 'Filters', action: () => setFilter('status', 'starred') },
    { id: 'f-completed', name: 'Filter: Completed Tasks', section: 'Filters', action: () => setFilter('status', 'completed') },
    { id: 'f-active', name: 'Filter: Active Tasks', section: 'Filters', action: () => setFilter('status', 'active') },
    { id: 'f-clear', name: 'Clear All Filters', section: 'Filters', action: resetFilters },
    
    { id: 'c-work', name: 'Category: Work', section: 'Filters', action: () => setFilter('category', 'work') },
    { id: 'c-personal', name: 'Category: Personal', section: 'Filters', action: () => setFilter('category', 'personal') },
    { id: 'c-travel', name: 'Category: Travel', section: 'Filters', action: () => setFilter('category', 'travel') },
    { id: 'c-shopping', name: 'Category: Shopping', section: 'Filters', action: () => setFilter('category', 'shopping') },
    { id: 'c-health', name: 'Category: Health', section: 'Filters', action: () => setFilter('category', 'health') },
    { id: 'c-finance', name: 'Category: Finance', section: 'Filters', action: () => setFilter('category', 'finance') },
    
    { id: 'a-new', name: 'Create New Task', section: 'Actions', action: () => {
      const titleInput = document.getElementById('d-editor-title') || document.getElementById('m-editor-title');
      if (titleInput) {
        titleInput.focus();
      }
    }},
    
    { id: 'd-export', name: 'Export Tasks to JSON', section: 'Data', action: handleExport },
    { id: 'd-import', name: 'Import Tasks from JSON', section: 'Data', action: handleImport },
    
    { id: 's-theme', name: 'Toggle Dark / Light Mode', section: 'System', action: handleToggleTheme }
  ];

  // Filter commands and tasks based on search
  const query = search.toLowerCase().trim();
  
  const filteredCommands = commands.filter(cmd => 
    cmd.name.toLowerCase().includes(query)
  );

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(query) || 
    (task.description && task.description.toLowerCase().includes(query))
  );

  // Combine results (Commands first, then Tasks)
  const combinedItems: Array<{ type: 'command'; item: CommandItem } | { type: 'task'; item: typeof tasks[0] }> = [
    ...filteredCommands.map(cmd => ({ type: 'command' as const, item: cmd })),
    ...filteredTasks.slice(0, 5).map(task => ({ type: 'task' as const, item: task }))
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (combinedItems.length === 0) return;
      setSelectedIndex(prev => (prev + 1) % combinedItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (combinedItems.length === 0) return;
      setSelectedIndex(prev => (prev - 1 + combinedItems.length) % combinedItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = combinedItems[selectedIndex];
      if (selected) {
        if (selected.type === 'command') {
          selected.item.action();
        } else {
          startEditing(selected.item);
        }
        closePalette();
      }
    }
  };

  // Keep selected item visible during scroll
  useEffect(() => {
    const activeEl = listRef.current?.querySelector('.active-item');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  return (
    <div 
      className="fixed inset-0 z-[999] bg-black/45 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
      onClick={closePalette}
    >
      <div 
        className="w-full max-w-lg bg-canvas border border-hairline rounded-md shadow-airbnb flex flex-col overflow-hidden animate-scale-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center px-4 border-b border-hairline gap-3">
          <svg width="18" height="18" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" className="text-muted shrink-0" aria-hidden="true">
            <circle cx="14" cy="14" r="9" />
            <line x1="21" y1="21" x2="29" y2="29" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search tasks..."
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="w-full py-4 bg-transparent border-none outline-none text-base text-ink placeholder-muted font-sans font-medium focus:ring-0 p-0"
          />
        </div>

        {/* Results List */}
        <div ref={listRef} className="overflow-y-auto max-h-72 py-2 select-none">
          {combinedItems.length > 0 ? (
            combinedItems.map((itemObj, index) => {
              const isSelected = index === selectedIndex;
              if (itemObj.type === 'command') {
                const { item } = itemObj;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      item.action();
                      closePalette();
                    }}
                    className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-surface-soft text-ink border-l-2 border-primary pl-[14px] active-item' 
                        : 'text-muted hover:bg-surface-soft hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded-xs bg-surface-strong text-[9px] font-bold text-muted uppercase tracking-wide">
                        {item.section}
                      </span>
                      <span>{item.name}</span>
                    </span>
                    {isSelected && (
                      <span className="text-[10px] text-muted-soft font-normal">Enter to run</span>
                    )}
                  </div>
                );
              } else {
                const { item } = itemObj;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      startEditing(item);
                      closePalette();
                    }}
                    className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-surface-soft text-ink border-l-2 border-primary pl-[14px] active-item' 
                        : 'text-muted hover:bg-surface-soft hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded-xs bg-primary-disabled text-primary text-[9px] font-bold uppercase tracking-wide">
                        Task
                      </span>
                      <span className={item.completed ? 'line-through opacity-60' : ''}>{item.title}</span>
                    </span>
                    <span className="text-[10px] text-muted-soft font-normal">
                      {isSelected ? 'Enter to edit' : item.category}
                    </span>
                  </div>
                );
              }
            })
          ) : (
            <div className="px-4 py-8 text-center text-xs text-muted font-medium">
              No commands or tasks found matching your search.
            </div>
          )}
        </div>

        {/* Footer controls instruction */}
        <div className="px-4 py-2.5 border-t border-hairline-soft bg-surface-soft text-[10px] font-semibold text-muted flex items-center justify-between">
          <div className="flex gap-4">
            <span><kbd className="bg-surface-strong px-1 rounded-xs border border-hairline">↑↓</kbd> to navigate</span>
            <span><kbd className="bg-surface-strong px-1 rounded-xs border border-hairline">enter</kbd> to select</span>
          </div>
          <span><kbd className="bg-surface-strong px-1 rounded-xs border border-hairline">esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
