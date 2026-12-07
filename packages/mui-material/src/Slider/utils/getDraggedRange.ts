import clamp from '@mui/utils/clamp';
import addDecimalValues from './addDecimalValues';
import getDecimalPrecision from './getDecimalPrecision';

/**
 * Returns the endpoints of a dragged range, preserving its width within `[min, max]`.
 * Pass the ordered endpoints captured on press and the total pointer displacement
 * (`delta`) since that press, measured in slider value units.
 *
 * A numeric step snaps the displacement to a whole number of steps. With a set of
 * marks, a move requires both endpoints to land on marks. Ties favor the higher range.
 */
export default function getDraggedRange(
  [lower, upper]: readonly [number, number],
  delta: number,
  min: number,
  max: number,
  stepOrMarks: number | ReadonlySet<number>,
): [number, number] {
  // The lower thumb limits travel toward min, and the upper thumb limits travel toward max.
  const minOffset = addDecimalValues(min, -lower);
  const maxOffset = addDecimalValues(max, -upper);
  const boundedDelta = clamp(delta, minOffset, maxOffset);

  if (typeof stepOrMarks === 'number') {
    const step = stepOrMarks;
    const stepsBelow = Math.floor(boundedDelta / step);
    const below = Number((stepsBelow * step).toFixed(getDecimalPrecision(step)));
    const above = addDecimalValues(below, step);
    // At a decimal half-step, division such as 0.15 / 0.1 can fall just below 1.5.
    // Compare in value units and choose the nearest step that fits within the bounds.
    const midpoint = addDecimalValues(below, step / 2);
    const useAbove = below < minOffset || (above <= maxOffset && boundedDelta >= midpoint);
    const offset = useAbove ? above : below;
    return [addDecimalValues(lower, offset), addDecimalValues(upper, offset)];
  }

  const width = addDecimalValues(upper, -lower);
  const target = addDecimalValues(lower, boundedDelta);
  // Keep the starting range as a candidate. Irregular marks may offer no other pair this width.
  let closest: [number, number] = [lower, upper];
  let closestDistance = Math.abs(boundedDelta);
  for (const start of stepOrMarks) {
    const end = addDecimalValues(start, width);
    if (start < min || end > max || !stepOrMarks.has(end)) {
      continue;
    }
    const distance = Math.abs(addDecimalValues(start, -target));
    if (distance < closestDistance || (distance === closestDistance && start > closest[0])) {
      closest = [start, end];
      closestDistance = distance;
    }
  }
  return closest;
}
