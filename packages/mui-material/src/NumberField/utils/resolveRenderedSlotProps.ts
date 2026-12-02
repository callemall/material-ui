import * as React from 'react';

/**
 * Keeps label and ARIA references in sync with the ID on the rendered element.
 * A replacement slot uses the ID from its slot props. Otherwise, `useRender` gives
 * an explicit ID on the JSX element precedence over the slot ID.
 */
export default function resolveRenderedSlotProps<
  Props extends { id?: string | undefined; render?: unknown },
>(props: Props, replacementSlot: React.ElementType | undefined) {
  if (replacementSlot) {
    return { ...props, render: undefined };
  }
  return React.isValidElement<React.HTMLAttributes<HTMLElement>>(props.render)
    ? { ...props, id: props.render.props.id ?? props.id }
    : props;
}
