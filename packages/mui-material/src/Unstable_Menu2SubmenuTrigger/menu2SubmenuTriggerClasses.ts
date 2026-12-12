import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';
import type { Menu2ItemClasses } from '../Unstable_Menu2Item/menu2ItemClasses';

export interface Menu2SubmenuTriggerClasses extends Menu2ItemClasses {
  /** Styles applied to the submenu indicator. */
  indicator: string;
  /** State class applied to the root element if the submenu is open. */
  open: string;
}

export type Menu2SubmenuTriggerClassKey = keyof Menu2SubmenuTriggerClasses;

export function getMenu2SubmenuTriggerUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2SubmenuTrigger', slot);
}

const menu2SubmenuTriggerClasses: Menu2SubmenuTriggerClasses = generateUtilityClasses(
  'MuiMenu2SubmenuTrigger',
  [
    'root',
    'highlighted',
    'disabled',
    'divider',
    'gutters',
    'inset',
    'startAdornment',
    'endAdornment',
    'open',
    'indicator',
  ],
);

export default menu2SubmenuTriggerClasses;
