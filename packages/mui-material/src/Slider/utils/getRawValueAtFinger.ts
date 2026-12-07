import type { Axis } from '../useSlider.types';
import percentToValue from './percentToValue';

/**
 * Converts viewport coordinates to an unsnapped slider value using the element's current bounds.
 * A pointer outside the slider can produce a value beyond `min` or `max`.
 * Returns `null` when the slider has zero length along the active axis.
 */
export default function getRawValueAtFinger(
  finger: { x: number; y: number },
  slider: Element,
  axis: Axis,
  min: number,
  max: number,
) {
  const { width, height, bottom, left } = slider.getBoundingClientRect();
  const length = axis === 'vertical' ? height : width;
  if (length === 0) {
    return null;
  }

  const offset = axis === 'vertical' ? bottom - finger.y : finger.x - left;
  const percent = offset / length;
  return percentToValue(axis === 'horizontal-reverse' ? 1 - percent : percent, min, max);
}
