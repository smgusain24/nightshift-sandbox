/** Formats integer cents as a money string, e.g. 123456 -> "$1234.56", -50 -> "-$0.50". */
export function formatCents(cents: number, currencySymbol = '$'): string {
  if (!Number.isInteger(cents)) {
    throw new TypeError('cents must be an integer');
  }
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const fraction = String(abs % 100).padStart(2, '0');
  return `${sign}${currencySymbol}${whole}.${fraction}`;
}
