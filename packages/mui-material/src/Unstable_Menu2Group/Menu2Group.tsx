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
import type { Menu2RootSlotProps } from '../Unstable_Menu2/menu2Utils';
import type { Menu2GroupClasses } from './menu2GroupClasses';
import { getMenu2GroupUtilityClass } from './menu2GroupClasses';

const useUtilityClasses = (ownerState: Menu2GroupProps) => {
  const { classes } = ownerState;

  const slots = {
    root: ['root'],
  };

  return composeClasses(slots, getMenu2GroupUtilityClass, classes);
};

const Menu2GroupRoot = styled('div', {
  name: 'MuiMenu2Group',
  slot: 'root',
})<{ ownerState: Menu2GroupOwnerState }>({});

/**
 *
 * Demos:
 *
 * - [Menu v2](https://next.mui.com/material-ui/react-menu2/)
 *
 * API:
 *
 * - [Menu2Group API](https://next.mui.com/material-ui/api/menu-2-group/)
 */
const Menu2Group = React.forwardRef(function Menu2Group(
  inProps: Menu2GroupProps,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const props = useDefaultProps({
    props: inProps,
    name: 'MuiMenu2Group',
  });

  const {
    className,
    classes: classesProp,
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
    <BaseMenu.Group
      ref={handleRef}
      render={(renderProps, state) => (
        <Menu2RootSlot<Menu2GroupOwnerState, Menu2GroupState>
          baseProps={renderProps}
          elementType={Menu2GroupRoot}
          ownerState={ownerState}
          render={renderProp}
          renderState={state}
          slots={slots}
          slotProps={slotProps}
          sx={sx}
        />
      )}
      className={clsx(className, classes.root)}
      style={style}
      {...other}
    />
  );
});

export type Menu2GroupState = BaseMenu.Group.State;

export interface Menu2GroupOwnerState extends Menu2GroupProps, Menu2GroupState {}

export interface Menu2GroupSlots {
  /**
   * The component that renders the root.
   * Replaces the default styled root and takes precedence over `render`.
   * @default Menu2GroupRoot
   */
  root?: React.ElementType | undefined;
}

export interface Menu2GroupSlotProps {
  root?: Menu2RootSlotProps<Menu2GroupOwnerState>['root'] | undefined;
}

export interface Menu2GroupProps extends Omit<React.HTMLAttributes<HTMLElement>, 'color'> {
  /**
   * The content of the group.
   */
  children?: React.ReactNode;
  /**
   * Override or extend the styles applied to the component.
   */
  classes?: Partial<Menu2GroupClasses> | undefined;
  /**
   * CSS class applied to the element.
   */
  className?: string | undefined;
  /**
   * The element to render, or a function that returns it.
   * Forward the props, ref, and children to preserve Material styles and the group label.
   * Applies to the default root only. Use `slots.root` to replace the styled root.
   */
  render?:
    React.ReactElement | ComponentRenderFn<Omit<HTMLProps, 'color'>, Menu2GroupState> | undefined;
  /**
   * The props used for each slot inside.
   */
  slotProps?: Menu2GroupSlotProps | undefined;
  /**
   * The components used for each slot inside.
   */
  slots?: Menu2GroupSlots | undefined;
  /**
   * Styles applied to the root element.
   */
  style?: React.CSSProperties | undefined;
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx?: SxProps<Theme> | undefined;
}

Menu2Group.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * The content of the group.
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
   * The element to render, or a function that returns it.
   * Forward the props, ref, and children to preserve Material styles and the group label.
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
} as any;

export default Menu2Group;
