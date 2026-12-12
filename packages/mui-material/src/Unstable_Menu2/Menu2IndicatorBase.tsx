'use client';
import * as React from 'react';
import clsx from 'clsx';
import type { Menu as BaseMenu } from '@base-ui/react/menu';
import { styled } from '../zero-styled';
import memoTheme from '../utils/memoTheme';
import useSlot from '../utils/useSlot';
import type { SlotProps } from '../utils/types';
import type { Menu2RootSlotProps, Menu2RootSlots, Menu2SlotRender } from './menu2Utils';
import { getMenu2SlotRender, resolveMenu2SlotRender } from './menu2Utils';
import type { Menu2ItemRootSlotProps } from './menu2ItemShared';
import { Menu2ItemRootSlot } from './menu2ItemShared';
import { menu2FocusedDisabledItemChild } from './Menu2ItemAdornment';

// Merge the icon classes and default to the small size, as Checkbox and Radio do.
function getMenu2IndicatorIcon(icon: React.ReactNode, className: string) {
  if (
    !React.isValidElement<{ className?: string | undefined; fontSize?: string | undefined }>(icon)
  ) {
    return icon;
  }
  return React.cloneElement(icon, {
    className: clsx(className, icon.props.className),
    fontSize: icon.props.fontSize ?? 'small',
  });
}

// Each item supplies the theme overrides for its indicator slot.
/**
 * @ignore - internal component.
 */
const Menu2IndicatorBase = styled('span', { slot: 'root' })(
  memoTheme(({ theme }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    // Match the start adornment column, so labels align across item kinds.
    minWidth: 36,
    // Match Checkbox and Radio colors, not the decorative color of the start adornment.
    color: (theme.vars || theme).palette.text.secondary,
    '&[data-checked]': {
      color: (theme.vars || theme).palette.primary.main,
    },
    [menu2FocusedDisabledItemChild]: {
      opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
  })),
);

interface IndicatorSlotProps<State> {
  /**
   * Whether to keep the indicator mounted when the item is not checked.
   * @default true
   */
  keepMounted?: boolean | undefined;
  /**
   * The element to render, or a function that returns it. The indicator styles stay.
   */
  render?: Menu2SlotRender<State> | undefined;
  component?: never | undefined;
}

export type Menu2IndicatorSlotProps<OwnerState, State> = SlotProps<
  'span',
  IndicatorSlotProps<State>,
  OwnerState
>;

interface Menu2IndicatorItemOwnerState {
  checked: boolean;
  disabled: boolean;
  classes?: Partial<Record<'indicator' | 'indicatorIcon', string>> | undefined;
}

export interface Menu2IndicatorItemRootSlotProps<
  OwnerState extends Menu2IndicatorItemOwnerState,
  RenderState extends object,
  IndicatorState extends object,
> extends Omit<
  Menu2ItemRootSlotProps<OwnerState, RenderState>,
  'endIndicator' | 'slotProps' | 'slots' | 'startIndicator'
> {
  /**
   * The Base UI indicator part of the item.
   */
  baseIndicator: typeof BaseMenu.CheckboxItemIndicator | typeof BaseMenu.RadioItemIndicator;
  checkedIcon: React.ReactNode;
  icon: React.ReactNode;
  /**
   * The static classes for the indicator and its icon.
   */
  indicatorClasses: Record<'checked' | 'disabled' | 'indicator' | 'indicatorIcon', string>;
  /**
   * The styled default indicator.
   */
  indicatorElementType: React.ElementType;
  slots?: (Menu2RootSlots & { indicator?: React.ElementType | undefined }) | undefined;
  slotProps?:
    | (Menu2RootSlotProps<OwnerState> & {
        indicator?: Menu2IndicatorSlotProps<OwnerState, IndicatorState> | undefined;
      })
    | undefined;
}

// The checkbox and radio items share this root slot. Only their parts differ.
export function Menu2IndicatorItemRootSlot<
  OwnerState extends Menu2IndicatorItemOwnerState,
  RenderState extends object,
  IndicatorState extends object,
>(props: Menu2IndicatorItemRootSlotProps<OwnerState, RenderState, IndicatorState>) {
  const {
    baseIndicator: BaseIndicator,
    checkedIcon,
    icon,
    indicatorClasses,
    indicatorElementType,
    ownerState,
    slotProps,
    slots,
    ...other
  } = props;
  const { render: indicatorRender, props: resolvedIndicatorProps } = resolveMenu2SlotRender(
    slotProps?.indicator,
    ownerState,
  );
  const [IndicatorSlot, { keepMounted = true, ...indicatorProps }] = useSlot('indicator', {
    elementType: indicatorElementType,
    externalForwardedProps: { slots, slotProps: { indicator: resolvedIndicatorProps } },
    ownerState,
    // Add only the global state classes, so `classes.checked` applies to the root only.
    className: clsx(
      indicatorClasses.indicator,
      ownerState.classes?.indicator,
      ownerState.checked && indicatorClasses.checked,
      ownerState.disabled && indicatorClasses.disabled,
    ),
  });

  return (
    <Menu2ItemRootSlot
      {...other}
      slots={slots}
      slotProps={slotProps}
      ownerState={ownerState}
      startIndicator={
        <BaseIndicator
          keepMounted={keepMounted}
          render={getMenu2SlotRender(
            IndicatorSlot,
            ownerState,
            {
              ...indicatorProps,
              children:
                indicatorProps.children ??
                getMenu2IndicatorIcon(
                  ownerState.checked ? checkedIcon : icon,
                  clsx(indicatorClasses.indicatorIcon, ownerState.classes?.indicatorIcon),
                ),
            },
            slots?.indicator ? undefined : indicatorRender,
          )}
        />
      }
    />
  );
}

export default Menu2IndicatorBase;
