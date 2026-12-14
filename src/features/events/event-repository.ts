
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeEvents, type Event } from './event';

export interface EventRepository {
  load(): Promise<Event[]>;
  save(events: Event[]): Promise<void>;
}

export function createEventRepository(userId: string): EventRepository {

  const storageKey = `miseventos.events.v1.${userId}`;

  return {

    async load() {
      const stored = await AsyncStorage.getItem(storageKey);
      return decodeEvents(stored);
    },

    async save(events) {
      await AsyncStorage.setItem(
        storageKey,
        JSON.stringify(events)
      );
    }

  };
}
