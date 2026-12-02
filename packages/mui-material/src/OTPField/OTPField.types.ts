import type * as React from 'react';
import type { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import type { useRender } from '@base-ui/react/use-render';
import type { OverridableStringUnion } from '@mui/types';
import type { FormControlProps } from '../FormControl';
import type { FormHelperTextProps } from '../FormHelperText';
import type { FormLabelProps } from '../FormLabel';
import type { CreateSlotsAndSlotProps, SlotComponentProps } from '../utils/types';
import type { OTPFieldClasses } from './otpFieldClasses';

type RootProps = BaseOTPField.Root.Props;
type RootHTMLProps = React.HTMLAttributes<HTMLDivElement>;

interface OTPFieldBehaviorProps {
  /**
   * The autocomplete hint for the first character input and the form input.
   * @default 'one-time-code'
   */
  autoComplete?: RootProps['autoComplete'] | undefined;
  /**
   * Submit the associated form when the code becomes complete.
   * @default false
   */
  autoSubmit?: RootProps['autoSubmit'] | undefined;
  /**
   * The initial code for an uncontrolled field.
   * @default ''
   */
  defaultValue?: RootProps['defaultValue'] | undefined;
  /** Disable all the character inputs and omit the code from form submission. */
  disabled?: RootProps['disabled'] | undefined;
  /** The ID of the form that owns the field. */
  form?: RootProps['form'] | undefined;
  /** The ID of the first character input. Subsequent input IDs are derived from it. */
  id?: RootProps['id'] | undefined;
  /** The virtual keyboard hint. Defaults to the keyboard for the validation type. */
  inputMode?: RootProps['inputMode'] | undefined;
  /**
   * The number of characters in the code. When passing children, match the number of OTPFieldInput elements.
   * @default 6
   */
  length?: RootProps['length'] | undefined;
  /**
   * Mask the characters as they are entered.
   * @default false
   */
  mask?: RootProps['mask'] | undefined;
  /** The name used to submit the field value as one string. */
  name?: RootProps['name'] | undefined;
  /** Normalize the filtered code before it is stored. The function should be idempotent. */
  normalizeValue?: RootProps['normalizeValue'] | undefined;
  /** Called with the new code and the change details. The change can be canceled. */
  onValueChange?: RootProps['onValueChange'] | undefined;
  /** Called when the code becomes complete or a complete code is pasted, before optional form submission. */
  onValueComplete?: RootProps['onValueComplete'] | undefined;
  /** Called with the attempted input when filtering or normalization rejects characters. */
  onValueInvalid?: RootProps['onValueInvalid'] | undefined;
  /** Keep the field focusable while preventing edits. */
  readOnly?: RootProps['readOnly'] | undefined;
  /** Require a complete code before form submission. */
  required?: RootProps['required'] | undefined;
  /**
   * The set of characters accepted in the code.
   * @default 'numeric'
   */
  validationType?: RootProps['validationType'] | undefined;
  /** The code when controlling the field. Use an empty string for an empty field. */
  value?: RootProps['value'] | undefined;
}

/**
 * The field container, character group, and supporting text slots.
 */
export interface OTPFieldSlots {
  /**
   * The outer field container.
   * @default FormControl
   */
  root: React.ElementType;
  /**
   * The visible field label.
   * @default FormLabel
   */
  label: React.ElementType;
  /**
   * The row that groups the character inputs and optional separators.
   * @default 'div'
   */
  group: React.ElementType;
  /**
   * The supporting or error text.
   * @default FormHelperText
   */
  formHelperText: React.ElementType;
}

export interface OTPFieldPropsColorOverrides {}
export interface OTPFieldPropsSizeOverrides {}

export interface OTPFieldOwnerState extends OTPFieldProps {
  color: NonNullable<OTPFieldProps['color']>;
  fullWidth: boolean;
  getInputAriaLabel: NonNullable<OTPFieldProps['getInputAriaLabel']>;
  length: number;
  size: NonNullable<OTPFieldProps['size']>;
  variant: NonNullable<OTPFieldProps['variant']>;
  error: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
}

type GroupProps = Omit<
  RootProps,
  Exclude<keyof OTPFieldBehaviorProps, 'id'> | 'role' | 'className' | 'style'
> &
  Pick<RootHTMLProps, 'className' | 'style'>;
type LabelRenderProps = Pick<
  useRender.ComponentProps<'label', BaseOTPField.Root.State, React.ComponentPropsWithRef<'label'>>,
  'render'
>;
type LayoutSlotProps<Props, Overrides> = SlotComponentProps<
  React.FC<Props>,
  // Keep functions out of the object form so slot callbacks have their return value checked.
  Overrides & Partial<Record<'children' | 'component' | 'apply', undefined>>,
  OTPFieldOwnerState
>;

export interface OTPFieldRootSlotPropsOverrides {}
export interface OTPFieldLabelSlotPropsOverrides {}
export interface OTPFieldGroupSlotPropsOverrides {}
export interface OTPFieldFormHelperTextSlotPropsOverrides {}

export type OTPFieldSlotsAndSlotProps = CreateSlotsAndSlotProps<
  OTPFieldSlots,
  {
    root: LayoutSlotProps<
      FormControlProps,
      OTPFieldRootSlotPropsOverrides &
        Partial<Record<'disabled' | 'error' | 'required' | 'size' | 'variant', undefined>>
    >;
    label: LayoutSlotProps<FormLabelProps, OTPFieldLabelSlotPropsOverrides & LabelRenderProps>;
    /** Props for the input group. Its render callback receives the current field state. */
    group: LayoutSlotProps<
      GroupProps,
      OTPFieldGroupSlotPropsOverrides & Pick<FormControlProps, 'sx'>
    >;
    formHelperText: LayoutSlotProps<
      FormHelperTextProps,
      OTPFieldFormHelperTextSlotPropsOverrides & Pick<RootProps, 'render'>
    >;
  }
>;

export interface OTPFieldProps
  extends
    OTPFieldBehaviorProps,
    Omit<
      Pick<RootHTMLProps, keyof RootHTMLProps & keyof RootProps>,
      keyof OTPFieldBehaviorProps | 'children'
    > {
  /** Focus the first character input on mount. */
  autoFocus?: boolean | undefined;
  /** Character inputs and optional decorative separators. When omitted, the field renders one OTPFieldInput per character. */
  children?: React.ReactNode;
  /** Override or extend the styles applied to the component. */
  classes?: Partial<OTPFieldClasses> | undefined;
  /** A CSS class name applied to the outer root element. */
  className?: string | undefined;
  /**
   * The theme palette color of the label and active character when the field is focused.
   * To use a [custom palette color](https://mui.com/material-ui/customization/palette/#custom-colors)
   * in TypeScript, augment `OTPFieldPropsColorOverrides`.
   * @default 'primary'
   */
  color?:
    | OverridableStringUnion<
        'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning',
        OTPFieldPropsColorOverrides
      >
    | undefined;
  /**
   * Display the field in an error state.
   * @default false
   */
  error?: boolean | undefined;
  /**
   * Override the field's displayed focus state without moving keyboard focus.
   * Setting this to true highlights the current character, or the next character when the field is idle.
   */
  focused?: boolean | undefined;
  /**
   * If `true`, the field fills its container and the character inputs share the available width equally.
   * @default false
   */
  fullWidth?: boolean | undefined;
  /**
   * Accessible name for a character after the first. Positions start at one.
   * For localization purposes, you can use the provided [translations](https://mui.com/material-ui/guides/localization/).
   * @default function defaultGetInputAriaLabel(position: number, length: number) {
   *   return `Character ${position} of ${length}`;
   * }
   */
  getInputAriaLabel?: ((position: number, length: number) => string) | undefined;
  /** The supporting or error text displayed below the inputs. */
  helperText?: React.ReactNode;
  /** A ref to the first visible character input. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** The label associated with the first character input. */
  label?: React.ReactNode;
  /**
   * Replaces the outer field element while preserving its styles and behavior.
   * Accepts an element or a function that receives the root props and the current field state.
   */
  render?: RootProps['render'] | undefined;
  /**
   * The size of the field. Augment `OTPFieldPropsSizeOverrides` to add a custom size.
   * @default 'medium'
   */
  size?: OverridableStringUnion<'small' | 'medium', OTPFieldPropsSizeOverrides> | undefined;
  /** Props for the root, label, group, and formHelperText slots. */
  slotProps?: OTPFieldSlotsAndSlotProps['slotProps'] | undefined;
  /** Components used to render the field's slots. */
  slots?: OTPFieldSlotsAndSlotProps['slots'] | undefined;
  /** System styles for the outer root element. */
  sx?: FormControlProps['sx'] | undefined;
  /**
   * The variant used for each character input.
   * @default 'outlined'
   */
  variant?: FormControlProps['variant'] | undefined;
}
