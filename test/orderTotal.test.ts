import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotals, formatCents, formatReceipt, type PricingRules } from '../src/orderTotal.ts';

const rules: PricingRules = {
  taxRate: 0.1,
  freeShippingThresholdCents: 5000,
  flatShippingCents: 499,
  bulkDiscount: { minQuantity: 10, percent: 5 },
};

test('adds tax and flat shipping to small orders', () => {
  const totals = calculateTotals([{ sku: 'mug', unitPriceCents: 1200, quantity: 2 }], rules);
  assert.deepEqual(totals, {
    subtotalCents: 2400,
    discountCents: 0,
    taxCents: 240,
    shippingCents: 499,
    totalCents: 3139,
  });
});

test('applies bulk discount and free shipping', () => {
  const totals = calculateTotals([{ sku: 'pen', unitPriceCents: 600, quantity: 10 }], rules);
  assert.equal(totals.discountCents, 300);
  assert.equal(totals.shippingCents, 0);
  assert.equal(totals.totalCents, 5700 + 570);
});

test('empty order costs nothing', () => {
  assert.equal(calculateTotals([], rules).totalCents, 0);
});

test('rejects bad line items', () => {
  assert.throws(() => calculateTotals([{ sku: 'x', unitPriceCents: 1.5, quantity: 1 }], rules), RangeError);
  assert.throws(() => calculateTotals([{ sku: 'x', unitPriceCents: 100, quantity: 0 }], rules), RangeError);
});

test('formats cents', () => {
  assert.equal(formatCents(123456), '$1234.56');
  assert.equal(formatCents(5), '$0.05');
  assert.equal(formatCents(999, '€'), '€9.99');
});

test('formats refunds with a leading minus', () => {
  assert.equal(formatCents(-500), '-$5.00');
});

test('rejects fractional cents', () => {
  assert.throws(() => formatCents(1.5), TypeError);
});

test('renders a receipt block', () => {
  const totals = calculateTotals([{ sku: 'pen', unitPriceCents: 600, quantity: 10 }], rules);
  assert.equal(
    formatReceipt(totals),
    [
      'Subtotal        $60.00',
      'Discount        -$3.00',
      'Tax              $5.70',
      'Shipping         $0.00',
      'Total           $62.70',
    ].join('\n'),
  );
});
