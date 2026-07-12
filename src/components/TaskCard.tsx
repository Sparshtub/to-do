import { type Task } from '../store/tasksStore';
import { categories } from '../data/categories';

export interface TaskCardProps {
  task: Task;
  onToggleComplete: () => void;
  onToggleStar: () => void;
  onEdit: () => void;
  onDelete: () => void;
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
  onDelete
}: TaskCardProps) {
  const categoryData = categories.find(c => c.id === task.category);
  const gradientClass = categoryData?.gradient || 'from-surface-strong to-surface-soft';
  const cardIcon = categoryData?.cardIcon || null;

  // Map priority colors matching the premium tokens in DESIGN.md
  let dotColor = 'bg-muted';
  if (task.priority === 'high') dotColor = 'bg-primary'; // Rausch
  else if (task.priority === 'medium') dotColor = 'bg-plus'; // Plus Magenta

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
        
        {/* Floating Priority Badge */}
        <div className="absolute top-3 left-3 bg-canvas text-ink text-[11px] font-bold px-2.5 py-1 rounded-full shadow-airbnb border border-hairline-soft flex items-center gap-1.5 select-none">
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} aria-hidden="true"></span>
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
          </span>
          <span className="uppercase tracking-wider px-2 py-0.5 rounded-sm bg-surface-soft border border-hairline-soft text-[10px]">
            {task.category}
          </span>
        </div>

        {/* Actions Toolbar (Visible on hover/focus) */}
        <div className="mt-3 flex items-center gap-3 justify-end md:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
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
