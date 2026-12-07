import addDecimalValues from './addDecimalValues';

export default function getNewValue(
  currentValue: number,
  step: number,
  direction: 1 | -1,
  min: number,
  max: number,
): number {
  const newValue = addDecimalValues(currentValue, direction * step);
  return direction === 1 ? Math.min(newValue, max) : Math.max(newValue, min);
}
