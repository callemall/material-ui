'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentRenderFn, HTMLProps } from '@base-ui/react/types';
import { styled } from '../zero-styled';
import Menu2ItemBase, { menu2ItemOverridesResolver } from '../internal/Menu2ItemBase';
import RadioButtonIcon from '../Radio/RadioButtonIcon';
import type { Menu2IndicatorSlotProps } from '../Unstable_Menu2/Menu2IndicatorBase';
import Menu2IndicatorBase, {
  Menu2IndicatorItemRootSlot,
} from '../Unstable_Menu2/Menu2IndicatorBase';
import { useDefaultProps } from '../DefaultPropsProvider';
import type { Menu2RootSlotProps } from '../Unstable_Menu2/menu2Utils';
import {
  Menu2ItemEndAdornment,
  Menu2ItemStartAdornment,
} from '../Unstable_Menu2/Menu2ItemAdornment';
import type {
  Menu2ItemBaseOwnerState,
  Menu2ItemVisualProps,
} from '../Unstable_Menu2/menu2ItemShared';
import {
  getMenu2ItemAdornments,
  getMenu2ItemClassName,
  getMenu2ItemLabel,
  getMenu2NativeButton,
  useMenu2ItemUtilityClasses,
} from '../Unstable_Menu2/menu2ItemShared';
import type { Menu2RadioItemClasses } from './menu2RadioItemClasses';
import menu2RadioItemClasses, { getMenu2RadioItemUtilityClass } from './menu2RadioItemClasses';

const Menu2RadioItemRoot = styled(Menu2ItemBase, {
  name: 'MuiMenu2RadioItem',
  slot: 'root',
  overridesResolver: menu2ItemOverridesResolver,
})<{ ownerState: Menu2RadioItemOwnerState }>({});

const Menu2RadioItemStartAdornment = styled(Menu2ItemStartAdornment, {
  name: 'MuiMenu2RadioItem',
  slot: 'startAdornment',
})({});

const Menu2RadioItemEndAdornment = styled(Menu2ItemEndAdornment, {
  name: 'MuiMenu2RadioItem',
  slot: 'endAdornment',
})({});

const Menu2RadioItemIndicator = styled(Menu2IndicatorBase, {
  name: 'MuiMenu2RadioItem',
  slot: 'indicator',
  overridesResolver: (props, styles) => [
    { [`& .${menu2RadioItemClasses.indicatorIcon}`]: styles.indicatorIcon },
    styles.indicator,
  ],
})<{ ownerState: Menu2RadioItemOwnerState }>({});

// Both states use the same element type, so the Radio dot stays mounted and animates.
const defaultCheckedIcon = <RadioButtonIcon checked fontSize="small" />;
const defaultIcon = <RadioButtonIcon fontSize="small" />;

/**
 *
 * Demos:
 *
 * - [Menu v2](https://next.mui.com/material-ui/react-menu2/)
 *
 * API:
 *
 * - [Menu2RadioItem API](https://next.mui.com/material-ui/api/menu-2-radio-item/)
 */
const Menu2RadioItem = React.forwardRef(function Menu2RadioItem(
  inProps: Menu2RadioItemProps,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const props = useDefaultProps({
    props: inProps,
    name: 'MuiMenu2RadioItem',
  });

  const {
    checkedIcon = defaultCheckedIcon,
    children,
    className,
    classes: classesProp,
    disabled = false,
    disableGutters = false,
    disableRipple,
    divider = false,
    endAdornment,
    icon = defaultIcon,
    inset = false,
    nativeButton: nativeButtonProp,
    render: renderProp,
    slotProps,
    slots,
    startAdornment,
    sx,
    style,
    ...other
  } = props;
  const ownerState = {
    ...props,
    disableGutters,
    divider,
    inset,
    classes: classesProp,
  };
  const classes = useMenu2ItemUtilityClasses<Menu2RadioItemClasses>(
    ownerState,
    getMenu2RadioItemUtilityClass,
  );
  const nativeButton = getMenu2NativeButton(nativeButtonProp, slots, renderProp);

  return (
    <BaseMenu.RadioItem
      ref={ref}
      render={(renderProps, state) => {
        const itemOwnerState = { ...ownerState, ...state };
        return (
          <Menu2IndicatorItemRootSlot<
            Menu2RadioItemOwnerState,
            Menu2RadioItemState,
            Menu2RadioItemIndicatorState
          >
            baseProps={renderProps}
            ownerState={itemOwnerState}
            elementType={Menu2RadioItemRoot}
            baseIndicator={BaseMenu.RadioItemIndicator}
            indicatorElementType={Menu2RadioItemIndicator}
            indicatorClasses={menu2RadioItemClasses}
            checkedIcon={checkedIcon}
            icon={icon}
            disableRipple={disableRipple}
            nativeButton={nativeButton}
            internalRender={renderProp}
            internalRenderState={state}
            slotProps={slotProps}
            slots={slots}
            sx={sx}
            {...getMenu2ItemAdornments({
              classes,
              endAdornment,
              EndAdornment: Menu2RadioItemEndAdornment,
              inset,
              ownerState: itemOwnerState,
              startAdornment,
              StartAdornment: Menu2RadioItemStartAdornment,
            })}
          />
        );
      }}
      className={(state) => getMenu2ItemClassName(classes, state, className)}
      disabled={disabled}
      nativeButton={nativeButton}
      style={style}
      {...other}
      label={getMenu2ItemLabel(props)}
    >
      {children}
    </BaseMenu.RadioItem>
  );
});

export type Menu2RadioItemState = BaseMenu.RadioItem.State;

export type Menu2RadioItemIndicatorState = BaseMenu.RadioItemIndicator.State;

export interface Menu2RadioItemOwnerState
  extends Omit<Menu2RadioItemProps, keyof Menu2ItemBaseOwnerState>, Menu2ItemBaseOwnerState {
  /** Whether the item is currently checked, including uncontrolled selection. */
  checked: boolean;
  /** Whether Base UI currently highlights the item. */
  highlighted: boolean;
}

export interface Menu2RadioItemSlots {
  /**
   * The component that renders the root.
   * Replaces the default styled root and takes precedence over `render`.
   * @default Menu2RadioItemRoot
   */
  root?: React.ElementType | undefined;
  /**
   * The component that renders the check indicator.
   * Takes precedence over `slotProps.indicator.render`.
   * @default Menu2RadioItemIndicator
   */
  indicator?: React.ElementType | undefined;
}

export interface Menu2RadioItemSlotProps {
  root?: Menu2RootSlotProps<Menu2RadioItemOwnerState>['root'] | undefined;
  indicator?:
    Menu2IndicatorSlotProps<Menu2RadioItemOwnerState, Menu2RadioItemIndicatorState> | undefined;
}

export interface Menu2RadioItemProps
  extends
    Omit<React.HTMLAttributes<HTMLElement>, 'color'>,
    Menu2ItemVisualProps<Menu2RadioItemClasses, Menu2RadioItemSlots, Menu2RadioItemSlotProps> {
  /**
   * The content of the component.
   */
  children?: React.ReactNode;
  /**
   * The icon to display when the item is checked.
   * @default <RadioButtonIcon checked fontSize="small" />
   */
  checkedIcon?: React.ReactNode;
  /**
   * The icon to display when the item is unchecked.
   * @default <RadioButtonIcon fontSize="small" />
   */
  icon?: React.ReactNode;
  /**
   * Value of the radio item.
   */
  value: any;
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * Overrides the text label to use when the item is matched during keyboard text navigation.
   */
  label?: string | undefined;
  /**
   * Whether to close the menu when the item is clicked.
   * @default false
   */
  closeOnClick?: boolean | undefined;
  /**
   * CSS class applied to the element.
   */
  className?: string | undefined;
  /**
   * If `true`, the ripple effect is disabled.
   * @default false
   */
  disableRipple?: boolean | undefined;
  /**
   * Whether the item renders a native `<button>` element.
   * Inferred from `slots.root="button"` or a button element passed to `render`.
   * Set to `true` for a custom component or render function that returns a button.
   * @default false
   */
  nativeButton?: boolean | undefined;
  /**
   * The element to render, or a function that returns it.
   * Forward the props, ref, and children to preserve Material styles, the indicator, and ripple.
   * Put content in the children prop of Menu2RadioItem. Replacing the supplied children can remove the indicator and ripple.
   * Applies to the default root only. Use `slots.root` to replace the styled root.
   */
  render?:
    | React.ReactElement
    | ComponentRenderFn<Omit<HTMLProps, 'color'>, Menu2RadioItemState>
    | undefined;
  /**
   * Styles applied to the root element.
   */
  style?: React.CSSProperties | undefined;
}

Menu2RadioItem.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * The icon to display when the item is checked.
   * @default <RadioButtonIcon checked fontSize="small" />
   */
  checkedIcon: PropTypes.node,
  /**
   * The content of the component.
   */
  children: PropTypes.node,
  /**
   * Override or extend the styles applied to the component.
   */
  classes: PropTypes.object,
  /**
   * CSS class applied to the element.
   */
  className: PropTypes.string,
  /**
   * Whether to close the menu when the item is clicked.
   * @default false
   */
  closeOnClick: PropTypes.bool,
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled: PropTypes.bool,
  /**
   * If `true`, the left and right padding is removed.
   * @default false
   */
  disableGutters: PropTypes.bool,
  /**
   * If `true`, the ripple effect is disabled.
   * @default false
   */
  disableRipple: PropTypes.bool,
  /**
   * If `true`, a 1px light border is added to the bottom of the menu item.
   * @default false
   */
  divider: PropTypes.bool,
  /**
   * Content after the label, such as a keyboard shortcut.
   */
  endAdornment: PropTypes.node,
  /**
   * The icon to display when the item is unchecked.
   * @default <RadioButtonIcon fontSize="small" />
   */
  icon: PropTypes.node,
  /**
   * If `true`, the item keeps an empty start adornment column.
   * Its label then aligns with the labels of items that have a start adornment.
   * It has no effect when `startAdornment` is set.
   * @default false
   */
  inset: PropTypes.bool,
  /**
   * Overrides the text label to use when the item is matched during keyboard text navigation.
   */
  label: PropTypes.string,
  /**
   * Whether the item renders a native `<button>` element.
   * Inferred from `slots.root="button"` or a button element passed to `render`.
   * Set to `true` for a custom component or render function that returns a button.
   * @default false
   */
  nativeButton: PropTypes.bool,
  /**
   * The element to render, or a function that returns it.
   * Forward the props, ref, and children to preserve Material styles, the indicator, and ripple.
   * Put content in the children prop of Menu2RadioItem. Replacing the supplied children can remove the indicator and ripple.
   * Applies to the default root only. Use `slots.root` to replace the styled root.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * The props used for each slot inside.
   */
  slotProps: PropTypes.shape({
    indicator: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    root: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  }),
  /**
   * The components used for each slot inside.
   */
  slots: PropTypes.shape({
    indicator: PropTypes.elementType,
    root: PropTypes.elementType,
  }),
  /**
   * Content before the label, such as an icon.
   */
  startAdornment: PropTypes.node,
  /**
   * Styles applied to the root element.
   */
  style: PropTypes.object,
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
    PropTypes.func,
    PropTypes.object,
  ]),
  /**
   * Value of the radio item.
   */
  value: PropTypes.any.isRequired,
} as any;

export default Menu2RadioItem;
