import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2TriggerClasses {
  /** Styles applied to the root element. */
  root: string;
  /** State class applied to the root element if `disabled={true}`. */
  disabled: string;
  /** State class applied to the root element if the menu is open. */
  open: string;
}

export type Menu2TriggerClassKey = keyof Menu2TriggerClasses;

export function getMenu2TriggerUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2Trigger', slot);
}

const menu2TriggerClasses: Menu2TriggerClasses = generateUtilityClasses('MuiMenu2Trigger', [
  'root',
  'disabled',
  'open',
]);

export default menu2TriggerClasses;
