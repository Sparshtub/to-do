import { useState, useEffect, type FormEvent } from 'react';
import { useStore } from '@nanostores/react';
import { 
  $editingTask, 
  addTask, 
  updateTask, 
  cancelEditing,
  importTasks,
  addToast,
  $tasks
} from '../store/tasksStore';

export default function ReservationCard() {
  const editingTask = useStore($editingTask);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState<'work' | 'personal' | 'travel' | 'shopping' | 'health' | 'finance'>('work');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Checklist / Subtasks local form states
  const [subtasks, setSubtasks] = useState<Array<{ id: string; title: string; completed: boolean }>>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Reset form to defaults
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const getTomorrowStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStartDate(getTodayStr());
    setDueDate(getTomorrowStr());
    setCategory('work');
    setPriority('medium');
    setSubtasks([]);
    setNewSubtaskTitle('');
  };

  // Sync editing task to form states
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setStartDate(editingTask.startDate);
      setDueDate(editingTask.dueDate);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setSubtasks(editingTask.subtasks || []);
      setNewSubtaskTitle('');
      // Open bottom sheet if triggered on mobile
      setIsBottomSheetOpen(true);
    } else {
      resetForm();
    }
  }, [editingTask]);

  // Calculate commit fees in real-time
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    return new Date(dateStr);
  };

  const start = parseLocalDate(startDate);
  const due = parseLocalDate(dueDate);
  
  let days = 1;
  if (!isNaN(start.getTime()) && !isNaN(due.getTime())) {
    const diffTime = due.getTime() - start.getTime();
    days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    if (days < 1) days = 1;
  }

  const baseEffortFee = days * 10;
  
  let priorityMarkup = 0;
  if (priority === 'high') priorityMarkup = 50;
  else if (priority === 'medium') priorityMarkup = 20;

  let stressPremium = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffToDue = due.getTime() - today.getTime();
  const daysToDue = Math.ceil(diffToDue / (1000 * 60 * 60 * 24));
  
  if (daysToDue <= 2) {
    stressPremium = 30;
  }

  const totalCost = baseEffortFee + priorityMarkup + stressPremium;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title || !startDate || !dueDate) return;

    if (editingTask) {
      updateTask(editingTask.id, {
        title,
        description,
        startDate,
        dueDate,
        category,
        priority,
        subtasks
      });
    } else {
      addTask({
        title,
        description,
        startDate,
        dueDate,
        category,
        priority,
        subtasks
      });
    }

    resetForm();
    setIsBottomSheetOpen(false);
  };

  const handleCancel = () => {
    if (editingTask) {
      cancelEditing();
    } else {
      resetForm();
    }
    setIsBottomSheetOpen(false);
  };

  const handleAddSubtask = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    const newSub = {
      id: 'sub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(sub => sub.id !== id));
  };

  const handleExport = () => {
    try {
      const dataStr = JSON.stringify($tasks.get(), null, 2);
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

  const renderForm = (isMobileStyle = false) => (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Task Title */}
      <div className="flex flex-col border border-hairline rounded-sm px-3 py-2 bg-canvas focus-within:border-2 focus-within:border-ink focus-within:py-[7px] focus-within:px-[11px] transition-all">
        <label htmlFor={`${isMobileStyle ? 'm' : 'd'}-editor-title`} className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
          Task Title
        </label>
        <input 
          type="text"
          id={`${isMobileStyle ? 'm' : 'd'}-editor-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="bg-transparent border-none outline-none text-sm text-ink placeholder-muted font-medium w-full mt-0.5 focus:ring-0 p-0"
          required
        />
      </div>

      {/* Description */}
      <div className="flex flex-col border border-hairline rounded-sm px-3 py-2 bg-canvas focus-within:border-2 focus-within:border-ink focus-within:py-[7px] focus-within:px-[11px] transition-all">
        <label htmlFor={`${isMobileStyle ? 'm' : 'd'}-editor-desc`} className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
          Description
        </label>
        <textarea 
          id={`${isMobileStyle ? 'm' : 'd'}-editor-desc`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add details, notes, or subtasks…"
          rows={3}
          className="bg-transparent border-none outline-none text-sm text-ink placeholder-muted font-medium w-full mt-0.5 resize-none focus:ring-0 p-0"
        ></textarea>
      </div>

      {/* Start / Due Dates */}
      <div className="grid grid-cols-2 border border-hairline rounded-sm bg-canvas overflow-hidden">
        <div className="flex flex-col px-3 py-2 border-r border-hairline focus-within:bg-surface-soft">
          <label htmlFor={`${isMobileStyle ? 'm' : 'd'}-editor-start`} className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
            Start Date
          </label>
          <input 
            type="date"
            id={`${isMobileStyle ? 'm' : 'd'}-editor-start`}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (dueDate < e.target.value) {
                setDueDate(e.target.value);
              }
            }}
            min={getTodayStr()}
            className="bg-transparent border-none outline-none text-xs text-ink font-medium mt-0.5 focus:ring-0 p-0 cursor-pointer"
            required
          />
        </div>

        <div className="flex flex-col px-3 py-2 focus-within:bg-surface-soft">
          <label htmlFor={`${isMobileStyle ? 'm' : 'd'}-editor-due`} className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
            Due Date
          </label>
          <input 
            type="date"
            id={`${isMobileStyle ? 'm' : 'd'}-editor-due`}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            min={startDate || getTodayStr()}
            className="bg-transparent border-none outline-none text-xs text-ink font-medium mt-0.5 focus:ring-0 p-0 cursor-pointer"
            required
          />
        </div>
      </div>

      {/* Category */}
      <div className="flex flex-col border border-hairline rounded-sm px-3 py-2 bg-canvas focus-within:border-2 focus-within:border-ink focus-within:py-[7px] focus-within:px-[11px] transition-all">
        <label htmlFor={`${isMobileStyle ? 'm' : 'd'}-editor-category`} className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">
          Category
        </label>
        <select 
          id={`${isMobileStyle ? 'm' : 'd'}-editor-category`}
          value={category}
          onChange={(e) => setCategory(e.target.value as any)}
          className="bg-transparent border-none outline-none text-sm text-ink font-medium w-full mt-0.5 cursor-pointer focus:ring-0 p-0 appearance-none"
        >
          <option value="work">Work</option>
          <option value="personal">Personal</option>
          <option value="travel">Travel</option>
          <option value="shopping">Shopping</option>
          <option value="health">Health</option>
          <option value="finance">Finance</option>
        </select>
      </div>

      {/* Priority segments */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">Priority</span>
        <div className="grid grid-cols-3 border border-hairline rounded-sm overflow-hidden text-center bg-canvas">
          <button 
            type="button" 
            onClick={() => setPriority('low')}
            className={`py-2 text-xs font-semibold border-r border-hairline transition-colors cursor-pointer focus-visible:bg-surface-strong focus-visible:outline-none ${
              priority === 'low' ? 'bg-ink text-on-dark hover:opacity-90' : 'text-muted bg-canvas hover:bg-surface-soft'
            }`}
          >
            Low
          </button>
          <button 
            type="button" 
            onClick={() => setPriority('medium')}
            className={`py-2 text-xs font-semibold border-r border-hairline transition-colors cursor-pointer focus-visible:bg-surface-strong focus-visible:outline-none ${
              priority === 'medium' ? 'bg-ink text-on-dark hover:opacity-90' : 'text-muted bg-canvas hover:bg-surface-soft'
            }`}
          >
            Medium
          </button>
          <button 
            type="button" 
            onClick={() => setPriority('high')}
            className={`py-2 text-xs font-semibold transition-colors cursor-pointer focus-visible:bg-surface-strong focus-visible:outline-none ${
              priority === 'high' ? 'bg-ink text-on-dark hover:opacity-90' : 'text-muted bg-canvas hover:bg-surface-soft'
            }`}
          >
            High
          </button>
        </div>
      </div>

      {/* Checklist section */}
      <div className="flex flex-col gap-2 border border-hairline rounded-sm p-3 bg-canvas">
        <span className="text-[10px] font-bold text-ink uppercase tracking-wider select-none">Checklist</span>
        
        {/* Subtask list inside form */}
        {subtasks.length > 0 && (
          <div className="flex flex-col gap-2 max-h-40 overflow-y-auto mb-2">
            {subtasks.map((sub) => (
              <div key={sub.id} className="flex items-center justify-between gap-2 text-xs font-semibold text-ink bg-surface-soft border border-hairline-soft px-2 py-1.5 rounded-sm">
                <span className="truncate pr-1">{sub.title}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSubtask(sub.id)}
                  className="text-muted hover:text-primary cursor-pointer focus-visible:outline-none"
                  aria-label="Remove checklist item"
                >
                  <svg width="12" height="12" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3.5">
                    <path d="M6 6l20 20M26 6L6 26" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input box to add subtask */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add subtask item..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSubtask(e);
              }
            }}
            className="flex-1 bg-transparent border border-hairline rounded-sm px-2.5 py-1.5 text-xs text-ink placeholder-muted font-medium outline-none focus:border-ink focus:ring-0"
          />
          <button
            type="button"
            onClick={handleAddSubtask}
            className="px-3 py-1.5 bg-ink text-on-dark text-xs font-bold rounded-sm hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center shrink-0 focus-visible:outline-none"
          >
            Add
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <button 
        type="submit" 
        className="w-full bg-primary hover:bg-primary-active text-on-primary text-base font-bold py-3.5 px-4 rounded-sm transition-all duration-200 shadow-sm cursor-pointer mt-2 flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
      >
        <span>{editingTask ? 'Lock in Changes' : 'Commit & Create'}</span>
      </button>

      {/* Cancel Edit Button */}
      {(editingTask || title || description) && (
        <button 
          type="button"
          onClick={handleCancel}
          className="w-full mt-1 text-xs font-bold text-muted hover:underline text-center cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none rounded-sm"
        >
          {editingTask ? 'Cancel Edit & Create New' : 'Clear Form'}
        </button>
      )}
    </form>
  );

  return (
    <>
      {/* Desktop Inline Panel (>=744px) */}
      <div 
        className="hidden md:block w-full bg-canvas border border-hairline rounded-md p-6 shadow-airbnb transition-all duration-300"
        id="editor-card"
      >
        <div className="flex justify-between items-baseline mb-6">
          <div>
            <span className="text-2xl font-bold tracking-tight text-ink">
              {editingTask ? 'Edit Task' : 'Create Task'}
            </span>
            <span className="text-sm text-muted font-normal ml-1">
              {editingTask ? 'save your details' : 'new checklist item'}
            </span>
          </div>
          {editingTask && (
            <div className="text-xs font-semibold text-primary animate-pulse">
              Editing Mode
            </div>
          )}
        </div>

        {renderForm(false)}

        {/* Dynamic Calculator Breakdown */}
        <div className="w-full mt-6 border-t border-hairline pt-4 flex flex-col gap-3 text-sm text-body select-none">
          <div className="text-xs text-muted text-center italic">
            "Commitment is virtual; no real currency is involved (just for fun)"
          </div>
          <div className="flex justify-between items-center">
            <span className="underline cursor-help" title="Based on difficulty level">Effort fee</span>
            <span className="font-sans font-medium">🪙{baseEffortFee}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="underline cursor-help" title="Urgent tasks incur a stress markup">Stress premium</span>
            <span className="font-sans font-medium">🪙{stressPremium}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="underline cursor-help" title="Clean workspace cleaning cost">Workspace setup</span>
            <span className="font-sans font-medium">Free</span>
          </div>
          <div className="flex justify-between items-center border-t border-hairline-soft pt-3 font-bold text-ink text-base">
            <span>Total Commitment</span>
            <span className="font-sans">🪙{totalCost}</span>
          </div>

          {/* Export / Import Utilities */}
          <div className="w-full mt-4 pt-3 border-t border-hairline-soft flex items-center justify-between text-xs font-semibold select-none gap-4">
            <button
              onClick={handleExport}
              type="button"
              className="flex items-center gap-1.5 text-muted hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink px-2 py-1.5 rounded-sm border border-hairline hover:bg-surface-soft transition-colors w-1/2 justify-center"
              title="Export tasks as a JSON file"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="shrink-0">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>Export JSON</span>
            </button>
            <button
              onClick={handleImport}
              type="button"
              className="flex items-center gap-1.5 text-muted hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink px-2 py-1.5 rounded-sm border border-hairline hover:bg-surface-soft transition-colors w-1/2 justify-center"
              title="Import tasks from a JSON file"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="shrink-0">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Import JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar (<744px) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-canvas border-t border-hairline px-6 py-4 flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.06)] select-none">
        <div className="flex flex-col">
          <span className="text-lg font-bold text-ink font-sans">🪙{totalCost}</span>
          <span className="text-xs text-muted underline cursor-help">Total commitment</span>
        </div>
        <button
          onClick={() => setIsBottomSheetOpen(true)}
          className="bg-primary hover:bg-primary-active text-on-primary font-bold py-2.5 px-6 rounded-sm text-sm cursor-pointer focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none"
        >
          {editingTask ? 'Edit Details' : 'Commit'}
        </button>
      </div>

      {/* Mobile slide-up bottom sheet */}
      {isBottomSheetOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-scrim/50 backdrop-blur-xs flex items-end">
          {/* Backdrop trigger close */}
          <div className="absolute inset-0" onClick={() => setIsBottomSheetOpen(false)}></div>
          {/* Sliding sheet */}
          <div className="relative w-full bg-canvas rounded-t-lg p-6 max-h-[85vh] overflow-y-auto flex flex-col gap-4 animate-scale-up shadow-airbnb z-50">
            {/* Grab handle */}
            <div 
              className="w-12 h-1.5 bg-hairline rounded-full mx-auto mb-2 cursor-pointer" 
              onClick={() => setIsBottomSheetOpen(false)}
              aria-hidden="true"
            ></div>
            
            <div className="flex justify-between items-baseline mb-2">
              <div>
                <span className="text-xl font-bold tracking-tight text-ink">
                  {editingTask ? 'Edit Task' : 'Create Task'}
                </span>
                <span className="text-xs text-muted font-normal ml-1">
                  {editingTask ? 'save your details' : 'new checklist item'}
                </span>
              </div>
              <button 
                onClick={() => setIsBottomSheetOpen(false)}
                className="text-xs text-muted font-semibold hover:underline"
              >
                Close
              </button>
            </div>

            {renderForm(true)}

            {/* Dynamic calculator */}
            <div className="w-full mt-4 border-t border-hairline pt-3 flex flex-col gap-2 text-xs text-body select-none">
              <div className="flex justify-between items-center">
                <span className="underline">Effort fee</span>
                <span className="font-sans font-medium">🪙{baseEffortFee}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="underline">Stress premium</span>
                <span className="font-sans font-medium">🪙{stressPremium}</span>
              </div>
              <div className="flex justify-between items-center font-bold text-ink text-sm border-t border-hairline-soft pt-2">
                <span>Total Commitment</span>
                <span className="font-sans">🪙{totalCost}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
