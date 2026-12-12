import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2GroupClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type Menu2GroupClassKey = keyof Menu2GroupClasses;

export function getMenu2GroupUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2Group', slot);
}

const menu2GroupClasses: Menu2GroupClasses = generateUtilityClasses('MuiMenu2Group', ['root']);

export default menu2GroupClasses;
