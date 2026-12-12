'use client';
import { styled } from '../zero-styled';
import memoTheme from '../utils/memoTheme';
import buttonBaseClasses from '../ButtonBase/buttonBaseClasses';

// A focused disabled item has full opacity, so its adornments keep the disabled opacity.
export const menu2FocusedDisabledItemChild = `.${buttonBaseClasses.disabled}.${buttonBaseClasses.focusVisible} > &`;

/**
 * @ignore - internal component.
 */
export const Menu2ItemStartAdornment = styled('span', {
  name: 'MuiMenu2Item',
  slot: 'startAdornment',
})(
  memoTheme(({ theme }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    minWidth: 36,
    color: (theme.vars || theme).palette.action.active,
    [menu2FocusedDisabledItemChild]: {
      opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
  })),
);

/**
 * @ignore - internal component.
 */
export const Menu2ItemEndAdornment = styled('span', {
  name: 'MuiMenu2Item',
  slot: 'endAdornment',
})(
  memoTheme(({ theme }) => ({
    ...theme.typography.body2,
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    marginLeft: 'auto',
    paddingLeft: 16,
    color: (theme.vars || theme).palette.text.secondary,
    [menu2FocusedDisabledItemChild]: {
      opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
  })),
);
