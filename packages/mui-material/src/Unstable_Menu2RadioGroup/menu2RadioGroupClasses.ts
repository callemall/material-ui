import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2RadioGroupClasses {
  /** Styles applied to the root element. */
  root: string;
  /** State class applied to the root element if `disabled={true}`. */
  disabled: string;
}

export type Menu2RadioGroupClassKey = keyof Menu2RadioGroupClasses;

export function getMenu2RadioGroupUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2RadioGroup', slot);
}

const menu2RadioGroupClasses: Menu2RadioGroupClasses = generateUtilityClasses(
  'MuiMenu2RadioGroup',
  ['root', 'disabled'],
);

export default menu2RadioGroupClasses;
