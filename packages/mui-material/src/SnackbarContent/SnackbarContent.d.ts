import * as React from 'react';
import { SxProps } from '@mui/system';
import { OverridableStringUnion } from '@mui/types';
import { Theme } from '../styles';
import { InternalStandardProps as StandardProps } from '../internal';
import { PaperOwnProps, PaperProps } from '../Paper';
import { SnackbarContentClasses } from './snackbarContentClasses';

export interface SnackbarContentPropsVariantOverrides {}

export interface SnackbarContentProps extends StandardProps<PaperProps, 'children' | 'variant'> {
  /**
   * The action to display. It renders after the message, at the end of the snackbar.
   */
  action?: React.ReactNode;
  /**
   * Override or extend the styles applied to the component.
   */
  classes?: Partial<SnackbarContentClasses> | undefined;
  /**
   * The message to display.
   */
  message?: React.ReactNode;
  /**
   * The ARIA role attribute of the element.
   * @default 'alert'
   */
  role?: PaperProps['role'] | undefined;
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx?: SxProps<Theme> | undefined;
  /**
   * The variant to use.
   * If it's not set, the component uses the default variant of Paper.
   */
  variant?:
    | OverridableStringUnion<
        NonNullable<PaperOwnProps['variant']>,
        SnackbarContentPropsVariantOverrides
      >
    | undefined;
}

/**
 *
 * Demos:
 *
 * - [Snackbar](https://next.mui.com/material-ui/react-snackbar/)
 *
 * API:
 *
 * - [SnackbarContent API](https://next.mui.com/material-ui/api/snackbar-content/)
 * - inherits [Paper API](https://next.mui.com/material-ui/api/paper/)
 */
export default function SnackbarContent(props: SnackbarContentProps): React.JSX.Element;
