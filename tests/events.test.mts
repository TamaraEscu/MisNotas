import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createEvent, updateEvent, selectEvents, decodeEvents } from '../src/features/events/event.ts';

const photo = '123-abc.jpg';
const location = { latitude: -33.45, longitude: -70.66 };

test('creates a pending event with a photo and device location', () => {
  assert.deepEqual(createEvent('a', '  Calle dañada  ', ' Bache ', photo, location), {
    id: 'a', title: 'Calle dañada', description: 'Bache', completed: false, photo, location,
  });
});

test('rejects invalid titles, missing photos and invalid coordinates', () => {
  assert.throws(() => createEvent('a', '  ', '', photo, location), /título/);
  assert.throws(() => createEvent('a', 'x'.repeat(121), '', photo, location), /título/);
  assert.throws(() => createEvent('a', 'Paradero', '', '', location), /foto/);
  for (const coords of [{ latitude: NaN, longitude: 0 }, { latitude: 91, longitude: 0 }, { latitude: 0, longitude: 181 }]) {
    assert.throws(() => createEvent('a', 'Paradero', '', photo, coords), /ubicación/);
  }
  assert.doesNotThrow(() => createEvent('a', 'Paradero', '', photo, { latitude: 0, longitude: 0 }));
});

test('editing preserves the original evidence, identity and completion', () => {
  const original = { ...createEvent('a', 'Original', '', photo, location), completed: true };
  assert.deepEqual(updateEvent(original, 'Nuevo', 'Detalle'), {
    id: 'a', title: 'Nuevo', description: 'Detalle', completed: true, photo, location,
  });
  assert.equal(original.title, 'Original');
});

test('filters and searches titles and descriptions without accents', () => {
  const events = [
    createEvent('a', 'Semáforo', '', photo, location),
    { ...createEvent('b', 'Paradero', 'Luminaria dañada', photo, location), completed: true },
  ];
  assert.equal(selectEvents(events, 'pending', 'semaforo')[0]?.id, 'a');
  assert.equal(selectEvents(events, 'completed', 'danada')[0]?.id, 'b');
  assert.equal(selectEvents(events, 'pending', 'paradero').length, 0);
});

test('rejects corrupt or incomplete persisted events', () => {
  assert.deepEqual(decodeEvents(null), []);
  const event = createEvent('a', 'Paradero', '', photo, location);
  assert.deepEqual(decodeEvents(JSON.stringify([event])), [event]);
  for (const value of ['{}', '[null]', 'invalid', JSON.stringify([{ ...event, location: null }]), JSON.stringify([event, event])]) {
    assert.throws(() => decodeEvents(value));
  }
});
