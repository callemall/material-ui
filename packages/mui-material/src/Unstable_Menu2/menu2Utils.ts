import * as React from 'react';
import appendOwnerState from '@mui/utils/appendOwnerState';
import isHostComponent from '@mui/utils/isHostComponent';
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import useForkRef from '@mui/utils/useForkRef';
import { mergeProps } from '@base-ui/react/merge-props';
import type { BaseUIEvent, ComponentRenderFn, HTMLProps } from '@base-ui/react/types';
import type { SxProps } from '@mui/system';
import type { Theme } from '../styles';
import type { MuiKeyboardEvent } from '../ButtonBase/useButtonBase';
import type { SlotComponentProps, WithDataAttributes } from '../utils/types';
import Menu2RenderRoot from '../internal/Menu2RenderRoot';

// Log each warning only one time, not on each render of a bad trigger.
let warnedFragmentTrigger = false;
let warnedTriggerRef = false;

const REACT_LAZY_TYPE = Symbol.for('react.lazy');

// A Server Component can pass a `render` element in a lazy wrapper.
// Base UI unwraps it in the same way before it reads the element.
export function getMenu2RenderElement<Props>(render: unknown) {
  if (React.isValidElement<Props>(render)) {
    return render;
  }
  if ((render as { $$typeof?: unknown } | null | undefined)?.$$typeof !== REACT_LAZY_TYPE) {
    return undefined;
  }
  const element = React.Children.toArray(render as React.ReactNode)[0];
  return React.isValidElement<Props>(element) ? element : undefined;
}

// Base UI marks each popup of a menu tree, submenus included, with the root id.
export function isOutsideMenuTree(element: Element | null, popup: Element | null | undefined) {
  if (!element || element === element.ownerDocument.body) {
    return false;
  }
  const rootOwnerId = popup?.getAttribute('data-rootownerid');
  return !(
    popup?.contains(element) ||
    (rootOwnerId != null &&
      element.closest('[data-rootownerid]')?.getAttribute('data-rootownerid') === rootOwnerId)
  );
}

export function resetMenu2WarningFlags() {
  warnedFragmentTrigger = false;
  warnedTriggerRef = false;
}

export function warnMenu2FragmentTrigger(render: unknown) {
  // A fragment is an element, so the type does not catch it. Base UI cannot
  // merge the trigger behavior into a fragment, and the trigger renders as
  // bare content instead.
  if (getMenu2RenderElement(render)?.type !== React.Fragment || warnedFragmentTrigger) {
    return;
  }

  warnedFragmentTrigger = true;
  console.error(
    'MUI: The `render` prop of `Menu2Trigger` cannot be a fragment. ' +
      'Pass a single element, for example a `Button`.',
  );
}

export function warnMenu2TriggerRef(render: unknown) {
  // A wrapper that does not forward the ref also swallows the trigger behavior,
  // and nothing else reports it.
  if (
    render == null ||
    getMenu2RenderElement(render)?.type === React.Fragment ||
    warnedTriggerRef
  ) {
    return;
  }

  warnedTriggerRef = true;
  console.error(
    'MUI: The element rendered by the `render` prop of `Menu2Trigger` did not receive a ref. ' +
      'A component used as the trigger must forward its props and its ref to ' +
      'the element that it renders, the way Tooltip does. Without them the ' +
      'menu behavior does not reach the element.',
  );
}

// Base UI owns Enter and Space activation for non-native elements. A ButtonBase
// element would emulate a second click, and `defaultMuiPrevented` turns that off.
export function suppressButtonBaseKeyboardActivation(props?: {
  onKeyDown?: React.KeyboardEventHandler<HTMLElement> | undefined;
  onKeyUp?: React.KeyboardEventHandler<HTMLElement> | undefined;
}) {
  const externalOnKeyDown = props?.onKeyDown;
  const externalOnKeyUp = props?.onKeyUp;

  return {
    onKeyDown: (event: MuiKeyboardEvent) => {
      externalOnKeyDown?.(event);
      event.defaultMuiPrevented = true;
    },
    onKeyUp: (event: MuiKeyboardEvent) => {
      externalOnKeyUp?.(event);
      event.defaultMuiPrevented = true;
    },
  };
}

export type Menu2SlotRender<State> =
  React.ReactElement | ComponentRenderFn<Omit<HTMLProps, 'color'>, State>;

// Split `render` from the slot props. Slots take `render` instead of `component`.
export function resolveMenu2SlotRender<OwnerState>(slotProps: unknown, ownerState: OwnerState) {
  const {
    render,
    component: ignoredComponent,
    ...props
  }: Record<string, any> = resolveComponentProps(slotProps as any, ownerState) ?? {};
  return { render: render as Menu2SlotRender<any> | undefined, props };
}

export type SlotProps<SlotPropsValue, OwnerState> =
  | WithDataAttributes<SlotPropsValue>
  | ((ownerState: OwnerState) => WithDataAttributes<SlotPropsValue>)
  | undefined;

export interface Menu2RootSlots {
  root?: React.ElementType | undefined;
}

interface Menu2RootVisualProps {
  sx?: SxProps<Theme> | undefined;
}

export interface Menu2RootSlotProps<OwnerState, RootComponent extends React.ElementType = 'div'> {
  root?: SlotComponentProps<RootComponent, Menu2RootVisualProps, OwnerState> | undefined;
}

type CancellableHandler<Handler> =
  Handler extends React.EventHandler<infer Event>
    ? React.EventHandler<BaseUIEvent<Event>>
    : Handler;

export type WithCancellableEvents<Props> = {
  [Key in keyof Props]: Key extends `on${string}` ? CancellableHandler<Props[Key]> : Props[Key];
};

// Like the Base UI part props: handlers can call `preventBaseUIHandler()`, and the type
// removes the no-op `defaultChecked` and `defaultValue` props.
export type Menu2DOMProps<Attributes = React.HTMLAttributes<HTMLElement>> = WithCancellableEvents<
  Omit<Attributes, 'color' | 'defaultChecked' | 'defaultValue'>
>;

export type Menu2ItemRootSlotValue<OwnerState, RootTag extends 'div' | 'a' = 'div'> = SlotProps<
  WithCancellableEvents<React.ComponentPropsWithRef<RootTag>> & Menu2RootVisualProps,
  OwnerState
>;

export function getMenu2RootRender<OwnerState>(
  RootSlot: React.ElementType,
  ownerState: OwnerState,
  props?: Record<string, any>,
) {
  const rootProps = { ...(props ?? {}) };

  if (isHostComponent(RootSlot)) {
    delete rootProps.as;
    delete rootProps.component;
    delete rootProps.ownerState;
    delete rootProps.sx;

    return React.createElement(RootSlot, rootProps);
  }

  return React.createElement(RootSlot, appendOwnerState(RootSlot, rootProps, ownerState));
}

interface Menu2SlotRenderRootProps {
  baseProps: HTMLProps;
  state: object;
  slot: React.ElementType;
  ownerState: object;
  slotProps: Record<string, any>;
  render: Menu2SlotRender<any>;
}

function Menu2SlotRenderRoot(props: Menu2SlotRenderRootProps) {
  const { baseProps, state, slot, ownerState, slotProps, render } = props;
  const ref = useForkRef(baseProps.ref, slotProps.ref);
  return getMenu2RootRender(slot, ownerState, {
    ...mergeProps(baseProps, slotProps),
    ref,
    as: Menu2RenderRoot,
    internalRender: render,
    internalRenderState: state,
  });
}

// Base UI gives the part state only to a render function, so `render` goes through one.
export function getMenu2SlotRender(
  slot: React.ElementType,
  ownerState: object,
  slotProps: Record<string, any>,
  render: Menu2SlotRender<any> | undefined,
) {
  if (!render) {
    return getMenu2RootRender(slot, ownerState, slotProps);
  }
  return function renderSlot(baseProps: HTMLProps, state: object) {
    return React.createElement(Menu2SlotRenderRoot, {
      baseProps,
      state,
      slot,
      ownerState,
      slotProps,
      render,
    });
  };
}
