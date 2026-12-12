import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2PopupClasses {
  /** Styles applied to the Paper element, the menu surface. */
  root: string;
  /** Styles applied to the portal element, which contains the menu and its backdrops. */
  portal: string;
  /** Styles applied to the element that positions the menu surface. */
  positioner: string;
  /** Styles applied to the visual backdrop element. */
  backdrop: string;
  /** Styles applied to the list element, which contains the items. */
  list: string;
}

export type Menu2PopupClassKey = keyof Menu2PopupClasses;

export function getMenu2PopupUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2Popup', slot);
}

const menu2PopupClasses: Menu2PopupClasses = generateUtilityClasses('MuiMenu2Popup', [
  'root',
  'portal',
  'positioner',
  'backdrop',
  'list',
]);

export default menu2PopupClasses;
