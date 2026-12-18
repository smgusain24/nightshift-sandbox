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

test('lists live entries in insertion order', () => {
  let time = 0;
  const store = new MemoryStore<number>({ now: () => time });
  store.set('a', 1);
  store.set('b', 2, 100);
  store.set('c', 3);
  assert.deepEqual(store.list(), [
    ['a', 1],
    ['b', 2],
    ['c', 3],
  ]);
  time = 100;
  assert.deepEqual(store.list(), [
    ['a', 1],
    ['c', 3],
  ]);
  assert.deepEqual(store.list(5), []);
});

test('reports remaining TTL', () => {
  let time = 0;
  const store = new MemoryStore<string>({ now: () => time });
  store.set('token', 't', 1000);
  store.set('config', 'c');
  time = 250;
  assert.equal(store.ttlRemaining('token'), 750);
  assert.equal(store.ttlRemaining('config'), undefined);
});
