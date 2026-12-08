import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';
import type { Menu2ItemClasses } from '../Unstable_Menu2Item/menu2ItemClasses';

export interface Menu2CheckboxItemClasses extends Menu2ItemClasses {
  /** Styles applied to the indicator element. */
  indicator: string;
  /** Styles applied to the icon inside the indicator. */
  indicatorIcon: string;
  /** State class applied to the root element if `checked={true}`. */
  checked: string;
}

export type Menu2CheckboxItemClassKey = keyof Menu2CheckboxItemClasses;

export function getMenu2CheckboxItemUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2CheckboxItem', slot);
}

const menu2CheckboxItemClasses: Menu2CheckboxItemClasses = generateUtilityClasses(
  'MuiMenu2CheckboxItem',
  [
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
  ],
);

export default menu2CheckboxItemClasses;
