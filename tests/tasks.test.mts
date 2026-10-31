import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createTask, updateTask, selectTasks, decodeTasks } from '../src/features/tasks/task.ts';

test('creates a pending task with trimmed text', () => {
  assert.deepEqual(createTask('a', '  Comprar pan  ', ' Integral '), {
    id: 'a', title: 'Comprar pan', notes: 'Integral', completed: false,
  });
});

test('rejects blank or overly long titles', () => {
  assert.throws(() => createTask('a', '  '));
  assert.throws(() => createTask('a', 'x'.repeat(121)));
});

test('editing preserves identity and completion without mutating the original', () => {
  const original = { ...createTask('a', 'Original'), completed: true };
  assert.deepEqual(updateTask(original, 'Nuevo', 'Detalle'), {
    id: 'a', title: 'Nuevo', notes: 'Detalle', completed: true,
  });
  assert.equal(original.title, 'Original');
});

test('filters by completion and searches titles and notes ignoring accents', () => {
  const tasks = [createTask('a', 'Café'), { ...createTask('b', 'Leer', 'Edición nueva'), completed: true }];
  assert.equal(selectTasks(tasks, 'pending', 'cafe')[0]?.id, 'a');
  assert.equal(selectTasks(tasks, 'completed', 'edicion')[0]?.id, 'b');
  assert.equal(selectTasks(tasks, 'pending', 'leer').length, 0);
});

test('validates stored data instead of silently replacing corrupt tasks', () => {
  assert.deepEqual(decodeTasks(null), []);
  const tasks = [createTask('a', 'Leer')];
  assert.deepEqual(decodeTasks(JSON.stringify(tasks)), tasks);
  for (const value of ['{}', '[null]', '[{"id":"a"}]', 'invalid']) {
    assert.throws(() => decodeTasks(value));
  }
  assert.throws(() => decodeTasks(JSON.stringify([...tasks, ...tasks])));
});
