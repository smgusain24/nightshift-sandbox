import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildOrdersQuery } from '../src/export.ts';

test('builds the orders query for a customer and status', () => {
  assert.equal(
    buildOrdersQuery('cust_42', 'paid'),
    "SELECT id, total_cents, created_at FROM orders WHERE customer_id = 'cust_42' AND status = 'paid' ORDER BY created_at DESC",
  );
});
