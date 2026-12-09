'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import composeClasses from '@mui/utils/composeClasses';
import useForkRef from '@mui/utils/useForkRef';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentRenderFn, HTMLProps } from '@base-ui/react/types';
import type { SxProps } from '@mui/system';
import type { Theme } from '../styles';
import { styled } from '../zero-styled';
import { useDefaultProps } from '../DefaultPropsProvider';
import Menu2RootSlot from '../internal/Menu2RootSlot';
import type { Menu2DOMProps, Menu2RootSlotProps } from '../Unstable_Menu2/menu2Utils';
import type { Menu2RadioGroupClasses } from './menu2RadioGroupClasses';
import { getMenu2RadioGroupUtilityClass } from './menu2RadioGroupClasses';

const useUtilityClasses = (ownerState: Menu2RadioGroupProps) => {
  const { classes } = ownerState;

  const slots = {
    root: ['root'],
    disabled: ['disabled'],
  };

  return {
    ...classes,
    ...composeClasses(slots, getMenu2RadioGroupUtilityClass, classes),
  };
};

const Menu2RadioGroupRoot = styled('div', {
  name: 'MuiMenu2RadioGroup',
  slot: 'root',
})<{ ownerState: Menu2RadioGroupOwnerState }>({});

/**
 *
 * Demos:
 *
 * - [Menu v2](https://next.mui.com/material-ui/react-menu2/)
 *
 * API:
 *
 * - [Menu2RadioGroup API](https://next.mui.com/material-ui/api/menu-2-radio-group/)
 */
const Menu2RadioGroup = React.forwardRef(function Menu2RadioGroup(
  inProps: Menu2RadioGroupProps,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const props = useDefaultProps({
    props: inProps,
    name: 'MuiMenu2RadioGroup',
  });

  const {
    className,
    classes: classesProp,
    onValueChange,
    render: renderProp,
    slots,
    slotProps,
    sx,
    style,
    ...other
  } = props;
  const ownerState = {
    ...props,
    classes: classesProp,
  };
  const classes = useUtilityClasses(ownerState);
  const handleRef = useForkRef(ref);

  return (
    <BaseMenu.RadioGroup
      ref={handleRef}
      render={(renderProps, state) => (
        <Menu2RootSlot<Menu2RadioGroupOwnerState, Menu2RadioGroupState>
          baseProps={renderProps}
          elementType={Menu2RadioGroupRoot}
          ownerState={{ ...ownerState, ...state }}
          render={renderProp}
          renderState={state}
          slots={slots}
          slotProps={slotProps}
          sx={sx}
        />
      )}
      className={(state) => clsx(className, classes.root, state.disabled && classes.disabled)}
      onValueChange={onValueChange}
      style={style}
      {...other}
    />
  );
});

export type Menu2RadioGroupState = BaseMenu.RadioGroup.State;

export type Menu2RadioGroupChangeEventDetails = BaseMenu.RadioGroup.ChangeEventDetails;

export interface Menu2RadioGroupOwnerState
  extends Omit<Menu2RadioGroupProps, 'disabled'>, Menu2RadioGroupState {}

export interface Menu2RadioGroupSlots {
  /**
   * The component that renders the root.
   * Replaces the default styled root and takes precedence over `render`.
   * @default Menu2RadioGroupRoot
   */
  root?: React.ElementType | undefined;
}

export interface Menu2RadioGroupSlotProps {
  root?: Menu2RootSlotProps<Menu2RadioGroupOwnerState>['root'] | undefined;
}

export interface Menu2RadioGroupProps extends Menu2DOMProps {
  /**
   * The content of the component.
   */
  children?: React.ReactNode;
  /**
   * Override or extend the styles applied to the component.
   */
  classes?: Partial<Menu2RadioGroupClasses> | undefined;
  /**
   * CSS class applied to the element.
   */
  className?: string | undefined;
  /**
   * The controlled value of the radio item that should be currently selected.
   */
  value?: any;
  /**
   * The uncontrolled value of the radio item that should be initially selected.
   */
  defaultValue?: any;
  /**
   * Function called when the selected value changes.
   * @param {any} value The new value.
   * @param {object} eventDetails The reason for the change and the native event.
   */
  onValueChange?:
    ((value: any, eventDetails: Menu2RadioGroupChangeEventDetails) => void) | undefined;
  /**
   * The element to render, or a function that returns it.
   * Forward the props, ref, and children to preserve Material styles, the group label, and radio items.
   * Applies to the default root only. Use `slots.root` to replace the styled root.
   */
  render?:
    | React.ReactElement
    | ComponentRenderFn<Omit<HTMLProps, 'color'>, Menu2RadioGroupState>
    | undefined;
  /**
   * The props used for each slot inside.
   */
  slotProps?: Menu2RadioGroupSlotProps | undefined;
  /**
   * The components used for each slot inside.
   */
  slots?: Menu2RadioGroupSlots | undefined;
  /**
   * Styles applied to the root element.
   */
  style?: React.CSSProperties | undefined;
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx?: SxProps<Theme> | undefined;
}

Menu2RadioGroup.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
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
   * The uncontrolled value of the radio item that should be initially selected.
   */
  defaultValue: PropTypes.any,
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled: PropTypes.bool,
  /**
   * Function called when the selected value changes.
   * @param {any} value The new value.
   * @param {object} eventDetails The reason for the change and the native event.
   */
  onValueChange: PropTypes.func,
  /**
   * The element to render, or a function that returns it.
   * Forward the props, ref, and children to preserve Material styles, the group label, and radio items.
   * Applies to the default root only. Use `slots.root` to replace the styled root.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * The props used for each slot inside.
   */
  slotProps: PropTypes.shape({
    root: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  }),
  /**
   * The components used for each slot inside.
   */
  slots: PropTypes.shape({
    root: PropTypes.elementType,
  }),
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
   * The controlled value of the radio item that should be currently selected.
   */
  value: PropTypes.any,
} as any;

export default Menu2RadioGroup;
