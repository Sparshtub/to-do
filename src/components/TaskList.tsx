import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { 
  $filters, 
  $filteredTasks, 
  initializeStore, 
  toggleComplete, 
  toggleStar, 
  startEditing, 
  deleteTask, 
  resetFilters,
  reorderTasks,
  shiftTask,
  type Task 
} from '../store/tasksStore';
import TaskCard from './TaskCard';

export interface TaskListProps {
  initialTasks: Task[];
}

let isInitialized = false;

export default function TaskList({ initialTasks }: TaskListProps) {
  // Hydrate store on server request (for SSR/crawlers) and exactly once on client load
  if (typeof window === 'undefined') {
    initializeStore(initialTasks);
  } else if (!isInitialized) {
    initializeStore(initialTasks);
    isInitialized = true;
  }

  const filters = useStore($filters);
  const filteredTasks = useStore($filteredTasks);

  const hasActiveFilters = filters.status !== 'all' || filters.category !== 'all' || filters.priority !== 'all' || filters.searchQuery !== '';

  // Drag and Drop local states
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, taskId: string) => {
    e.preventDefault();
    if (draggedTaskId !== taskId) {
      setDragOverTaskId(taskId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetTaskId: string) => {
    e.preventDefault();
    const sourceTaskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (sourceTaskId && sourceTaskId !== targetTaskId) {
      reorderTasks(sourceTaskId, targetTaskId);
    }
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };

  // Mobile Touch drag events reordering using document.elementFromPoint
  const handleTouchStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggedTaskId) return;
    const touch = e.touches[0];
    const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!targetEl) return;
    const cardEl = targetEl.closest('[data-drag-id]');
    if (cardEl) {
      const overId = cardEl.getAttribute('data-drag-id');
      if (overId && overId !== draggedTaskId) {
        setDragOverTaskId(overId);
      }
    }
  };

  const handleTouchEnd = () => {
    if (draggedTaskId && dragOverTaskId && draggedTaskId !== dragOverTaskId) {
      reorderTasks(draggedTaskId, dragOverTaskId);
    }
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };

  // Compute section heading text dynamically
  let headingText = 'Available tasks';
  if (filters.category !== 'all') {
    headingText = `${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)} tasks`;
  }
  if (filters.status === 'starred') {
    headingText = 'Starred tasks';
  } else if (filters.status === 'completed') {
    headingText = 'Completed tasks';
  } else if (filters.status === 'active') {
    headingText = 'Active tasks';
  }

  const hasTasks = filteredTasks.length > 0;

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Tasks Header */}
      <div className="flex justify-between items-center border-b border-hairline pb-4 mt-2 select-none">
        <h2 className="text-[22px] font-semibold text-ink tracking-tight font-sans" id="task-list-heading">
          {headingText}
        </h2>
        <span 
          className="text-xs font-semibold text-muted bg-surface-soft border border-hairline-soft rounded-full px-3 py-1 font-sans" 
          id="task-count-pill"
          aria-live="polite"
        >
          {filteredTasks.length} task{filteredTasks.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Grid List */}
      {hasTasks ? (
        <div 
          className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[300px]" 
          id="tasks-grid"
        >
          {filteredTasks.map((task) => {
            const isDragging = draggedTaskId === task.id;
            const isDragOver = dragOverTaskId === task.id;
            
            return (
              <div
                key={task.id}
                data-drag-id={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                onDragOver={(e) => handleDragOver(e, task.id)}
                onDrop={(e) => handleDrop(e, task.id)}
                onDragEnd={handleDragEnd}
                className={`transition-all duration-200 rounded-md ${
                  isDragging 
                    ? 'opacity-40 scale-95 border border-dashed border-hairline-soft' 
                    : 'border border-transparent'
                } ${
                  isDragOver 
                    ? 'border-primary border-2 scale-[1.02] shadow-airbnb' 
                    : ''
                }`}
              >
                <TaskCard
                  task={task}
                  onToggleComplete={() => toggleComplete(task.id)}
                  onToggleStar={() => toggleStar(task.id)}
                  onEdit={() => startEditing(task)}
                  onDelete={() => deleteTask(task.id)}
                  onTouchStart={() => handleTouchStart(task.id)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  onMoveUp={() => shiftTask(task.id, 'up')}
                  onMoveDown={() => shiftTask(task.id, 'down')}
                />
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div 
          className="flex flex-col items-center justify-center text-center py-16 px-4 bg-surface-soft border border-hairline-soft rounded-md" 
          id="empty-state"
        >
          {hasActiveFilters ? (
            <>
              <svg width="64" height="64" viewBox="0 0 32 32" className="text-muted-soft mb-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M16 2a14 14 0 1 1-14 14A14 14 0 0 1 16 2m0 20v2m0-12v6" />
              </svg>
              <h3 className="text-lg font-bold text-ink mb-1 font-sans">No tasks matching your selection</h3>
              <p className="text-sm text-muted max-w-sm">Try changing or expanding your filters, switching categories, or create a brand-new task to get started.</p>
              <button 
                onClick={resetFilters}
                className="mt-4 px-4 py-2 border border-ink text-xs font-bold rounded-sm bg-canvas hover:bg-surface-soft transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
                id="reset-filters-btn"
              >
                Clear All Filters
              </button>
            </>
          ) : (
            <>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary mb-4" aria-hidden="true">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
              <h3 className="text-lg font-bold text-ink mb-1 font-sans">You're all caught up</h3>
              <p className="text-sm text-muted max-w-sm">Create your first task to get started.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
