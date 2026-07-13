import { type Task, toggleSubtask } from '../store/tasksStore';
import { categories } from '../data/categories';

export interface TaskCardProps {
  task: Task;
  onToggleComplete: () => void;
  onToggleStar: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onTouchStart?: (e: React.TouchEvent) => void;
  onTouchMove?: (e: React.TouchEvent) => void;
  onTouchEnd?: (e: React.TouchEvent) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

// Timezone-safe local date formatting helper
export function formatDateInterval(startStr: string, dueStr: string) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const parseLocalDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    return new Date(dateStr);
  };

  const start = parseLocalDate(startStr);
  const due = parseLocalDate(dueStr);
  
  if (isNaN(start.getTime()) || isNaN(due.getTime())) {
    return 'Flexible dates';
  }

  const startMonth = months[start.getMonth()];
  const startDate = start.getDate();
  const dueMonth = months[due.getMonth()];
  const dueDate = due.getDate();
  
  if (start.getMonth() === due.getMonth() && start.getFullYear() === due.getFullYear()) {
    if (startDate === dueDate) {
      return `${startMonth} ${startDate}`;
    }
    return `${startMonth} ${startDate} – ${dueDate}`;
  }
  
  return `${startMonth} ${startDate} – ${dueMonth} ${dueDate}`;
}

export default function TaskCard({
  task,
  onToggleComplete,
  onToggleStar,
  onEdit,
  onDelete,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onMoveUp,
  onMoveDown
}: TaskCardProps) {
  const categoryData = categories.find(c => c.id === task.category);
  const gradientClass = categoryData?.gradient || 'from-surface-strong to-surface-soft';
  const cardIcon = categoryData?.cardIcon || null;

  // Map priority colors and shapes matching the premium tokens in DESIGN.md
  let priorityIcon = null;
  if (task.priority === 'high') {
    priorityIcon = (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="text-primary shrink-0" aria-hidden="true">
        <polyline points="18 15 12 9 6 15" />
      </svg>
    );
  } else if (task.priority === 'medium') {
    priorityIcon = (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="text-amber-500 shrink-0" aria-hidden="true">
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    );
  } else {
    priorityIcon = (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="text-blue-500 shrink-0" aria-hidden="true">
        <polyline points="6 9 12 15 18 9" />
      </svg>
    );
  }

  return (
    <div 
      className="task-card group flex flex-col bg-canvas rounded-md overflow-hidden relative border border-hairline-soft transition-all duration-300 hover:shadow-airbnb hover:border-hairline animate-fade-in"
      data-id={task.id}
    >
      {/* Pattern Area */}
      <div className={`relative w-full aspect-video bg-gradient-to-br ${gradientClass} overflow-hidden select-none border-b border-hairline-soft flex items-center justify-center transition-all duration-300 group-hover:opacity-90`}>
        {/* Category Graphic Overlay */}
        <div className="absolute inset-0 flex items-center justify-center text-muted-soft/30 transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
          {cardIcon}
        </div>
        
        {/* Grab Handle UI (indicates to user they can drag cards in the list grid) */}
        <div 
          className="absolute top-3 left-1/2 -translate-x-1/2 bg-canvas/90 hover:bg-canvas text-muted hover:text-ink w-8 h-8 rounded-full shadow-airbnb border border-hairline-soft flex items-center justify-center cursor-grab active:cursor-grabbing transition-all opacity-0 group-hover:opacity-100 focus-within:opacity-100 duration-200"
          title="Drag card to reorder"
          aria-hidden="true"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="9" cy="5" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="9" cy="19" r="1.5" />
            <circle cx="15" cy="5" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="15" cy="19" r="1.5" />
          </svg>
        </div>
        
        {/* Floating Priority Badge */}
        <div className="absolute top-3 left-3 bg-canvas text-ink text-[11px] font-bold px-2.5 py-1 rounded-full shadow-airbnb border border-hairline-soft flex items-center gap-1.5 select-none">
          {priorityIcon}
          <span>{task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
        </div>
        
        {/* Star/Favorite Heart Button */}
        <button 
          onClick={(e) => {
            e.preventDefault();
            onToggleStar();
          }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-canvas/90 hover:bg-canvas transition-all flex items-center justify-center shadow-airbnb border border-hairline-soft cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none ${
            task.starred ? 'text-primary' : 'text-muted hover:text-primary'
          }`}
          aria-label={task.starred ? 'Remove from starred' : 'Add to starred'}
          aria-pressed={task.starred}
        >
          <svg 
            width="18" 
            height="18" 
            viewBox="0 0 32 32" 
            className="heart-icon transition-transform active:scale-95" 
            fill={task.starred ? '#ff385c' : 'none'} 
            stroke={task.starred ? '#ff385c' : 'currentColor'} 
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path d="M16 28c7-4.73 14-10 14-17a6.78 6.78 0 0 0-12-4.13A6.78 6.78 0 0 0 6 11c0 7 7 12.27 14 17z"/>
          </svg>
        </button>
      </div>

      {/* Content Area */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title and Checkbox */}
        <div className="flex items-start gap-3 justify-between">
          <button 
            onClick={(e) => {
              e.preventDefault();
              onToggleComplete();
            }}
            className="flex items-center gap-3 text-left focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none flex-1 cursor-pointer group/check"
            role="checkbox"
            aria-checked={task.completed}
            aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
          >
            {/* Custom Circular Checkbox (Highlights only when hovering/focusing checkbox wrapper directly) */}
            <span className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
              task.completed 
                ? 'bg-primary border-primary' 
                : 'border-hairline hover:border-primary hover:bg-primary-disabled group-focus-visible/check:border-primary'
            }`}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={`transition-opacity ${task.completed ? 'opacity-100' : 'opacity-0'}`}>
                <polyline points="2.5 6.5 4.7 8.7 9.5 3.5"/>
              </svg>
            </span>
            <h3 className={`text-base font-bold leading-snug line-clamp-1 transition-all ${
              task.completed ? 'line-through text-muted-soft font-normal' : 'text-ink group-hover/check:text-primary'
            }`}>
              {task.title}
            </h3>
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-body line-clamp-2 mt-2 leading-relaxed flex-1">
          {task.description || 'No description provided.'}
        </p>

        {/* Subtask Checklist */}
        {task.subtasks && task.subtasks.length > 0 && (() => {
          const completedCount = task.subtasks.filter(s => s.completed).length;
          const totalCount = task.subtasks.length;
          const percent = Math.round((completedCount / totalCount) * 100);
          
          return (
            <div className="mt-4 border-t border-hairline-soft pt-3 flex flex-col gap-2 select-none">
              <div className="flex items-center justify-between text-xs font-bold text-muted uppercase tracking-wider">
                <span>Checklist</span>
                <span>{completedCount}/{totalCount}</span>
              </div>
              
              {/* Progress track */}
              <div className="w-full h-1.5 bg-surface-soft rounded-full overflow-hidden mt-0.5">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full" 
                  style={{ width: `${percent}%` }}
                />
              </div>

              {/* Checklist items list */}
              <div className="flex flex-col gap-1.5 mt-1.5 max-h-40 overflow-y-auto pr-1">
                {task.subtasks.map(sub => (
                  <button
                    key={sub.id}
                    onClick={(e) => {
                      e.preventDefault();
                      toggleSubtask(task.id, sub.id);
                    }}
                    className="flex items-center gap-2 text-xs text-body hover:text-ink text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink rounded-xs p-0.5"
                    role="checkbox"
                    aria-checked={sub.completed}
                    aria-label={`Mark subtask "${sub.title}" as ${sub.completed ? 'incomplete' : 'complete'}`}
                  >
                    <span className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      sub.completed 
                        ? 'bg-emerald-500 border-emerald-500' 
                        : 'border-hairline hover:border-emerald-500'
                    }`}>
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={`transition-opacity ${sub.completed ? 'opacity-100' : 'opacity-0'}`}>
                        <polyline points="2.5 6.5 4.7 8.7 9.5 3.5"/>
                      </svg>
                    </span>
                    <span className={`leading-tight transition-all ${sub.completed ? 'line-through text-muted-soft' : ''}`}>
                      {sub.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Meta Row: Date & Category */}
        <div className="mt-4 pt-3 border-t border-hairline-soft flex items-center justify-between text-xs font-semibold text-muted">
          <span className="flex items-center gap-1.5">
            {/* Calendar icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-muted" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span className="font-sans">{formatDateInterval(task.startDate, task.dueDate)}</span>
            {(() => {
              const todayStr = new Date().toISOString().split('T')[0];
              const isOverdue = !task.completed && task.dueDate < todayStr;
              return isOverdue && (
                <span className="ml-1.5 px-2 py-0.5 text-[9px] font-bold text-on-primary bg-primary rounded-full select-none uppercase tracking-wider animate-pulse shrink-0">
                  Overdue
                </span>
              );
            })()}
          </span>
          <span className="uppercase tracking-wider px-2 py-0.5 rounded-sm bg-surface-soft border border-hairline-soft text-[10px]">
            {task.category}
          </span>
        </div>

        {/* Actions Toolbar (Visible on hover/focus) */}
        <div className="mt-3 flex items-center gap-3 justify-end md:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
          {onMoveUp && (
            <>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  onMoveUp();
                }}
                className="text-xs font-bold text-ink hover:underline cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm px-1 py-0.5"
                title="Move up in order"
              >
                Up
              </button>
              <div className="w-1 h-1 rounded-full bg-hairline" aria-hidden="true"></div>
            </>
          )}
          {onMoveDown && (
            <>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  onMoveDown();
                }}
                className="text-xs font-bold text-ink hover:underline cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm px-1 py-0.5"
                title="Move down in order"
              >
                Down
              </button>
              <div className="w-1 h-1 rounded-full bg-hairline" aria-hidden="true"></div>
            </>
          )}
          <button 
            onClick={(e) => {
              e.preventDefault();
              onEdit();
            }}
            className="text-xs font-bold text-ink hover:underline cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm px-1 py-0.5"
          >
            Edit
          </button>
          <div className="w-1 h-1 rounded-full bg-hairline" aria-hidden="true"></div>
          <button 
            onClick={(e) => {
              e.preventDefault();
              onDelete();
            }}
            className="text-xs font-bold text-primary hover:text-primary-active hover:underline cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-sm px-1 py-0.5"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
