import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2GroupLabelClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type Menu2GroupLabelClassKey = keyof Menu2GroupLabelClasses;

export function getMenu2GroupLabelUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2GroupLabel', slot);
}

const menu2GroupLabelClasses: Menu2GroupLabelClasses = generateUtilityClasses(
  'MuiMenu2GroupLabel',
  ['root'],
);

export default menu2GroupLabelClasses;
