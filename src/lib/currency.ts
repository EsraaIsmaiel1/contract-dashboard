export const CURRENCIES = {
  usd: 'USD ($)',
  eur: 'EUR (€)',
  gbp: 'GBP (£)',
  jpy: 'JPY (¥)',
} as const;

export type Currency = keyof typeof CURRENCIES;

/** Labels a stored value with the company currency. Nothing is converted. */
export function formatCurrency(
  value: number,
  currency: Currency = 'usd',
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    ...options,
  }).format(value);
}

/** The bare symbol, for input adornments. */
export function currencySymbol(currency: Currency = 'usd') {
  return formatCurrency(0, currency).replace(/[\d.,\s]/g, '');
}
