'use client';

import * as React from 'react';
import type { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import { useRender } from '@base-ui/react/use-render';
import { styled } from '../zero-styled';
import type { OTPFieldOwnerState } from '../OTPField/OTPField.types';
import type { OTPFieldInputProps } from './OTPFieldInput';

interface OTPFieldInputElementProps extends React.ComponentPropsWithoutRef<'input'> {
  fieldState: OTPFieldOwnerState;
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  render: BaseOTPField.Input.Props['render'];
  state: BaseOTPField.Input.State;
}

/** @ignore - internal component. */
const InputElement = React.forwardRef(function InputElement(
  { fieldState, inputRef, render, state, ...inputProps }: OTPFieldInputElementProps,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  // useRender attaches Base UI's input ref, the field's inputRef, and any ref on the render element.
  return useRender({
    defaultTagName: 'input',
    render: typeof render === 'function' ? (props) => render(props, state) : render,
    props: inputProps,
    ref: [ref, inputRef ?? null],
  });
});

const OTPFieldInputElement = styled(InputElement, { name: 'MuiOTPFieldInput', slot: 'Root' })<{
  ownerState: OTPFieldInputProps;
}>(({ theme, fieldState }) => {
  const { palette, shape } = theme.vars || theme;
  const small = fieldState.size === 'small';

  return {
    ...theme.typography.body1,
    boxSizing: 'border-box',
    width: theme.spacing(small ? 5 : 6),
    flex: fieldState.fullWidth ? '1 1 0' : undefined,
    minWidth: 0,
    height: theme.spacing(small ? 5 : 7),
    padding: 0,
    textAlign: 'center',
    fontVariantNumeric: 'tabular-nums',
    color: palette.text.primary,
    backgroundColor: 'transparent',
    border: '1px solid',
    borderColor: fieldState.error ? palette.error.main : palette.text.secondary,
    borderRadius: shape.borderRadius,
    '&:focus': {
      outline: '2px solid',
      outlineColor:
        palette[fieldState.error ? 'error' : fieldState.color]?.main ?? palette.primary.main,
      outlineOffset: -2,
    },
    '&:disabled': {
      color: palette.text.disabled,
      borderColor: palette.action.disabled,
    },
  };
});

export default OTPFieldInputElement;
