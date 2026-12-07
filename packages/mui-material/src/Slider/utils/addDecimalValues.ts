import getDecimalPrecision from './getDecimalPrecision';

/** Adds two slider values, rounding the sum to the greater of their decimal precisions. */
export default function addDecimalValues(a: number, b: number) {
  const precision = Math.max(getDecimalPrecision(a), getDecimalPrecision(b));
  return Number((a + b).toFixed(precision));
}
