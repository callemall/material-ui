'use client';

import * as React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import { useDefaultProps } from '../DefaultPropsProvider';
import type { SxProps, Theme } from '../styles';
import { useOTPFieldContext } from '../OTPField/OTPFieldContext';
import OTPFieldInputElement from './OTPFieldInputElement';
import { getOTPFieldInputUtilityClass } from './otpFieldInputClasses';
import type { OTPFieldInputClasses } from './otpFieldInputClasses';

export interface OTPFieldInputProps extends Omit<
  BaseOTPField.Input.Props,
  'id' | 'name' | 'value'
> {
  /** Override or extend the styles applied to the component. */
  classes?: Partial<OTPFieldInputClasses> | undefined;
  /**
   * Pass an input element or a `(props, state) => element` callback to customize the character input.
   * Forward the supplied props and ref to a native `<input>` to preserve focus, typing, and paste.
   */
  render?: BaseOTPField.Input.Props['render'] | undefined;
  /** System styles for this character input. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * A single character in an OTPField.
 * In `render(props, state)`, `className(state)`, and `style(state)`, the state includes the
 * zero-based `index`, the character's `value`, and whether that input is `filled`.
 *
 * Demos:
 *
 * - [OTP Field](https://next.mui.com/material-ui/react-otp-field/)
 *
 * API:
 *
 * - [OTPFieldInput API](https://next.mui.com/material-ui/api/otp-field-input/)
 */
const OTPFieldInput = React.forwardRef(function OTPFieldInput(
  inProps: OTPFieldInputProps,
  ref: React.Ref<HTMLInputElement>,
) {
  const props = useDefaultProps({ props: inProps, name: 'MuiOTPFieldInput' });
  // The field supplies the character IDs, the code, and its form entry.
  const {
    classes,
    id,
    name,
    value,
    render,
    sx,
    ...other
  }: BaseOTPField.Input.Props & OTPFieldInputProps = props;
  const field = useOTPFieldContext();

  return (
    <BaseOTPField.Input
      {...other}
      ref={ref}
      render={(inputProps, state) => {
        const { ownerState } = field;
        const first = state.index === 0;
        // The first input shares the group's accessible name. The remaining inputs announce their position.
        const fieldLabelledBy = first ? field.labelledBy : undefined;
        const labelledBy =
          props['aria-labelledby'] != null ? inputProps['aria-labelledby'] : fieldLabelledBy;
        const label = first
          ? field.ariaLabel
          : (inputProps['aria-label'] ??
            (labelledBy ? undefined : ownerState.getAriaLabel(state.index + 1, state.length)));

        return (
          <OTPFieldInputElement
            {...inputProps}
            className={clsx(
              getOTPFieldInputUtilityClass('root'),
              classes?.root,
              inputProps.className,
            )}
            autoFocus={inputProps.autoFocus ?? (first && ownerState.autoFocus)}
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={
              [field.describedBy, inputProps['aria-describedby']].filter(Boolean).join(' ') ||
              undefined
            }
            aria-invalid={ownerState.error && !state.disabled ? true : inputProps['aria-invalid']}
            inputRef={first ? ownerState.inputRef : undefined}
            fieldState={ownerState}
            ownerState={props}
            render={render}
            state={state}
            sx={sx}
          />
        );
      }}
    />
  );
});

OTPFieldInput.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  children: PropTypes.node,
  /**
   * Override or extend the styles applied to the component.
   */
  classes: PropTypes.object,
  /**
   * CSS class applied to the element, or a function that
   * returns a class based on the component's state.
   */
  className: PropTypes.oneOfType([PropTypes.func, PropTypes.string]),
  /**
   * Pass an input element or a `(props, state) => element` callback to customize the character input.
   * Forward the supplied props and ref to a native `<input>` to preserve focus, typing, and paste.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * Style applied to the element, or a function that
   * returns a style object based on the component's state.
   */
  style: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  /**
   * System styles for this character input.
   */
  sx: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
    PropTypes.func,
    PropTypes.object,
  ]),
} as any;

export default OTPFieldInput;
