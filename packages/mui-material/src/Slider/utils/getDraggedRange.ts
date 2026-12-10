import clamp from '@mui/utils/clamp';
import addDecimalValues from './addDecimalValues';
import roundValueToStep from './roundValueToStep';

/**
 * Moves the range by `delta` within `[min, max]`, keeping its width.
 * Snaps to whole steps, rounded like a thumb drag, or to a pair of marks.
 * Between two equally close pairs of marks, the higher one wins.
 */
export default function getDraggedRange(
  [lower, upper]: readonly [number, number],
  delta: number,
  min: number,
  max: number,
  stepOrMarks: number | readonly number[],
): [number, number] {
  const minOffset = addDecimalValues(min, -lower);
  const maxOffset = addDecimalValues(max, -upper);
  const boundedDelta = clamp(delta, minOffset, maxOffset);

  if (typeof stepOrMarks === 'number') {
    const step = stepOrMarks;
    let offset = roundValueToStep(boundedDelta, step, 0);
    // Rounding up or down can go half a step past a bound.
    if (offset > maxOffset) {
      offset = addDecimalValues(offset, -step);
    } else if (offset < minOffset) {
      offset = addDecimalValues(offset, step);
    }
    return [addDecimalValues(lower, offset), addDecimalValues(upper, offset)];
  }

  const width = addDecimalValues(upper, -lower);
  const target = addDecimalValues(lower, boundedDelta);
  // Marks built with float math, like `i * 0.1`, can be off by a rounding error.
  const tolerance = (max - min) * 1e-9;
  // Irregular marks may have no other pair with this width.
  let closest: [number, number] = [lower, upper];
  let closestDistance = Math.abs(boundedDelta);
  for (const start of stepOrMarks) {
    const end = stepOrMarks.find((mark) => Math.abs(mark - start - width) <= tolerance);
    if (end === undefined || start < min || end > max) {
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
