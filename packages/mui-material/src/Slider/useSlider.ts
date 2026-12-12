'use client';
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import ownerDocument from '@mui/utils/ownerDocument';
import useControlled from '@mui/utils/useControlled';
import useEnhancedEffect from '@mui/utils/useEnhancedEffect';
import useEventCallback from '@mui/utils/useEventCallback';
import useForkRef from '@mui/utils/useForkRef';
import isFocusVisible from '@mui/utils/isFocusVisible';
import visuallyHidden from '@mui/utils/visuallyHidden';
import clamp from '@mui/utils/clamp';
import extractEventHandlers from '@mui/utils/extractEventHandlers';
import type {
  Mark,
  UseSliderHiddenInputProps,
  UseSliderParameters,
  UseSliderReturnValue,
  UseSliderRootSlotProps,
  UseSliderThumbSlotProps,
} from './useSlider.types';
import type { EventHandlers } from '../utils/types';
import areArraysEqual from '../utils/areArraysEqual';
import contains from '../utils/contains';
import getActiveElement from '../utils/getActiveElement';
import addDecimalValues from './utils/addDecimalValues';
import getDraggedRange from './utils/getDraggedRange';
import getRawValueAtFinger from './utils/getRawValueAtFinger';
import roundValueToStep from './utils/roundValueToStep';

const INTENTIONAL_DRAG_COUNT_THRESHOLD = 2;
// A track press that moves less than this is a tap.
const TRACK_DRAG_THRESHOLD_PX = 4;
const MIN_THUMB_HIT_SIZE_PX = 24;
const EMPTY_MARKS: readonly Mark[] = [];
const EMPTY_OBJ = {};

// Moves are measured from the press, so snapping can't accumulate.
interface RangeDrag {
  startValue: number;
  startRange: [number, number];
  // A controlled parent may not have applied it yet.
  lastRange: [number, number];
  // Null once the pointer moves past the tap threshold.
  tapFinger: { x: number; y: number } | null;
}

function getNewValue(
  currentValue: number,
  step: number,
  direction: 1 | -1,
  min: number,
  max: number,
): number {
  const newValue = addDecimalValues(currentValue, direction * step);
  return direction === 1 ? Math.min(newValue, max) : Math.max(newValue, min);
}

// The value doesn't have to be one of the marks (e.g. a `defaultValue` between two marks),
// so find its neighbour by value rather than by its index in `marksValues`.
function getAdjacentMarkValue(marksValues: number[], value: number, direction: 1 | -1) {
  let adjacentValue: number | undefined;
  for (let i = 0; i < marksValues.length; i += 1) {
    const markValue = marksValues[i];
    if (
      (markValue - value) * direction > 0 &&
      (adjacentValue === undefined || (markValue - adjacentValue) * direction < 0)
    ) {
      adjacentValue = markValue;
    }
  }
  return adjacentValue;
}

function asc(a: number, b: number) {
  return a - b;
}

function findClosest(values: number[], currentValue: number, preferredIndex = -1) {
  const closestValue =
    values.reduce<{ distance: number; index: number } | null>(
      (acc, value: number, index: number) => {
        const distance = Math.abs(currentValue - value);

        if (acc == null || distance <= acc.distance) {
          return {
            distance,
            index,
          };
        }

        return acc;
      },
      null,
    ) ?? (EMPTY_OBJ as { index?: number | undefined });
  const { index: closestIndex } = closestValue;

  if (closestIndex == null) {
    return closestIndex;
  }

  if (preferredIndex >= 0 && values[preferredIndex] === values[closestIndex]) {
    return preferredIndex;
  }

  return closestIndex;
}

function trackFinger(
  event: TouchEvent | PointerEvent | React.PointerEvent,
  touchIdRef: React.RefObject<number | undefined>,
) {
  // The event is TouchEvent
  if (touchIdRef.current != null && (event as TouchEvent).changedTouches) {
    const touchEvent = event as TouchEvent;
    for (let i = 0; i < touchEvent.changedTouches.length; i += 1) {
      const touch = touchEvent.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        return {
          x: touch.clientX,
          y: touch.clientY,
        };
      }
    }

    return false;
  }

  // The event is PointerEvent or MouseEvent
  return {
    x: (event as MouseEvent).clientX,
    y: (event as MouseEvent).clientY,
  };
}

export function valueToPercent(value: number, min: number, max: number) {
  return ((value - min) * 100) / (max - min);
}

function setValueIndex(values: number[], newValue: number, index: number) {
  const output = values.slice();
  output[index] = newValue;
  return output.sort(asc);
}

function focusThumb(
  sliderRef: React.RefObject<HTMLSpanElement | null>,
  activeIndex: number,
  setActive?: ((num: number) => void) | undefined,
  focusVisible?: boolean | undefined,
) {
  const doc = ownerDocument(sliderRef.current);
  const activeElement = getActiveElement(doc);
  if (
    !contains(sliderRef.current, activeElement) ||
    Number(activeElement?.getAttribute('data-index')) !== activeIndex
  ) {
    const input = sliderRef.current?.querySelector(
      `[type="range"][data-index="${activeIndex}"]`,
    ) as HTMLInputElement | null;
    if (input != null) {
      if (focusVisible == null) {
        input.focus({ preventScroll: true });
      } else {
        input.focus({
          preventScroll: true,
          // Prevent pointer-driven focus rings in browsers that support this option.
          // Chrome 144+ supports `focusVisible` in `HTMLElement.focus()` options.
          focusVisible,
          // Cast can be removed once TypeScript >= 6.0 (added `focusVisible` to lib.dom FocusOptions).
        } as FocusOptions & { focusVisible?: boolean | undefined });
      }
    }
  }

  if (setActive) {
    setActive(activeIndex);
  }
}

function areValuesEqual(
  newValue: number | ReadonlyArray<number>,
  oldValue: number | ReadonlyArray<number>,
): boolean {
  if (typeof newValue === 'number' && typeof oldValue === 'number') {
    return newValue === oldValue;
  }
  if (typeof newValue === 'object' && typeof oldValue === 'object') {
    return areArraysEqual(newValue, oldValue);
  }
  return false;
}

const axisProps = {
  horizontal: {
    offset: (percent: number) => ({ left: `${percent}%` }),
    leap: (percent: number) => ({ width: `${percent}%` }),
  },
  'horizontal-reverse': {
    offset: (percent: number) => ({ right: `${percent}%` }),
    leap: (percent: number) => ({ width: `${percent}%` }),
  },
  vertical: {
    offset: (percent: number) => ({ bottom: `${percent}%` }),
    leap: (percent: number) => ({ height: `${percent}%` }),
  },
};

export const Identity = (x: number) => x;

// Uses the thumb's own box, not its larger touch area, so a short range can still be dragged.
// The box grows to at least 24px (WCAG 2.5.8 target size), so small thumbs stay easy to grab.
// A thumb is the parent of a range input, which also matches custom thumb slots.
function isOnThumb(slider: Element, finger: { x: number; y: number }) {
  return Array.from(slider.querySelectorAll('input[type="range"]')).some((input) => {
    const rect = input.parentElement?.getBoundingClientRect();
    if (rect == null) {
      return false;
    }
    const halfWidth = Math.max(rect.width, MIN_THUMB_HIT_SIZE_PX) / 2;
    const halfHeight = Math.max(rect.height, MIN_THUMB_HIT_SIZE_PX) / 2;
    return (
      Math.abs(finger.x - (rect.left + rect.width / 2)) <= halfWidth &&
      Math.abs(finger.y - (rect.top + rect.height / 2)) <= halfHeight
    );
  });
}

export function useSlider(parameters: UseSliderParameters): UseSliderReturnValue {
  const {
    'aria-labelledby': ariaLabelledby,
    defaultValue,
    disabled = false,
    disableSwap = false,
    draggableTrack = false,
    isRtl = false,
    marks: marksProp = false,
    max = 100,
    min = 0,
    name,
    onChange,
    onChangeCommitted,
    orientation = 'horizontal',
    rootRef: ref,
    scale = Identity,
    step = 1,
    shiftStep = 10,
    tabIndex,
    value: valueProp,
  } = parameters;

  const touchIdRef = React.useRef<number | undefined>(undefined);
  const focusFrameRef = React.useRef<number | null>(null);
  // We can't use the :active browser pseudo-classes.
  // - The active state isn't triggered when clicking on the rail.
  // - The active state isn't transferred when inversing a range slider.
  const [active, setActive] = React.useState(-1);
  const [open, setOpen] = React.useState(-1);
  const [dragging, setDragging] = React.useState(false);
  const [draggingRange, setDraggingRange] = React.useState(false);
  const moveCountRef = React.useRef(0);
  // Ref (not state) because setActive() always accompanies updates, providing the re-render.
  const lastUsedThumbIndexRef = React.useRef(-1);
  // Prevents duplicate listener registration when both pointer and touch events fire
  // for the same physical touch interaction.
  const pointerDownHandledRef = React.useRef(false);
  // Tracks which pointer owns the current drag session, so stray pointerup/pointermove
  // events from a second pointer don't interfere.
  const activePointerIdRef = React.useRef<number>(-1);
  const rangeDragRef = React.useRef<RangeDrag | null>(null);
  const cancelFocusFrame = useEventCallback(() => {
    if (focusFrameRef.current != null) {
      cancelAnimationFrame(focusFrameRef.current);
      focusFrameRef.current = null;
    }
  });
  // lastChangedValueRef is updated whenever onChange is triggered.
  const lastChangedValueRef = React.useRef<number | number[] | null>(null);

  const [valueDerived, setValueState] = useControlled({
    controlled: valueProp,
    default: defaultValue ?? min,
    name: 'Slider',
  });

  const handleChange = useEventCallback(
    (event: Event | React.SyntheticEvent, value: number | number[], thumbIndex: number) => {
      // Redefine target to allow name and value to be read.
      // This allows seamless integration with the most popular form libraries.
      // https://github.com/mui/material-ui/issues/13485#issuecomment-676048492
      // Clone the event to not override `target` of the original event.
      const nativeEvent = 'nativeEvent' in event ? event.nativeEvent : event;
      let clonedEvent: Event;
      try {
        clonedEvent = new (nativeEvent.constructor as typeof Event)(
          nativeEvent.type,
          nativeEvent as EventInit,
        );
      } catch {
        // Some event types, e.g. TextEvent, can't be constructed.
        clonedEvent = new Event(nativeEvent.type, nativeEvent);
      }

      Object.defineProperty(clonedEvent, 'target', {
        writable: true,
        value: { value, name },
      });

      lastChangedValueRef.current = value;
      onChange?.(clonedEvent, value, thumbIndex);
    },
  );

  const setThumbValue = (
    event: Event | React.SyntheticEvent,
    newValue: number | number[],
    activeIndex: number,
  ) => {
    lastUsedThumbIndexRef.current = activeIndex;
    setValueState(newValue);
    if (onChange && !areValuesEqual(newValue, valueDerived)) {
      handleChange(event, newValue, activeIndex);
    }
  };

  const range = Array.isArray(valueDerived);
  const values = React.useMemo(() => {
    if (typeof valueDerived === 'number') {
      return [clamp(valueDerived, min, max)];
    }

    if (valueDerived == null) {
      return [min];
    }

    const sortedValues = valueDerived.slice().sort(asc);
    for (let i = 0; i < sortedValues.length; i += 1) {
      const value = sortedValues[i];
      sortedValues[i] = value == null ? min : clamp(value, min, max);
    }

    return sortedValues;
  }, [valueDerived, min, max]);

  const trackDraggable = draggableTrack && values.length === 2;

  const marks = React.useMemo<readonly Mark[]>(() => {
    if (marksProp === true && step != null) {
      // Round to the step grid to avoid floating-point errors, for example 0.1 * 3 = 0.30000000000000004.
      const precision = Math.max(getDecimalPrecision(step), getDecimalPrecision(min));
      const getMarkValue = (index: number) => Number((min + step * index).toFixed(precision));

      let markCount = Math.floor((max - min) / step) + 1;
      // The division can fall just short of an integer, for example 0.7 / 0.1 = 6.999999999999999.
      if (getMarkValue(markCount) <= max) {
        markCount += 1;
      }

      const generatedMarks = new Array<Mark>(markCount);
      for (let i = 0; i < generatedMarks.length; i += 1) {
        generatedMarks[i] = { value: getMarkValue(i) };
      }
      return generatedMarks;
    }

    return Array.isArray(marksProp) ? marksProp : EMPTY_MARKS;
  }, [marksProp, step, min, max]);

  const marksValues = React.useMemo(() => {
    const markValues = new Array<number>(marks.length);
    for (let i = 0; i < marks.length; i += 1) {
      markValues[i] = marks[i].value;
    }
    return markValues;
  }, [marks]);

  const [focusedThumbIndex, setFocusedThumbIndex] = React.useState(-1);

  const sliderRef = React.useRef<HTMLSpanElement>(null);
  const handleRef = useForkRef(ref, sliderRef);

  const createHandleHiddenInputFocus =
    (otherHandlers: EventHandlers) => (event: React.FocusEvent) => {
      const index = Number(event.currentTarget.getAttribute('data-index'));
      if (isFocusVisible(event.target)) {
        setFocusedThumbIndex(index);
      }
      setOpen(index);
      otherHandlers?.onFocus?.(event);
    };
  const createHandleHiddenInputBlur =
    (otherHandlers: EventHandlers) => (event: React.FocusEvent) => {
      if (!isFocusVisible(event.target)) {
        setFocusedThumbIndex(-1);
      }
      setOpen(-1);
      otherHandlers?.onBlur?.(event);
    };

  const changeValue = (event: React.KeyboardEvent | React.ChangeEvent, valueInput: number) => {
    const index = Number(event.currentTarget.getAttribute('data-index'));
    const value = values[index];

    let newValue: number | number[] = valueInput;
    if (marks && step == null) {
      const maxMarksValue = marksValues[marksValues.length - 1];
      if (newValue >= maxMarksValue) {
        newValue = maxMarksValue;
      } else if (newValue <= marksValues[0]) {
        newValue = marksValues[0];
      } else {
        newValue = getAdjacentMarkValue(marksValues, value, newValue < value ? -1 : 1) ?? value;
      }
    }

    newValue = clamp(newValue, min, max);

    if (range) {
      // Bound the new value to the thumb's neighbours.
      if (disableSwap) {
        newValue = clamp(newValue, values[index - 1] ?? -Infinity, values[index + 1] ?? Infinity);
      }

      const previousValue = newValue;
      newValue = setValueIndex(values, newValue, index);

      let activeIndex = index;

      // Potentially swap the index if needed.
      if (!disableSwap) {
        activeIndex = newValue.indexOf(previousValue);
      }

      focusThumb(sliderRef, activeIndex);
    }

    setValueState(newValue);
    setFocusedThumbIndex(index);

    if (onChange && !areValuesEqual(newValue, valueDerived)) {
      handleChange(event, newValue, index);
    }

    if (onChangeCommitted) {
      onChangeCommitted(event, lastChangedValueRef.current ?? newValue);
    }

    lastChangedValueRef.current = null;
  };

  const createHandleHiddenInputKeyDown =
    (otherHandlers: EventHandlers) => (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'PageUp',
          'PageDown',
          'Home',
          'End',
        ].includes(event.key)
      ) {
        event.preventDefault();
        const index = Number(event.currentTarget.getAttribute('data-index'));
        const value = values[index];
        let newValue = null;
        // Keys actions that change the value by more than the most granular `step`
        // value are only applied if the step not `null`.
        // When step is `null`, the `marks` prop is used instead to define valid values.
        if (step != null) {
          const stepSize = event.shiftKey ? shiftStep : step;
          switch (event.key) {
            case 'ArrowUp':
              newValue = getNewValue(value, stepSize, 1, min, max);
              break;
            case 'ArrowRight':
              newValue = getNewValue(value, stepSize, isRtl ? -1 : 1, min, max);
              break;
            case 'ArrowDown':
              newValue = getNewValue(value, stepSize, -1, min, max);
              break;
            case 'ArrowLeft':
              newValue = getNewValue(value, stepSize, isRtl ? 1 : -1, min, max);
              break;
            case 'PageUp':
              newValue = getNewValue(value, shiftStep, 1, min, max);
              break;
            case 'PageDown':
              newValue = getNewValue(value, shiftStep, -1, min, max);
              break;
            case 'Home':
              newValue = min;
              break;
            case 'End':
              newValue = max;
              break;
            default:
              break;
          }
        } else if (marks) {
          const maxMarksValue = marksValues[marksValues.length - 1];
          const currentMarkIndex = marksValues.indexOf(value);

          const decrementKeys = [
            isRtl ? 'ArrowRight' : 'ArrowLeft',
            'ArrowDown',
            'PageDown',
            'Home',
          ];
          const incrementKeys = [isRtl ? 'ArrowLeft' : 'ArrowRight', 'ArrowUp', 'PageUp', 'End'];

          if (decrementKeys.includes(event.key)) {
            if (event.key === 'Home' || currentMarkIndex === 0) {
              newValue = marksValues[0];
            } else {
              newValue = getAdjacentMarkValue(marksValues, value, -1);
            }
          } else if (incrementKeys.includes(event.key)) {
            if (event.key === 'End' || currentMarkIndex === marksValues.length - 1) {
              newValue = maxMarksValue;
            } else {
              newValue = getAdjacentMarkValue(marksValues, value, 1);
            }
          }
        }

        if (newValue != null) {
          changeValue(event, newValue);
        }
      }

      otherHandlers?.onKeyDown?.(event);
    };

  useEnhancedEffect(() => {
    const activeElement = getActiveElement(ownerDocument(sliderRef.current));
    if (disabled && contains(sliderRef.current, activeElement)) {
      // This is necessary because Firefox and Safari will keep focus
      // on a disabled element:
      // https://codesandbox.io/p/sandbox/mui-pr-22247-forked-h151h?file=/src/App.js
      if (activeElement != null && 'blur' in activeElement) {
        (activeElement as HTMLElement).blur();
      }
    }
  }, [disabled]);

  if (disabled && active !== -1) {
    setActive(-1);
  }
  if (disabled && draggingRange) {
    setDraggingRange(false);
  }
  if (disabled && focusedThumbIndex !== -1) {
    setFocusedThumbIndex(-1);
  }

  const createHandleHiddenInputChange =
    (otherHandlers: EventHandlers) => (event: React.ChangeEvent<HTMLInputElement>) => {
      otherHandlers.onChange?.(event);
      // Handles value changes reported through the hidden range input.
      changeValue(event, event.currentTarget.valueAsNumber);
    };

  const previousIndexRef = React.useRef<number>(undefined);
  const axis = isRtl && orientation === 'horizontal' ? 'horizontal-reverse' : orientation;
  const axisCoordinate = orientation === 'vertical' ? 'y' : 'x';

  // Converts finger coordinates to a slider value and determines the active thumb.
  // For range sliders, reads `previousIndexRef.current` to decide which thumb is active:
  //   -1 = initial press → find closest thumb
  //   ≥0 = drag in progress → keep same thumb
  // Callers must reset `previousIndexRef.current = -1` before calling on a new interaction.
  const getValueAtFinger = (finger: { x: number; y: number }) => {
    const slider = sliderRef.current;
    if (!slider) {
      return null;
    }

    const rawValue = getRawValueAtFinger(finger, slider, axis, min, max);

    let newValue: number | number[];
    if (step) {
      newValue = roundValueToStep(rawValue, step, min);
    } else {
      const closestIndex = findClosest(marksValues, rawValue);
      newValue = marksValues[closestIndex!];
    }

    newValue = clamp(newValue, min, max);
    let activeIndex = 0;

    if (range) {
      const isDragging = previousIndexRef.current !== -1;
      activeIndex = isDragging
        ? previousIndexRef.current!
        : findClosest(values, newValue, lastUsedThumbIndexRef.current)!;

      // Bound the new value to the thumb's neighbours.
      if (disableSwap) {
        newValue = clamp(
          newValue,
          values[activeIndex - 1] ?? -Infinity,
          values[activeIndex + 1] ?? Infinity,
        );
      }

      const previousValue = newValue;
      newValue = setValueIndex(values, newValue, activeIndex);

      // Potentially swap the index if needed.
      if (!(disableSwap && isDragging)) {
        activeIndex = newValue.indexOf(previousValue);
        previousIndexRef.current = activeIndex;
      }
    }

    return { rawValue, newValue, activeIndex };
  };

  const isPendingTap = (drag: RangeDrag, finger: { x: number; y: number }) =>
    drag.tapFinger != null &&
    Math.abs(finger[axisCoordinate] - drag.tapFinger[axisCoordinate]) <= TRACK_DRAG_THRESHOLD_PX;

  const getRangeAtFinger = (drag: RangeDrag, finger: { x: number; y: number }) => {
    const slider = sliderRef.current;
    if (!slider) {
      return null;
    }
    const rawValue = getRawValueAtFinger(finger, slider, axis, min, max);
    return getDraggedRange(
      drag.startRange,
      addDecimalValues(rawValue, -drag.startValue),
      min,
      max,
      // Like getValueAtFinger, a step of 0 means marks only.
      step || marksValues,
    );
  };

  const moveRange = (
    drag: RangeDrag,
    finger: { x: number; y: number },
    event: TouchEvent | PointerEvent,
  ) => {
    if (isPendingTap(drag, finger)) {
      return;
    }
    // No longer a tap, even if snapping keeps the range in place.
    drag.tapFinger = null;
    const nextRange = getRangeAtFinger(drag, finger);
    if (!nextRange || areValuesEqual(nextRange, drag.lastRange)) {
      return;
    }
    drag.lastRange = nextRange;
    setValueState(nextRange);
    if (onChange) {
      handleChange(event, nextRange, -1);
    }
  };

  const handleTouchMove = useEventCallback((nativeEvent: TouchEvent | PointerEvent) => {
    // Ignore pointer events from a different pointer than the one that started the drag.
    if ('pointerId' in nativeEvent && nativeEvent.pointerId !== activePointerIdRef.current) {
      return;
    }

    const finger = trackFinger(nativeEvent, touchIdRef);

    if (!finger) {
      return;
    }

    moveCountRef.current += 1;

    // Cancel move in case some other element consumed a pointerup event and it was not fired.
    if (nativeEvent.type === 'pointermove' && (nativeEvent as PointerEvent).buttons === 0) {
      // eslint-disable-next-line @typescript-eslint/no-use-before-define
      handleTouchEnd(nativeEvent);
      return;
    }

    const rangeDrag = rangeDragRef.current;
    if (rangeDrag) {
      ReactDOM.flushSync(() => {
        moveRange(rangeDrag, finger, nativeEvent);
        // Show drag feedback even while snapping holds the range in place.
        if (rangeDrag.tapFinger == null) {
          setDragging(true);
          setDraggingRange(true);
        }
      });
      return;
    }

    const newFingerValue = getValueAtFinger(finger);

    if (!newFingerValue) {
      return;
    }

    // React defers updates from continuous events like pointermove to a later task,
    // so the browser paints the frame with the thumb still at its previous position.
    // Flush them synchronously to move the thumb in the same frame as the pointer.
    ReactDOM.flushSync(() => {
      focusThumb(sliderRef, newFingerValue.activeIndex, setActive, false);
      setThumbValue(nativeEvent, newFingerValue.newValue, newFingerValue.activeIndex);

      if (!dragging && moveCountRef.current > INTENTIONAL_DRAG_COUNT_THRESHOLD) {
        setDragging(true);
      }
    });
  });

  const handleTouchEnd = useEventCallback((nativeEvent: TouchEvent | PointerEvent) => {
    // Ignore pointer events from a different pointer than the one that started the drag.
    if ('pointerId' in nativeEvent && nativeEvent.pointerId !== activePointerIdRef.current) {
      return;
    }

    const finger = trackFinger(nativeEvent, touchIdRef);
    setDragging(false);

    if (!finger) {
      return;
    }

    setActive(-1);
    setDraggingRange(false);
    if (nativeEvent.type === 'touchend') {
      setOpen(-1);
    }

    const rangeDrag = rangeDragRef.current;
    if (rangeDrag) {
      let value: number | number[] = rangeDrag.lastRange;
      // After a missed pointerup, the hover position isn't where the user released.
      if (rangeDrag.tapFinger && nativeEvent.type !== 'pointermove') {
        if (isPendingTap(rangeDrag, finger)) {
          // Use the current value, in case a controlled parent changed it during the press.
          previousIndexRef.current = -1;
          const tap = getValueAtFinger(rangeDrag.tapFinger);
          if (tap) {
            value = tap.newValue;
            focusThumb(sliderRef, tap.activeIndex, undefined, false);
            setThumbValue(nativeEvent, value, tap.activeIndex);
          }
        } else {
          // The release is the first event past the threshold.
          moveRange(rangeDrag, finger, nativeEvent);
          value = rangeDrag.lastRange;
        }
      }
      onChangeCommitted?.(nativeEvent, value);
    } else {
      const newFingerValue = getValueAtFinger(finger);
      if (newFingerValue && onChangeCommitted) {
        onChangeCommitted(nativeEvent, lastChangedValueRef.current ?? newFingerValue.newValue);
      }
    }

    // Release pointer capture if applicable
    if (
      'pointerType' in nativeEvent &&
      sliderRef.current?.hasPointerCapture(nativeEvent.pointerId)
    ) {
      sliderRef.current.releasePointerCapture(nativeEvent.pointerId);
    }

    touchIdRef.current = undefined;
    activePointerIdRef.current = -1;
    lastChangedValueRef.current = null;
    rangeDragRef.current = null;

    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    stopListening();
  });

  // Returns true when the caller should listen for move and end events.
  const startDrag = (event: TouchEvent | React.PointerEvent<HTMLSpanElement>) => {
    const finger = trackFinger(event, touchIdRef);
    const slider = sliderRef.current;
    if (!finger || !slider) {
      return false;
    }

    previousIndexRef.current = -1;
    // The previous gesture may have ended without a release event.
    rangeDragRef.current = null;
    setDraggingRange(false);

    const newFingerValue = getValueAtFinger(finger);
    if (!newFingerValue) {
      return false;
    }

    const { rawValue, activeIndex, newValue } = newFingerValue;
    // The unsnapped value makes the area end at the thumbs, even with coarse steps.
    if (
      trackDraggable &&
      rawValue > values[0] &&
      rawValue < values[1] &&
      !isOnThumb(slider, finger)
    ) {
      cancelFocusFrame();
      const startRange: [number, number] = [values[0], values[1]];
      rangeDragRef.current = {
        startValue: rawValue,
        startRange,
        lastRange: startRange,
        tapFinger: finger,
      };
      if ('pointerId' in event) {
        // Keep focus where it is.
        event.preventDefault();
      }
      return true;
    }

    if ('pointerId' in event) {
      setActive(activeIndex);
      const thumbInput = slider.querySelector(`input[type="range"][data-index="${activeIndex}"]`);
      if (thumbInput != null && thumbInput === getActiveElement(ownerDocument(slider))) {
        event.preventDefault();
      } else {
        cancelFocusFrame();
        focusFrameRef.current = requestAnimationFrame(() => {
          focusFrameRef.current = null;
          focusThumb(sliderRef, activeIndex, undefined, false);
        });
      }
    } else {
      focusThumb(sliderRef, activeIndex, setActive, false);
    }

    setThumbValue(event, newValue, activeIndex);
    return true;
  };

  const handleTouchStart = useEventCallback((nativeEvent: TouchEvent) => {
    if (disabled) {
      return;
    }

    // If the pointer path already handled this interaction,
    // only record the touch identifier and skip duplicate listener registration.
    if (pointerDownHandledRef.current) {
      pointerDownHandledRef.current = false;
      const touch = nativeEvent.changedTouches[0];
      if (touch != null) {
        touchIdRef.current = touch.identifier;
      }
      return;
    }

    const touch = nativeEvent.changedTouches[0];
    if (touch != null) {
      // A number that uniquely identifies the current finger in the touch session.
      touchIdRef.current = touch.identifier;
    }
    if (!startDrag(nativeEvent)) {
      return;
    }

    moveCountRef.current = 0;
    const doc = ownerDocument(sliderRef.current);
    doc.addEventListener('touchmove', handleTouchMove, { passive: true });
    doc.addEventListener('touchend', handleTouchEnd, { passive: true });
  });

  const stopListening = React.useCallback(() => {
    const doc = ownerDocument(sliderRef.current);
    doc.removeEventListener('pointermove', handleTouchMove);
    doc.removeEventListener('pointerup', handleTouchEnd);
    doc.removeEventListener('touchmove', handleTouchMove);
    doc.removeEventListener('touchend', handleTouchEnd);
  }, [handleTouchEnd, handleTouchMove]);

  React.useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) {
      return undefined;
    }
    slider.addEventListener('touchstart', handleTouchStart, {
      passive: true,
    });

    return () => {
      slider.removeEventListener('touchstart', handleTouchStart);

      cancelFocusFrame();
      stopListening();
    };
  }, [stopListening, handleTouchStart, cancelFocusFrame]);

  React.useEffect(() => {
    if (disabled) {
      stopListening();
      cancelFocusFrame();
      lastChangedValueRef.current = null;
    }
  }, [disabled, stopListening, cancelFocusFrame]);

  const createHandlePointerDown =
    (otherHandlers: EventHandlers) => (event: React.PointerEvent<HTMLSpanElement>) => {
      otherHandlers.onPointerDown?.(event);

      // On touch devices, the browser fires both pointerdown and touchstart for the
      // same physical touch. Mark this BEFORE early returns so handleTouchStart always
      // knows the pointer path saw this interaction — even if it was prevented or disabled.
      if (event.pointerType === 'touch') {
        pointerDownHandledRef.current = true;
      }

      if (disabled || event.defaultPrevented || event.button !== 0) {
        return;
      }

      if (!startDrag(event)) {
        return;
      }

      moveCountRef.current = 0;
      activePointerIdRef.current = event.pointerId;

      // Use pointer capture for reliable drag tracking
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // setPointerCapture can throw if the pointerId is invalid (e.g. synthetic
        // events in tests, or the pointer was already released). The slider still
        // works via document-level listeners; pointer capture is a progressive
        // enhancement for reliable drag tracking.
      }

      const doc = ownerDocument(sliderRef.current);
      doc.addEventListener('pointermove', handleTouchMove, { passive: true });
      doc.addEventListener('pointerup', handleTouchEnd);
    };

  const trackOffset = valueToPercent(range ? values[0] : min, min, max);
  const trackLeap = valueToPercent(values[values.length - 1], min, max) - trackOffset;

  const getRootProps = <ExternalProps extends Record<string, unknown> = {}>(
    externalProps: ExternalProps = EMPTY_OBJ as ExternalProps,
  ): UseSliderRootSlotProps<ExternalProps> => {
    const externalHandlers = extractEventHandlers(externalProps);

    const ownEventHandlers = {
      onPointerDown: createHandlePointerDown(externalHandlers),
    };

    const mergedEventHandlers = {
      ...externalHandlers,
      ...ownEventHandlers,
    };

    return {
      ...externalProps,
      ref: handleRef,
      ...mergedEventHandlers,
    };
  };

  const createHandleMouseOver =
    (otherHandlers: EventHandlers) => (event: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
      otherHandlers.onMouseOver?.(event);

      const index = Number(event.currentTarget.getAttribute('data-index'));
      setOpen(index);
    };

  const createHandleMouseLeave =
    (otherHandlers: EventHandlers) => (event: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
      otherHandlers.onMouseLeave?.(event);

      setOpen(-1);
    };

  const getThumbProps = <ExternalProps extends Record<string, unknown> = {}>(
    externalProps: ExternalProps = EMPTY_OBJ as ExternalProps,
  ): UseSliderThumbSlotProps<ExternalProps> => {
    const externalHandlers = extractEventHandlers(externalProps);

    const ownEventHandlers = {
      onMouseOver: createHandleMouseOver(externalHandlers),
      onMouseLeave: createHandleMouseLeave(externalHandlers),
    };

    return {
      ...externalProps,
      ...externalHandlers,
      ...ownEventHandlers,
    };
  };

  const getThumbStyle = (index: number) => {
    let zIndex: number | undefined;
    if (range) {
      if (active === index) {
        zIndex = 2;
      } else if (lastUsedThumbIndexRef.current === index) {
        zIndex = 1;
      }
    } else if (active === index) {
      zIndex = 1;
    }

    return {
      // So the non active thumb doesn't show its label on hover.
      pointerEvents: active !== -1 && active !== index ? 'none' : undefined,
      zIndex,
    };
  };

  let cssWritingMode: 'vertical-rl' | 'vertical-lr' | undefined;
  if (orientation === 'vertical') {
    cssWritingMode = isRtl ? 'vertical-rl' : 'vertical-lr';
  }

  const getHiddenInputProps = <ExternalProps extends Record<string, unknown> = {}>(
    externalProps: ExternalProps = EMPTY_OBJ as ExternalProps,
  ): UseSliderHiddenInputProps<ExternalProps> => {
    const externalHandlers = extractEventHandlers(externalProps);

    const ownEventHandlers = {
      onChange: createHandleHiddenInputChange(externalHandlers),
      onFocus: createHandleHiddenInputFocus(externalHandlers),
      onBlur: createHandleHiddenInputBlur(externalHandlers),
      onKeyDown: createHandleHiddenInputKeyDown(externalHandlers),
    };

    const mergedEventHandlers = {
      ...externalHandlers,
      ...ownEventHandlers,
    };

    return {
      tabIndex,
      'aria-labelledby': ariaLabelledby,
      'aria-orientation': orientation,
      'aria-valuemax': scale(max),
      'aria-valuemin': scale(min),
      name,
      type: 'range',
      min: parameters.min,
      max: parameters.max,
      step: parameters.step === null && parameters.marks ? 'any' : (parameters.step ?? undefined),
      disabled,
      ...externalProps,
      ...mergedEventHandlers,
      style: {
        ...visuallyHidden,
        direction: isRtl ? 'rtl' : 'ltr',
        // So that VoiceOver's focus indicator matches the thumb's dimensions
        width: '100%',
        height: '100%',
        writingMode: cssWritingMode,
      },
    };
  };

  return {
    active,
    axis,
    axisProps,
    dragging,
    draggingRange,
    focusedThumbIndex,
    getHiddenInputProps,
    getRootProps,
    getThumbProps,
    marks,
    open,
    range,
    rootRef: handleRef,
    trackDraggable,
    trackLeap,
    trackOffset,
    values,
    getThumbStyle,
  };
}
