import { atom, computed } from 'nanostores';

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
}

export interface Filters {
  status: 'all' | 'starred' | 'completed' | 'active';
  category: string;
  priority: string;
  searchQuery: string;
}

// Global Stores
export const $tasks = atom<Task[]>([]);
export const $filters = atom<Filters>({
  status: 'all',
  category: 'all',
  priority: 'all',
  searchQuery: '',
});
export const $editingTask = atom<Task | null>(null);

// Sync changes to localStorage in the client browser
if (typeof window !== 'undefined') {
  $tasks.listen((tasks) => {
    localStorage.setItem('tasknest_tasks', JSON.stringify(tasks));
  });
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
}

export function updateTask(id: string, updatedFields: Partial<Omit<Task, 'id'>>) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index !== -1) {
    const updated = [...current];
    updated[index] = { ...updated[index], ...updatedFields } as Task;
    $tasks.set(updated);
  }
  // Reset edit task indicator
  const editing = $editingTask.get();
  if (editing && editing.id === id) {
    $editingTask.set(null);
  }
}

export function deleteTask(id: string) {
  $tasks.set($tasks.get().filter(t => t.id !== id));
  const editing = $editingTask.get();
  if (editing && editing.id === id) {
    $editingTask.set(null);
  }
}

export function toggleComplete(id: string) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index !== -1) {
    const updated = [...current];
    updated[index] = { ...updated[index], completed: !updated[index].completed };
    $tasks.set(updated);
  }
}

export function toggleStar(id: string) {
  const current = $tasks.get();
  const index = current.findIndex(t => t.id === id);
  if (index !== -1) {
    const updated = [...current];
    updated[index] = { ...updated[index], starred: !updated[index].starred };
    $tasks.set(updated);
  }
}

export function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
  $filters.set({
    ...$filters.get(),
    [key]: value,
  });
}

export function resetFilters() {
  $filters.set({
    status: 'all',
    category: 'all',
    priority: 'all',
    searchQuery: '',
  });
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

  let score = 5.0;
  let percentage = 0;
  if (total > 0) {
    percentage = Math.round((completed / total) * 100);
    score = 5 * (completed / total);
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
