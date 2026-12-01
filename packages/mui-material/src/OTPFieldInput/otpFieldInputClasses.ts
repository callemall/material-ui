import generateUtilityClass from '@mui/utils/generateUtilityClass';
import generateUtilityClasses from '@mui/utils/generateUtilityClasses';

export interface OTPFieldInputClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type OTPFieldInputClassKey = keyof OTPFieldInputClasses;

export function getOTPFieldInputUtilityClass(slot: string): string {
  return generateUtilityClass('MuiOTPFieldInput', slot);
}

const otpFieldInputClasses: OTPFieldInputClasses = generateUtilityClasses('MuiOTPFieldInput', [
  'root',
]);

export default otpFieldInputClasses;
