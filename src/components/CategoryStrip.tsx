import { useStore } from '@nanostores/react';
import { $filters, setFilter } from '../store/tasksStore';
import { categories } from '../data/categories';

export default function CategoryStrip() {
  const filters = useStore($filters);
  const currentCategory = filters.category;

  const handleCategoryClick = (catId: string) => {
    setFilter('category', catId);
  };

  return (
    <div 
      className="w-full bg-canvas border-b border-hairline-soft py-4 px-6 md:px-12 flex items-center gap-8 overflow-x-auto no-scrollbar scroll-smooth" 
      id="category-strip-container"
      role="tablist"
      aria-label="Filter tasks by category"
    >
      {/* All categories tab */}
      <button 
        role="tab"
        aria-selected={currentCategory === 'all'}
        aria-controls="tasks-grid"
        id="category-tab-all"
        onClick={() => handleCategoryClick('all')}
        className={`flex flex-col items-center gap-2 pb-2 shrink-0 border-b-2 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm ${
          currentCategory === 'all' 
            ? 'text-ink border-ink font-semibold' 
            : 'text-muted border-transparent hover:text-ink hover:border-hairline'
        }`}
      >
        <div className="w-7 h-7 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
        </div>
        <span className="text-xs tracking-wide">All Categories</span>
      </button>

      {/* Map categories */}
      {categories.map((cat) => (
        <button 
          key={cat.id}
          role="tab"
          aria-selected={currentCategory === cat.id}
          aria-controls="tasks-grid"
          id={`category-tab-${cat.id}`}
          onClick={() => handleCategoryClick(cat.id)}
          className={`flex flex-col items-center gap-2 pb-2 shrink-0 border-b-2 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm ${
            currentCategory === cat.id 
              ? 'text-ink border-ink font-semibold' 
              : 'text-muted border-transparent hover:text-ink hover:border-hairline'
          }`}
        >
          <div className="w-7 h-7 flex items-center justify-center">
            {cat.icon}
          </div>
          <span className="text-xs tracking-wide">{cat.name}</span>
        </button>
      ))}
    </div>
  );
}
