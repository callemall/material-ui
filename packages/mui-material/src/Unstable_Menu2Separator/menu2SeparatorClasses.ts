import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2SeparatorClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type Menu2SeparatorClassKey = keyof Menu2SeparatorClasses;

export function getMenu2SeparatorUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2Separator', slot);
}

const menu2SeparatorClasses: Menu2SeparatorClasses = generateUtilityClasses('MuiMenu2Separator', [
  'root',
]);

export default menu2SeparatorClasses;
