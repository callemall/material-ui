'use client';

import * as React from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import type { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import { useRender } from '@base-ui/react/use-render';
import { useDefaultProps } from '../DefaultPropsProvider';
import FormControlContext from '../FormControl/FormControlContext';
import FilledInput from '../FilledInput';
import Input from '../Input';
import type { InputBaseProps } from '../InputBase';
import OutlinedInput from '../OutlinedInput';
import type { Interpolation } from '../styles';
import { styled } from '../zero-styled';
import type { OTPFieldOwnerState } from '../OTPField/OTPField.types';
import { useOTPFieldContext } from '../OTPField/OTPFieldContext';
import type { OTPFieldInputProps } from './OTPFieldInput';

interface RenderInputProps extends React.ComponentPropsWithoutRef<'input'> {
  as?: React.ElementType | undefined;
  ownerState?: object | undefined;
  otpFieldOnFocus?: React.FocusEventHandler<HTMLInputElement> | undefined;
  render?: useRender.RenderProp | undefined;
}

/** @ignore - internal component. */
const RenderInput = React.forwardRef(function RenderInput(
  { as: InputSlot, ownerState, otpFieldOnFocus, render, ...inputProps }: RenderInputProps,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  // The label, displayed character, and form entry belong to OTPField.
  const inputRender = React.isValidElement<React.ComponentPropsWithoutRef<'input'>>(render)
    ? React.cloneElement(render, { id: inputProps.id, value: inputProps.value, name: undefined })
    : render;
  return useRender({
    defaultTagName: 'input',
    render:
      inputRender ??
      (InputSlot && <InputSlot {...(typeof InputSlot !== 'string' && { ownerState })} />),
    // Let Material mark this input focused before Base UI can redirect focus to an earlier input.
    props: mergeProps<'input'>({ onFocus: otpFieldOnFocus }, inputProps),
    ref,
  });
});

const containerStyles: Interpolation<{ fullWidth?: boolean | undefined }> = {
  minWidth: 0,
  variants: [{ props: { fullWidth: true }, style: { flex: '1 1 0' } }],
};

const variantComponent = {
  standard: { InputComponent: styled(Input)(containerStyles), name: 'MuiInput' },
  filled: { InputComponent: styled(FilledInput)(containerStyles), name: 'MuiFilledInput' },
  outlined: { InputComponent: styled(OutlinedInput)(containerStyles), name: 'MuiOutlinedInput' },
};

interface OTPFieldInputElementProps extends React.ComponentPropsWithoutRef<'input'> {
  fieldState: OTPFieldOwnerState;
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  render: BaseOTPField.Input.Props['render'];
  state: BaseOTPField.Input.State;
}

// The outer FormControl represents one code. Each character publishes only its index.
const noop = () => {};
const characterFormControl = {
  adornedStart: false,
  onBlur: noop,
  onEmpty: noop,
  onFilled: noop,
  registerEffect: noop,
  setAdornedStart: noop,
};

/** @ignore - internal component. */
const InputElement = React.forwardRef(function InputElement(
  { fieldState, inputRef, render, state, onFocus, ...inputProps }: OTPFieldInputElementProps,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  const { InputComponent, name } = variantComponent[fieldState.variant];
  const { slots } = useDefaultProps<{
    slots?: { input?: InputBaseProps['inputComponent'] | undefined } | undefined;
  }>({
    props: {},
    // Read the selected Material input's slot so it receives the OTP handlers and ref.
    // eslint-disable-next-line mui/material-ui-name-matches-component-name
    name,
  });
  const themedInput = slots?.input;
  const inputRender: RenderInputProps['render'] =
    typeof render === 'function' ? (props) => render(props, state) : render;
  const htmlInputProps = { ...inputProps, ref, render: inputRender, otpFieldOnFocus: onFocus };
  const formControl = React.useContext(FormControlContext);
  const { activeIndex, setFocusedIndex } = useOTPFieldContext();
  const color = formControl?.color ?? fieldState.color;
  const focused =
    state.index === activeIndex &&
    !inputProps.disabled &&
    (formControl?.focused ?? fieldState.focused ?? state.focused);
  const characterState = React.useMemo(
    () => ({
      ...formControl,
      ...characterFormControl,
      color,
      filled: state.filled,
      focused,
      onFocus: () => setFocusedIndex(state.index),
    }),
    [formControl, color, state.filled, state.index, focused, setFocusedIndex],
  );

  return (
    <FormControlContext.Provider value={characterState}>
      <InputComponent
        disabled={inputProps.disabled}
        error={fieldState.error}
        fullWidth={fieldState.fullWidth}
        readOnly={inputProps.readOnly}
        size={fieldState.size}
        type={inputProps.type}
        autoFocus={inputProps.autoFocus}
        {...(fieldState.variant === 'filled' && { hiddenLabel: true })}
        slots={themedInput ? { input: RenderInput } : undefined}
        inputComponent={themedInput ?? RenderInput}
        inputRef={inputRef}
        slotProps={{ input: htmlInputProps }}
      />
    </FormControlContext.Provider>
  );
});

const OTPFieldInputElement = styled(InputElement, { name: 'MuiOTPFieldInput', slot: 'Root' })<{
  ownerState: OTPFieldInputProps;
}>(({ theme, fieldState }) => ({
  width: fieldState.fullWidth ? '100%' : theme.spacing(fieldState.size === 'small' ? 5 : 6),
  paddingInline: 0,
  textAlign: 'center',
  fontVariantNumeric: 'tabular-nums',
}));

export default OTPFieldInputElement;
