import { atom, computed } from 'nanostores';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  dueDate: string;
  category: 'work' | 'personal' | 'travel' | 'shopping' | 'health' | 'finance';
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  starred: boolean;
  subtasks?: Subtask[];
}

export interface Filters {
  status: 'all' | 'starred' | 'completed' | 'active';
  category: string;
  priority: string;
  searchQuery: string;
}

// Global Stores
export const $tasks = atom<Task[]>([]);

const getInitialFilters = (): Filters => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    return {
      status: (params.get('status') as any) || 'all',
      category: params.get('category') || 'all',
      priority: params.get('priority') || 'all',
      searchQuery: params.get('searchQuery') || '',
    };
  }
  return {
    status: 'all',
    category: 'all',
    priority: 'all',
    searchQuery: '',
  };
};

export const $filters = atom<Filters>(getInitialFilters());
export const $editingTask = atom<Task | null>(null);
export const $isPaletteOpen = atom<boolean>(false);

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
export const $toasts = atom<Toast[]>([]);

// Sync changes to localStorage in the client browser
if (typeof window !== 'undefined') {
  $tasks.listen((tasks) => {
    localStorage.setItem('tasknest_tasks', JSON.stringify(tasks));
  });
}

// Toast Actions
export function addToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
  const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).slice(2, 11);
  const newToast: Toast = { id, message, type };
  $toasts.set([...$toasts.get(), newToast]);
  setTimeout(() => {
    removeToast(id);
  }, 3000);
}

export function removeToast(id: string) {
  $toasts.set($toasts.get().filter(t => t.id !== id));
}

// Command Palette Actions
export function setPaletteOpen(open: boolean) {
  $isPaletteOpen.set(open);
}

// Actions
export function initializeStore(initialTasks: Task[]) {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('tasknest_tasks');
    if (stored) {
      try {
        $tasks.set(JSON.parse(stored));
        return;
      } catch (e) {
        console.error('Error parsing stored tasks, falling back to initial data', e);
      }
    }
    // Bootstrap with server-side collection tasks if client store is empty
    $tasks.set(initialTasks);
    localStorage.setItem('tasknest_tasks', JSON.stringify(initialTasks));
  } else {
    // Fallback for SSR/SSG server build phase
    $tasks.set(initialTasks);
  }
}

export function addTask(taskData: Omit<Task, 'id' | 'completed' | 'starred'>) {
  const newTask: Task = {
    ...taskData,
    id: 'task-' + Date.now(),
    completed: false,
    starred: false,
  };
  $tasks.set([...$tasks.get(), newTask]);
  addToast('Task created successfully!', 'success');
}

export function updateTask(id: string, updatedFields: Partial<Omit<Task, 'id'>>) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index !== -1) {
    const updated = [...current];
    updated[index] = { ...updated[index], ...updatedFields } as Task;
    $tasks.set(updated);
    addToast('Task updated successfully!', 'success');
  }
  // Reset edit task indicator
  const editing = $editingTask.get();
  if (editing && editing.id === id) {
    $editingTask.set(null);
  }
}

export function toggleSubtask(taskId: string, subtaskId: string) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === taskId);
  if (index !== -1) {
    const task = current[index];
    if (task.subtasks) {
      const subtasks = task.subtasks.map(sub => 
        sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
      );
      const updated = [...current];
      updated[index] = { ...task, subtasks };
      $tasks.set(updated);
      
      const targetSub = subtasks.find(s => s.id === subtaskId);
      if (targetSub) {
        addToast(targetSub.completed ? 'Subtask completed!' : 'Subtask marked incomplete', 'success');
      }
    }
  }
}

let lastDeletedTask: Task | null = null;

export function deleteTask(id: string) {
  const task = $tasks.get().find(t => t.id === id);
  if (task) {
    lastDeletedTask = task;
    $tasks.set($tasks.get().filter(t => t.id !== id));
    addToast(`Deleted task "${task.title}" [UNDO_ACTION]`, 'info');
  }
  
  const editing = $editingTask.get();
  if (editing && editing.id === id) {
    $editingTask.set(null);
  }
}

export function undoDelete() {
  if (lastDeletedTask) {
    const current = $tasks.get();
    if (!current.some(t => t.id === lastDeletedTask!.id)) {
      $tasks.set([...current, lastDeletedTask]);
      addToast(`Restored task "${lastDeletedTask.title}"`, 'success');
    }
    lastDeletedTask = null;
  }
}

export function reorderTasks(activeId: string, overId: string) {
  const current = $tasks.get();
  const activeIndex = current.findIndex(t => t.id === activeId);
  const overIndex = current.findIndex(t => t.id === overId);
  
  if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
    const updated = [...current];
    const [removed] = updated.splice(activeIndex, 1);
    updated.splice(overIndex, 0, removed);
    $tasks.set(updated);
    addToast('Tasks reordered successfully', 'success');
  }
}

export function shiftTask(id: string, direction: 'up' | 'down') {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index === -1) return;
  
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex >= 0 && targetIndex < current.length) {
    const updated = [...current];
    const [removed] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, removed);
    $tasks.set(updated);
    addToast(`Task moved ${direction}`, 'success');
  }
}

export function toggleComplete(id: string) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index !== -1) {
    const updated = [...current];
    const newCompleted = !updated[index].completed;
    updated[index] = { ...updated[index], completed: newCompleted };
    $tasks.set(updated);
    addToast(newCompleted ? 'Task completed!' : 'Task marked incomplete', 'success');
  }
}

export function toggleStar(id: string) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index !== -1) {
    const updated = [...current];
    const newStarred = !updated[index].starred;
    updated[index] = { ...updated[index], starred: newStarred };
    $tasks.set(updated);
    addToast(newStarred ? 'Task starred!' : 'Removed star', 'success');
  }
}

export function importTasks(imported: any[]) {
  if (!Array.isArray(imported)) {
    addToast('Import failed: invalid data structure', 'error');
    return false;
  }
  
  const validated: Task[] = [];
  for (const item of imported) {
    if (
      item &&
      typeof item.title === 'string' &&
      typeof item.startDate === 'string' &&
      typeof item.dueDate === 'string'
    ) {
      let validatedSubtasks: Subtask[] | undefined = undefined;
      if (Array.isArray(item.subtasks)) {
        validatedSubtasks = [];
        for (const sub of item.subtasks) {
          if (
            sub &&
            typeof sub.id === 'string' &&
            typeof sub.title === 'string' &&
            typeof sub.completed === 'boolean'
          ) {
            validatedSubtasks.push({
              id: sub.id,
              title: sub.title,
              completed: sub.completed,
            });
          }
        }
      }

      validated.push({
        id: item.id || 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
        title: item.title,
        description: item.description || '',
        startDate: item.startDate,
        dueDate: item.dueDate,
        category: ['work', 'personal', 'travel', 'shopping', 'health', 'finance'].includes(item.category) ? item.category : 'work',
        priority: ['low', 'medium', 'high'].includes(item.priority) ? item.priority : 'medium',
        completed: !!item.completed,
        starred: !!item.starred,
        subtasks: validatedSubtasks,
      });
    }
  }
  
  if (validated.length === 0) {
    addToast('No valid tasks found in file', 'error');
    return false;
  }
  
  const currentTasks = $tasks.get();
  const merged = [...currentTasks];
  let newCount = 0;
  let updateCount = 0;
  
  for (const t of validated) {
    const idx = merged.findIndex(existing => existing.id === t.id);
    if (idx !== -1) {
      merged[idx] = t;
      updateCount++;
    } else {
      merged.push(t);
      newCount++;
    }
  }
  
  $tasks.set(merged);
  addToast(`Imported ${newCount} new and ${updateCount} updated tasks`, 'success');
  return true;
}

export function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
  const nextFilters = {
    ...$filters.get(),
    [key]: value,
  };
  $filters.set(nextFilters);

  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    if (value && value !== 'all') {
      url.searchParams.set(key, String(value));
    } else {
      url.searchParams.delete(key);
    }
    window.history.replaceState({}, '', url.toString());
  }
}

export function resetFilters() {
  $filters.set({
    status: 'all',
    category: 'all',
    priority: 'all',
    searchQuery: '',
  });

  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    url.searchParams.delete('status');
    url.searchParams.delete('category');
    url.searchParams.delete('priority');
    url.searchParams.delete('searchQuery');
    window.history.replaceState({}, '', url.toString());
  }
}

export function startEditing(task: Task) {
  $editingTask.set(task);
}

export function cancelEditing() {
  $editingTask.set(null);
}

// Computations
export const $filteredTasks = computed([$tasks, $filters], (tasks, filters) => {
  const filtered = tasks.filter(task => {
    // 1. Status Filter
    if (filters.status === 'starred' && !task.starred) return false;
    if (filters.status === 'completed' && !task.completed) return false;
    if (filters.status === 'active' && task.completed) return false;

    // 2. Category Filter
    if (filters.category !== 'all' && task.category !== filters.category) return false;

    // 3. Priority Filter
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;

    // 4. Search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDesc = task.description?.toLowerCase().includes(query) ?? false;
      if (!matchesTitle && !matchesDesc) return false;
    }

    return true;
  });

  // Sort: Starred first, then incomplete first, then by due date
  return filtered.sort((a, b) => {
    if (a.starred && !b.starred) return -1;
    if (!a.starred && b.starred) return 1;
    if (!a.completed && b.completed) return -1;
    if (a.completed && !b.completed) return 1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
});

export const $taskStats = computed($tasks, (tasks) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const active = total - completed;
  const starred = tasks.filter(t => t.starred).length;

  let score = 0;
  let percentage = 0;
  if (total > 0) {
    let completionPoints = 0;
    for (const t of tasks) {
      if (t.subtasks && t.subtasks.length > 0) {
        const subCompleted = t.subtasks.filter(sub => sub.completed).length;
        completionPoints += (subCompleted / t.subtasks.length);
      } else {
        completionPoints += (t.completed ? 1 : 0);
      }
    }
    percentage = Math.round((completionPoints / total) * 100);
    score = Math.round((5 * (completionPoints / total)) * 100) / 100;
  }

  return {
    total,
    completed,
    active,
    starred,
    percentage,
    score,
  };
});
