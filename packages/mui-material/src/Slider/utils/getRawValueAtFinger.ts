import type { Axis } from '../useSlider.types';

/**
 * Converts viewport coordinates to an unsnapped slider value using the element's current bounds.
 * A pointer outside the slider can produce a value beyond `min` or `max`.
 */
export default function getRawValueAtFinger(
  finger: { x: number; y: number },
  slider: Element,
  axis: Axis,
  min: number,
  max: number,
) {
  const { width, height, bottom, left } = slider.getBoundingClientRect();
  const percent = axis === 'vertical' ? (bottom - finger.y) / height : (finger.x - left) / width;
  return (max - min) * (axis === 'horizontal-reverse' ? 1 - percent : percent) + min;
}
