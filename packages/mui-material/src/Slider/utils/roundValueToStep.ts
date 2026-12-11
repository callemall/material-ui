import getDecimalPrecision from './getDecimalPrecision';

/** Rounds a value to the nearest point on the step grid that starts at `min`. */
export default function roundValueToStep(value: number, step: number, min: number) {
  const nearest = Math.round((value - min) / step) * step + min;
  // The step grid starts at `min`, so keep the decimals of both.
  const precision = Math.max(getDecimalPrecision(step), getDecimalPrecision(min));
  return Number(nearest.toFixed(precision));
}
