export type Task = { id: string; title: string; notes: string; completed: boolean };
export type TaskFilter = 'all' | 'pending' | 'completed';

export function createTask(id: string, title: string, notes = ''): Task {
  const cleanTitle = title.trim();
  if (!cleanTitle || cleanTitle.length > 120) throw new Error('Escribe un título de hasta 120 caracteres.');
  if (notes.trim().length > 2000) throw new Error('La nota puede tener hasta 2000 caracteres.');
  return { id, title: cleanTitle, notes: notes.trim(), completed: false };
}
export function updateTask(task: Task, title: string, notes: string): Task {
  return { ...createTask(task.id, title, notes), completed: task.completed };
}
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
export function selectTasks(tasks: Task[], filter: TaskFilter, query: string): Task[] {
  return tasks.filter(task => (filter === 'all' || task.completed === (filter === 'completed')) &&
    normalize(`${task.title} ${task.notes}`).includes(normalize(query.trim())));
}
export function decodeTasks(raw: string | null): Task[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error('Invalid task data');
  const ids = new Set<string>();
  for (const task of data) {
    if (!task || typeof task.id !== 'string' || !task.id || ids.has(task.id) || typeof task.title !== 'string' ||
      typeof task.notes !== 'string' || typeof task.completed !== 'boolean') throw new Error('Invalid task data');
    createTask(task.id, task.title, task.notes);
    ids.add(task.id);
  }
  return data;
}
