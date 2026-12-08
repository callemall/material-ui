import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2SubmenuPopupClasses {
  /** Styles applied to the Paper element, the menu surface. */
  root: string;
  /** Styles applied to the portal element, which contains the menu. */
  portal: string;
  /** Styles applied to the element that positions the menu surface. */
  positioner: string;
  /** Styles applied to the list element, which contains the items. */
  list: string;
}

export type Menu2SubmenuPopupClassKey = keyof Menu2SubmenuPopupClasses;

export function getMenu2SubmenuPopupUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2SubmenuPopup', slot);
}

const menu2SubmenuPopupClasses: Menu2SubmenuPopupClasses = generateUtilityClasses(
  'MuiMenu2SubmenuPopup',
  ['root', 'portal', 'positioner', 'list'],
);

export default menu2SubmenuPopupClasses;
