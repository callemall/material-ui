import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';
import type { Menu2ItemClasses } from '../Unstable_Menu2Item/menu2ItemClasses';

export interface Menu2RadioItemClasses extends Menu2ItemClasses {
  /** Styles applied to the indicator element. */
  indicator: string;
  /** Styles applied to the icon inside the indicator. */
  indicatorIcon: string;
  /** State class applied to the root element if the item is checked. */
  checked: string;
}

export type Menu2RadioItemClassKey = keyof Menu2RadioItemClasses;

export function getMenu2RadioItemUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2RadioItem', slot);
}

const menu2RadioItemClasses: Menu2RadioItemClasses = generateUtilityClasses('MuiMenu2RadioItem', [
  'root',
  'highlighted',
  'disabled',
  'divider',
  'gutters',
  'inset',
  'startAdornment',
  'endAdornment',
  'checked',
  'indicator',
  'indicatorIcon',
]);

export default menu2RadioItemClasses;
