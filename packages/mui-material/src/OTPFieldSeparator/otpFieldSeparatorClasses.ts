import generateUtilityClass from '@mui/utils/generateUtilityClass';
import generateUtilityClasses from '@mui/utils/generateUtilityClasses';

export interface OTPFieldSeparatorClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type OTPFieldSeparatorClassKey = keyof OTPFieldSeparatorClasses;

export function getOTPFieldSeparatorUtilityClass(slot: string): string {
  return generateUtilityClass('MuiOTPFieldSeparator', slot);
}

const otpFieldSeparatorClasses: OTPFieldSeparatorClasses = generateUtilityClasses(
  'MuiOTPFieldSeparator',
  ['root'],
);

export default otpFieldSeparatorClasses;
