import getDecimalPrecision from './getDecimalPrecision';

export default function addDecimalValues(a: number, b: number) {
  const precision = Math.max(getDecimalPrecision(a), getDecimalPrecision(b));
  return Number((a + b).toFixed(precision));
}
