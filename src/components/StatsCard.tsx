import { useStore } from '@nanostores/react';
import { $taskStats } from '../store/tasksStore';

export default function StatsCard() {
  const stats = useStore($taskStats);
  const { total, completed, active, starred, percentage, score } = stats;

  // Compute status tag classes and text dynamically
  let badgeText = 'GETTING STARTED';
  let badgeClass = 'bg-surface-strong text-muted border border-hairline-soft';

  if (total === 0) {
    badgeText = 'NO TASKS';
    badgeClass = 'bg-muted-soft text-on-primary';
  } else if (percentage === 100) {
    badgeText = 'SUPERHOST';
    badgeClass = 'bg-primary text-on-primary animate-pulse';
  } else if (percentage >= 80) {
    badgeText = 'GUEST FAVORITE';
    badgeClass = 'bg-ink text-on-primary';
  }

  return (
    <div className="w-full bg-canvas border border-hairline rounded-md p-6 flex flex-col items-center justify-center text-center shadow-airbnb relative overflow-hidden transition-all duration-300 hover:shadow-airbnb">
      {/* Dynamic Status Tag */}
      <div 
        className={`absolute top-4 left-4 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm select-none ${badgeClass}`}
        id="stats-status-badge"
      >
        {badgeText}
      </div>

      <div className="flex items-center gap-6 mt-6 select-none">
        {/* Left Laurel Wreath */}
        <svg viewBox="0 0 24 32" className="w-8 h-12 text-ink" fill="currentColor" aria-hidden="true">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.1 2.5 7.6 6 9.1l-.8 2.2C3.8 21.6.8 17.1.8 12 .8 5.8 5.8.8 12 .8V2z" />
          <circle cx="5" cy="8" r="1.5" />
          <circle cx="4" cy="13" r="1.5" />
          <circle cx="6" cy="18" r="1.5" />
          <circle cx="9" cy="22" r="1.5" />
        </svg>

        {/* Rating Score */}
        <div className="flex flex-col items-center">
          <span 
            className="text-5xl md:text-6xl font-bold tracking-tighter text-ink leading-none font-sans" 
            id="stats-rating"
            aria-live="polite"
          >
            {score.toFixed(2)}
          </span>
          <div className="flex items-center gap-1 mt-1 text-ink">
            {/* Tiny star icon */}
            <svg width="12" height="12" viewBox="0 0 32 32" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M16 2l4.9 10h11.1L23.7 19.3l3.2 10.7-10.9-6.6-10.9 6.6 3.2-10.7L3.7 12H14.9L16 2z" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-wider">COMPLETION SCORE</span>
          </div>
        </div>

        {/* Right Laurel Wreath (Flipped horizontally) */}
        <svg viewBox="0 0 24 32" className="w-8 h-12 text-ink" fill="currentColor" transform="scale(-1, 1)" aria-hidden="true">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.1 2.5 7.6 6 9.1l-.8 2.2C3.8 21.6.8 17.1.8 12 .8 5.8 5.8.8 12 .8V2z" />
          <circle cx="5" cy="8" r="1.5" />
          <circle cx="4" cy="13" r="1.5" />
          <circle cx="6" cy="18" r="1.5" />
          <circle cx="9" cy="22" r="1.5" />
        </svg>
      </div>

      <div className="w-full mt-6 flex flex-col gap-1 border-t border-hairline pt-4">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted font-medium" id="stats-details-text" aria-live="polite">
            {completed} of {total} tasks completed
          </span>
          <span className="text-ink font-bold" id="stats-percent" aria-live="polite">
            {percentage}%
          </span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="w-full h-2 bg-surface-strong rounded-full overflow-hidden mt-1.5" aria-hidden="true">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500 ease-out" 
            id="stats-progress-bar" 
            style={{ width: `${percentage}%` }}
          ></div>
        </div>

        {/* Breakdown Counts */}
        <div className="flex justify-around items-center mt-3 text-xs font-semibold text-muted">
          <div className="flex flex-col items-center">
            <span className="text-base text-ink font-sans" id="stats-count-active">{active}</span>
            <span>Active</span>
          </div>
          <div className="h-6 w-[1px] bg-hairline" aria-hidden="true"></div>
          <div className="flex flex-col items-center">
            <span className="text-base text-ink font-sans" id="stats-count-starred">{starred}</span>
            <span>Starred</span>
          </div>
          <div className="h-6 w-[1px] bg-hairline" aria-hidden="true"></div>
          <div className="flex flex-col items-center">
            <span className="text-base text-ink font-sans" id="stats-count-completed">{completed}</span>
            <span>Done</span>
          </div>
        </div>
      </div>
    </div>
  );
}
