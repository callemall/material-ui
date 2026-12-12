'use client';
import * as React from 'react';
import clsx from 'clsx';
import composeClasses from '@mui/utils/composeClasses';
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import type { SxProps } from '@mui/system';
import { mergeProps } from '@base-ui/react/merge-props';
import type { ComponentRenderFn, HTMLProps } from '@base-ui/react/types';
import type { Theme } from '../styles';
import Menu2RenderRoot from '../internal/Menu2RenderRoot';
import mergeSlotProps from '../utils/mergeSlotProps';
import useSlot from '../utils/useSlot';
import type { Menu2RootSlotProps, Menu2RootSlots } from './menu2Utils';
import {
  getMenu2RenderElement,
  getMenu2RootRender,
  suppressButtonBaseKeyboardActivation,
} from './menu2Utils';

export interface Menu2ItemRootSlotProps<OwnerState extends object, RenderState extends object> {
  /**
   * The props that Base UI passes to the `render` function of the item.
   */
  baseProps: HTMLProps;
  /**
   * The owner state, merged with the live Base UI state.
   */
  ownerState: OwnerState;
  /**
   * The styled default root.
   */
  elementType: React.ElementType;
  /**
   * The element that the default root renders when `internalRender` is not set.
   * @default 'div'
   */
  defaultComponent?: React.ElementType | undefined;
  disableRipple?: boolean | undefined;
  internalRender?:
    React.ReactElement | ComponentRenderFn<Omit<HTMLProps, 'color'>, RenderState> | undefined;
  /**
   * The Base UI state that `render` receives.
   */
  internalRenderState?: RenderState | undefined;
  nativeButton?: boolean | undefined;
  slots?: Menu2RootSlots | undefined;
  slotProps?: Menu2RootSlotProps<OwnerState, 'a' | 'div'> | undefined;
  sx?: SxProps<Theme> | undefined;
  startIndicator?: React.ReactNode;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
  endIndicator?: React.ReactNode;
}

// Resolve root slots with live Base UI state, like the default root styles.
export function Menu2ItemRootSlot<OwnerState extends object, RenderState extends object>(
  props: Menu2ItemRootSlotProps<OwnerState, RenderState>,
) {
  const {
    baseProps,
    defaultComponent = 'div',
    disableRipple,
    elementType,
    endAdornment,
    endIndicator,
    internalRender,
    internalRenderState,
    nativeButton,
    ownerState,
    slotProps,
    slots,
    startAdornment,
    startIndicator,
    sx,
  } = props;
  const rootSlotProps = mergeSlotProps(resolveComponentProps(slotProps?.root, ownerState), { sx });
  const [RootSlot, rootProps] = useSlot('root', {
    elementType,
    externalForwardedProps: { slots, slotProps: { root: rootSlotProps } },
    ownerState,
    className: undefined,
    ref: null,
    // Base UI lets an external handler cancel its internal handler.
    getSlotProps: (handlers): HTMLProps => mergeProps(baseProps, handlers),
    // Only the default root uses ButtonBase and the Material render adapter.
    internalForwardedProps: {
      component: internalRender ? Menu2RenderRoot : defaultComponent,
      ...(internalRender && { internalRender, internalRenderState }),
      // Leave the ButtonBase theme default intact when the prop is omitted.
      ...(disableRipple !== undefined && { disableRipple }),
      ...(nativeButton !== undefined && { nativeButton }),
    },
  });

  const isAnchorWithHref = rootProps.component === 'a' && 'href' in rootProps && rootProps.href;
  return getMenu2RootRender(RootSlot, ownerState, {
    ...rootProps,
    // ButtonBase selects the theme LinkComponent for 'button' with an href.
    ...(isAnchorWithHref && { component: 'button' }),
    // Base UI owns the Enter and Space activation of the item.
    ...suppressButtonBaseKeyboardActivation(rootProps),
    children: (
      <React.Fragment>
        {startIndicator}
        {startAdornment}
        {rootProps.children}
        {endAdornment}
        {endIndicator}
      </React.Fragment>
    ),
  });
}

// A root slot replaces `render`, so the render element counts only without a root slot.
export function getMenu2NativeButton(
  nativeButton: boolean | undefined,
  slots: Menu2RootSlots | undefined,
  render: unknown,
) {
  return (
    nativeButton ??
    (slots?.root ? slots.root === 'button' : getMenu2RenderElement(render)?.type === 'button')
  );
}

// Text icons and shortcuts are not part of a plain label. For rich children,
// leave the label unset so Base UI can read the rendered text.
export function getMenu2ItemLabel({
  children,
  label,
}: {
  children?: React.ReactNode;
  label?: string | undefined;
}) {
  return label ?? (typeof children === 'string' ? children : undefined);
}

function hasAdornment(node: React.ReactNode) {
  return node != null && typeof node !== 'boolean' && node !== '';
}

export interface Menu2ItemAdornmentOptions<OwnerState> {
  startAdornment: React.ReactNode;
  endAdornment: React.ReactNode;
  inset: boolean;
  classes: { startAdornment?: string | undefined; endAdornment?: string | undefined };
  ownerState: OwnerState;
  StartAdornment: React.ElementType;
  EndAdornment: React.ElementType;
}

// `inset` renders an empty start adornment to keep the column.
export function getMenu2ItemAdornments<OwnerState>(options: Menu2ItemAdornmentOptions<OwnerState>) {
  const { classes, endAdornment, EndAdornment, inset, ownerState, startAdornment, StartAdornment } =
    options;
  const hasStartAdornment = hasAdornment(startAdornment);

  return {
    startAdornment:
      hasStartAdornment || inset ? (
        <StartAdornment className={classes.startAdornment} ownerState={ownerState}>
          {hasStartAdornment ? startAdornment : null}
        </StartAdornment>
      ) : null,
    endAdornment: hasAdornment(endAdornment) ? (
      <EndAdornment className={classes.endAdornment} ownerState={ownerState}>
        {endAdornment}
      </EndAdornment>
    ) : null,
  };
}

export function useMenu2ItemUtilityClasses<Classes extends object>(
  ownerState: Pick<Menu2ItemBaseOwnerState, 'divider' | 'disableGutters' | 'inset'> & {
    classes?: Partial<Classes> | undefined;
  },
  getUtilityClass: (slot: string) => string,
) {
  const { divider, disableGutters, inset, classes } = ownerState;
  const slots = {
    // `getMenu2ItemClassName` adds the state classes from the live Base UI state.
    root: ['root', !disableGutters && 'gutters', divider && 'divider', inset && 'inset'],
    highlighted: ['highlighted'],
    disabled: ['disabled'],
    startAdornment: ['startAdornment'],
    endAdornment: ['endAdornment'],
    checked: ['checked'],
    open: ['open'],
  };

  return composeClasses(
    slots,
    getUtilityClass,
    classes as Record<string, string> | undefined,
  ) as Classes;
}

// Use only the live Base UI state, so each state class appears one time.
export function getMenu2ItemClassName(
  classes: Partial<Record<'root' | keyof Menu2BaseItemState, string>>,
  state: Menu2BaseItemState,
  className: string | undefined,
) {
  return clsx(
    classes.root,
    state.highlighted && classes.highlighted,
    state.disabled && classes.disabled,
    state.checked && classes.checked,
    state.open && classes.open,
    className,
  );
}

// The owner state from the props. Each part adds the live Base UI state.
export interface Menu2ItemBaseOwnerState {
  disabled: boolean;
  divider: boolean;
  disableGutters: boolean;
  inset: boolean;
}

export interface Menu2ItemVisualProps<Classes, Slots = never, SlotProps = never> {
  /**
   * Override or extend the styles applied to the component.
   */
  classes?: Partial<Classes> | undefined;
  /**
   * The components used for each slot inside.
   */
  slots?: Slots | undefined;
  /**
   * The props used for each slot inside.
   */
  slotProps?: SlotProps | undefined;
  /**
   * If `true`, the left and right padding is removed.
   * @default false
   */
  disableGutters?: boolean | undefined;
  /**
   * If `true`, a 1px light border is added to the bottom of the menu item.
   * @default false
   */
  divider?: boolean | undefined;
  /**
   * Content after the label, such as a keyboard shortcut.
   */
  endAdornment?: React.ReactNode;
  /**
   * If `true`, the item keeps an empty start adornment column.
   * Its label then aligns with the labels of items that have a start adornment.
   * It has no effect when `startAdornment` is set.
   * @default false
   */
  inset?: boolean | undefined;
  /**
   * Content before the label, such as an icon.
   */
  startAdornment?: React.ReactNode;
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx?: SxProps<Theme> | undefined;
}

export interface Menu2BaseItemState {
  checked?: boolean | undefined;
  disabled?: boolean | undefined;
  highlighted?: boolean | undefined;
  open?: boolean | undefined;
}
