import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotals, type PricingRules } from '../src/orderTotal.ts';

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

test('applies a percentage coupon on top of the bulk discount', () => {
  const totals = calculateTotals([{ sku: 'pen', unitPriceCents: 1000, quantity: 10 }], {
    ...rules,
    coupon: { percent: 10, minSubtotalCents: 2000 },
  });
  // 10000 - 5% bulk (500) = 9500, then 10% coupon (950)
  assert.equal(totals.discountCents, 1450);
  assert.equal(totals.totalCents, 8550 + 855);
});

test('ignores the coupon below its minimum subtotal', () => {
  const totals = calculateTotals([{ sku: 'mug', unitPriceCents: 1200, quantity: 1 }], {
    ...rules,
    coupon: { percent: 10, minSubtotalCents: 2000 },
  });
  assert.equal(totals.discountCents, 0);
});
