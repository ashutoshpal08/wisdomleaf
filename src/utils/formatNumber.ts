/**
 * Formats a number with two decimal places (en locale), e.g. 1234.5 → "1,234.50".
 * Required by the interview brief — use this for every revenue display.
 */
export const formatNumber = (number: number): string =>
  new Intl.NumberFormat("en", { minimumFractionDigits: 2 }).format(number);
