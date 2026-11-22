export type EventLocation = { latitude: number; longitude: number };
export type Event = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  photo: string;
  location: EventLocation;
};
export type EventFilter = 'all' | 'pending' | 'completed';

export function createEvent(id: string, title: string, description: string, photo: string, location: EventLocation): Event {
  const cleanTitle = title.trim();
  if (!cleanTitle || cleanTitle.length > 120) throw new Error('Escribe un título de hasta 120 caracteres.');
  if (description.trim().length > 2000) throw new Error('La descripción puede tener hasta 2000 caracteres.');
  if (typeof photo !== 'string' || !/^[\d]+-[a-z0-9]+\.jpg$/.test(photo)) {
    throw new Error('Toma una foto para registrar el evento.');
  }
  if (!location || !Number.isFinite(location.latitude) || Math.abs(location.latitude) > 90 ||
    !Number.isFinite(location.longitude) || Math.abs(location.longitude) > 180) {
    throw new Error('Se requiere la ubicación del dispositivo.');
  }
  return { id, title: cleanTitle, description: description.trim(), completed: false, photo, location };
}
export function updateEvent(event: Event, title: string, description: string): Event {
  return { ...createEvent(event.id, title, description, event.photo, event.location), completed: event.completed };
}
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
export function selectEvents(events: Event[], filter: EventFilter, query: string): Event[] {
  return events.filter(event => (filter === 'all' || event.completed === (filter === 'completed')) &&
    normalize(`${event.title} ${event.description}`).includes(normalize(query.trim())));
}
export function decodeEvents(raw: string | null): Event[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error('Invalid event data');
  const ids = new Set<string>();
  for (const event of data) {
    if (!event || typeof event.id !== 'string' || !event.id || ids.has(event.id) || typeof event.title !== 'string' ||
      typeof event.description !== 'string' || typeof event.completed !== 'boolean') throw new Error('Invalid event data');
    createEvent(event.id, event.title, event.description, event.photo, event.location);
    ids.add(event.id);
  }
  return data;
}
