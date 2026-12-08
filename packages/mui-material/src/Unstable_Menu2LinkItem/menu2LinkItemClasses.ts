import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';
import type { Menu2ItemClasses } from '../Unstable_Menu2Item/menu2ItemClasses';

export interface Menu2LinkItemClasses extends Omit<Menu2ItemClasses, 'disabled'> {}

export type Menu2LinkItemClassKey = keyof Menu2LinkItemClasses;

export function getMenu2LinkItemUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2LinkItem', slot);
}

const menu2LinkItemClasses: Menu2LinkItemClasses = generateUtilityClasses('MuiMenu2LinkItem', [
  'root',
  'highlighted',
  'divider',
  'gutters',
  'inset',
  'startAdornment',
  'endAdornment',
]);

export default menu2LinkItemClasses;
