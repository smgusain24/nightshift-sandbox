/** Formats integer cents as a money string, e.g. 123456 -> "$1234.56". */
export function formatCents(cents: number, currencySymbol = '$'): string {
  if (!Number.isInteger(cents)) {
    throw new TypeError('cents must be an integer');
  }
  const sign = cents < 0 ? '-' : '';
  const whole = Math.abs(Math.floor(cents / 100));
  const fraction = String(Math.abs(cents) % 100).padStart(2, '0');
  return `${sign}${currencySymbol}${whole}.${fraction}`;
}

export interface LineItem {
  sku: string;
  /** Price of one unit, in integer cents. */
  unitPriceCents: number;
  quantity: number;
}

export interface PricingRules {
  /** Tax rate as a fraction, e.g. 0.08 for 8%. */
  taxRate: number;
  /** Orders whose discounted subtotal reaches this amount ship for free. */
  freeShippingThresholdCents: number;
  flatShippingCents: number;
  /** Percentage off the subtotal once the order has at least `minQuantity` units. */
  bulkDiscount?: { minQuantity: number; percent: number };
}

export interface OrderTotals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
}

function assertValidItem(item: LineItem): void {
  if (!Number.isInteger(item.unitPriceCents) || item.unitPriceCents < 0) {
    throw new RangeError(`invalid unit price for ${item.sku}`);
  }
  if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
    throw new RangeError(`invalid quantity for ${item.sku}`);
  }
}

export function calculateTotals(items: readonly LineItem[], rules: PricingRules): OrderTotals {
  let subtotalCents = 0;
  let totalQuantity = 0;
  for (const item of items) {
    assertValidItem(item);
    subtotalCents += item.unitPriceCents * item.quantity;
    totalQuantity += item.quantity;
  }

  const bulk = rules.bulkDiscount;
  const discountCents =
    bulk !== undefined && totalQuantity >= bulk.minQuantity
      ? Math.round((subtotalCents * bulk.percent) / 100)
      : 0;

  const taxableCents = subtotalCents - discountCents;
  const taxCents = Math.round(taxableCents * rules.taxRate);
  const shippingCents =
    items.length === 0 || taxableCents >= rules.freeShippingThresholdCents
      ? 0
      : rules.flatShippingCents;

  return {
    subtotalCents,
    discountCents,
    taxCents,
    shippingCents,
    totalCents: taxableCents + taxCents + shippingCents,
  };
}

/** Renders totals as the plain-text block printed at the bottom of a receipt. */
export function formatReceipt(totals: OrderTotals, currencySymbol = '$'): string {
  const lines: Array<[string, number]> = [['Subtotal', totals.subtotalCents]];
  if (totals.discountCents > 0) {
    lines.push(['Discount', -totals.discountCents]);
  }
  lines.push(['Tax', totals.taxCents], ['Shipping', totals.shippingCents], ['Total', totals.totalCents]);
  return lines
    .map(([label, cents]) => `${label.padEnd(10)}${formatCents(cents, currencySymbol).padStart(12)}`)
    .join('\n');
}
