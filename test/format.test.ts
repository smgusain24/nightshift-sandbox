import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatCents } from '../src/format.ts';

test('formats positive amounts', () => {
  assert.equal(formatCents(123456), '$1234.56');
  assert.equal(formatCents(5), '$0.05');
});

test('formats negative amounts (refunds)', () => {
  assert.equal(formatCents(-50), '-$0.50');
  assert.equal(formatCents(-1234), '-$12.34');
});

test('supports other currency symbols', () => {
  assert.equal(formatCents(999, '€'), '€9.99');
});

test('rejects fractional cents', () => {
  assert.throws(() => formatCents(1.5), TypeError);
});
