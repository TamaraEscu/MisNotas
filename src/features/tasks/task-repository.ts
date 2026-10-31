import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeTasks, type Task } from './task';
export interface TaskRepository {
  load(): Promise<Task[]>;
  save(tasks: Task[]): Promise<void>;
}
const storageKey = 'misnotas.tasks.v1';
export const taskRepository: TaskRepository = {
  async load() { return decodeTasks(await AsyncStorage.getItem(storageKey)); },
  async save(tasks) { await AsyncStorage.setItem(storageKey, JSON.stringify(tasks)); },
};
