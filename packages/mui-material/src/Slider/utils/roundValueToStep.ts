import getDecimalPrecision from './getDecimalPrecision';

export default function roundValueToStep(value: number, step: number, min: number) {
  const nearest = Math.round((value - min) / step) * step + min;
  // The step grid starts at `min`, so keep the decimals of both.
  const precision = Math.max(getDecimalPrecision(step), getDecimalPrecision(min));
  return Number(nearest.toFixed(precision));
}
