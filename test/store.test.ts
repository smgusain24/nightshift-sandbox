import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MemoryStore } from '../src/store.ts';

test('stores and reads values', () => {
  const store = new MemoryStore<number>();
  store.set('a', 1);
  assert.equal(store.get('a'), 1);
  assert.equal(store.has('a'), true);
  assert.equal(store.get('missing'), undefined);
});

test('expires entries after their TTL', () => {
  let time = 1000;
  const store = new MemoryStore<string>({ now: () => time });
  store.set('session', 'abc', 500);
  store.set('forever', 'x');
  time += 499;
  assert.equal(store.get('session'), 'abc');
  time += 1;
  assert.equal(store.get('session'), undefined);
  assert.equal(store.size, 1);
});

test('deletes entries', () => {
  const store = new MemoryStore<string>();
  store.set('k', 'v');
  assert.equal(store.delete('k'), true);
  assert.equal(store.has('k'), false);
});

test('rejects invalid TTLs', () => {
  const store = new MemoryStore<string>();
  assert.throws(() => store.set('k', 'v', 0), RangeError);
  assert.throws(() => store.set('k', 'v', Number.POSITIVE_INFINITY), RangeError);
});
