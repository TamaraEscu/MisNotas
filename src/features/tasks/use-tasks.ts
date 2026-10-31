import { useCallback, useEffect, useRef, useState } from 'react';
import type { Task } from './task';
import { taskRepository, type TaskRepository } from './task-repository';
export function useTasks(repository: TaskRepository = taskRepository) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<Task[]>([]);
  const busy = useRef(false);
  const load = useCallback(() => {
    return repository.load().then(stored => {
      setError(null);
      current.current = stored;
      setTasks(stored);
    }).catch(() => {
      setError('No se pudieron cargar tus tareas. Vuelve a intentarlo.');
    }).finally(() => { setLoading(false); });
  }, [repository]);
  useEffect(() => { void load(); }, [load]);
  async function change(transform: (previous: Task[]) => Task[]): Promise<boolean> {
    if (busy.current || loading || error) return false;
    busy.current = true;
    setSaving(true);
    try {
      const next = transform(current.current);
      await repository.save(next);
      current.current = next;
      setTasks(next);
      return true;
    } finally { busy.current = false; setSaving(false); }
  }
  function reload() {
    setLoading(true);
    return load();
  }
  return { tasks, loading, saving, error, reload, change };
}
