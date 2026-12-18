import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucket } from '../src/rateLimiter.ts';

function fakeClock(start = 0) {
  let time = start;
  return {
    now: () => time,
    advance: (ms: number) => {
      time += ms;
    },
  };
}

test('starts full and drains', () => {
  const clock = fakeClock();
  const bucket = new TokenBucket({ capacity: 3, refillPerSecond: 1, now: clock.now });
  assert.equal(bucket.available(), 3);
  assert.equal(bucket.tryRemove(), true);
  assert.equal(bucket.tryRemove(2), true);
  assert.equal(bucket.tryRemove(), false);
});

test('refills over time but never above capacity', () => {
  const clock = fakeClock();
  const bucket = new TokenBucket({ capacity: 2, refillPerSecond: 2, now: clock.now });
  bucket.tryRemove(2);
  clock.advance(500);
  assert.equal(bucket.available(), 1);
  clock.advance(10_000);
  assert.equal(bucket.available(), 2);
});

test('rejects invalid options', () => {
  assert.throws(() => new TokenBucket({ capacity: 0, refillPerSecond: 1 }), RangeError);
  assert.throws(() => new TokenBucket({ capacity: 1, refillPerSecond: -1 }), RangeError);
});
