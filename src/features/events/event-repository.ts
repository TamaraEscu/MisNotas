import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeEvents, type Event } from './event';
export interface EventRepository {
  load(): Promise<Event[]>;
  save(events: Event[]): Promise<void>;
}
const storageKey = 'miseventos.events.v1';
const legacyStorageKey = 'misnotas.tasks.v1';
export const eventRepository: EventRepository = {
  async load() {
    const events = decodeEvents(await AsyncStorage.getItem(storageKey));
    await AsyncStorage.removeItem(legacyStorageKey);
    return events;
  },
  async save(events) { await AsyncStorage.setItem(storageKey, JSON.stringify(events)); },
};
