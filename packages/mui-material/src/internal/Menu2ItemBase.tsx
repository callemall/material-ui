'use client';
import type { CSSInterpolation } from '@mui/system';
import { styled } from '../zero-styled';
import memoTheme from '../utils/memoTheme';
import ButtonBase from '../ButtonBase';
import buttonBaseClasses from '../ButtonBase/buttonBaseClasses';
import slotShouldForwardProp from '../styles/slotShouldForwardProp';
import type { Menu2ItemBaseOwnerState } from '../Unstable_Menu2/menu2ItemShared';

export function menu2ItemOverridesResolver(
  props: { ownerState: Menu2ItemStyleOwnerState },
  styles: Record<string, CSSInterpolation>,
): CSSInterpolation {
  const { ownerState } = props;

  return [
    styles.root,
    ownerState.divider && styles.divider,
    !ownerState.disableGutters && styles.gutters,
  ];
}

// ButtonBase supplies the element resets. The slot assigns the components CSS
// layer without a theme key, so the submenu trigger can add its open tint first.
/**
 * @ignore - internal component.
 */
export const Menu2ItemBaseRoot = styled(ButtonBase, {
  slot: 'root',
  shouldForwardProp: slotShouldForwardProp,
})<{ ownerState?: Menu2ItemStyleOwnerState | undefined }>(
  memoTheme(({ theme }) => ({
    ...theme.typography.body1,
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    position: 'relative',
    textDecoration: 'none',
    minHeight: 48,
    paddingTop: 6,
    paddingBottom: 6,
    boxSizing: 'border-box',
    'button:where(&)': {
      width: '100%',
      textAlign: 'start',
    },
    '&:hover': {
      textDecoration: 'none',
      backgroundColor: (theme.vars || theme).palette.action.hover,
      // Reset on touch devices, it doesn't add specificity
      '@media (hover: none)': {
        backgroundColor: 'transparent',
      },
    },
    // Inset the ring: a scrolling popup clips an outset ring.
    ...(theme.focusVisible && {
      [`&.${buttonBaseClasses.focusVisible}`]: theme.applyFocusVisible('inset'),
    }),
    [`&.${buttonBaseClasses.disabled}`]: {
      opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
    // Base UI keeps disabled items focusable. Keep the focus indicator at full opacity,
    // and use the disabled color for the label. The adornments keep the disabled opacity.
    [`&.${buttonBaseClasses.disabled}.${buttonBaseClasses.focusVisible}`]: {
      opacity: 1,
      color: (theme.vars || theme).palette.text.disabled,
      // Forced colors replace the disabled color, so use the system disabled color.
      '@media (forced-colors: active)': {
        color: 'GrayText',
      },
    },
    [theme.breakpoints.up('sm')]: {
      minHeight: 'auto',
    },
    variants: [
      {
        props: ({ ownerState }: { ownerState?: Menu2ItemStyleOwnerState | undefined }) =>
          !ownerState?.disableGutters,
        style: {
          paddingLeft: 16,
          paddingRight: 16,
        },
      },
      {
        props: { divider: true },
        style: {
          borderBottom: `1px solid ${(theme.vars || theme).palette.divider}`,
          backgroundClip: 'padding-box',
        },
      },
    ],
  })),
  // Keyboard focus without a focus ring shows a background instead.
  memoTheme(({ theme }) => ({
    ...(!theme.focusVisible && {
      [`&.${buttonBaseClasses.focusVisible}`]: {
        backgroundColor: (theme.vars || theme).palette.action.focus,
      },
    }),
  })),
);

/**
 * @ignore - internal component.
 */
const Menu2ItemBase = styled(Menu2ItemBaseRoot, {
  name: 'MuiMenu2Item',
  slot: 'root',
  overridesResolver: menu2ItemOverridesResolver,
})<{ ownerState: Menu2ItemStyleOwnerState }>({});

type Menu2ItemStyleOwnerState = Pick<Menu2ItemBaseOwnerState, 'divider' | 'disableGutters'>;

export default Menu2ItemBase;
