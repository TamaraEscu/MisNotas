import { useCallback, useEffect, useRef, useState } from 'react';
import type { Event } from './event';
import { eventRepository, type EventRepository } from './event-repository';
export function useEvents(repository: EventRepository = eventRepository) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<Event[]>([]);
  const busy = useRef(false);
  const load = useCallback(() => {
    return repository.load().then(stored => {
      setError(null);
      current.current = stored;
      setEvents(stored);
    }).catch(() => {
      setError('No se pudieron cargar tus eventos. Vuelve a intentarlo.');
    }).finally(() => { setLoading(false); });
  }, [repository]);
  useEffect(() => { void load(); }, [load]);
  async function change(transform: (previous: Event[]) => Event[]): Promise<boolean> {
    if (busy.current || loading || error) return false;
    busy.current = true;
    setSaving(true);
    try {
      const next = transform(current.current);
      await repository.save(next);
      current.current = next;
      setEvents(next);
      return true;
    } finally { busy.current = false; setSaving(false); }
  }
  function reload() {
    setLoading(true);
    return load();
  }
  return { events, loading, saving, error, reload, change };
}
