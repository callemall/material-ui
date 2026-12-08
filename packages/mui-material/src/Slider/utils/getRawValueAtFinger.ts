import type { Axis } from '../useSlider.types';

/** Returns the unsnapped value, which can be beyond `min` or `max`. */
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
