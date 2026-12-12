import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import generateUtilityClass from '@mui/utils/generateUtilityClass';

export interface Menu2ItemClasses {
  /** Styles applied to the root element. */
  root: string;
  /** State class applied to the root element if highlighted. */
  highlighted: string;
  /** State class applied to the root element if `disabled={true}`. */
  disabled: string;
  /** Styles applied to the root element if `divider={true}`. */
  divider: string;
  /** Styles applied to the root element unless `disableGutters={true}`. */
  gutters: string;
  /** Styles applied to the root element if `inset={true}`. */
  inset: string;
  /** Styles applied to the start adornment element. */
  startAdornment: string;
  /** Styles applied to the end adornment element. */
  endAdornment: string;
}

export type Menu2ItemClassKey = keyof Menu2ItemClasses;

export function getMenu2ItemUtilityClass(slot: string): string {
  return generateUtilityClass('MuiMenu2Item', slot);
}

const menu2ItemClasses: Menu2ItemClasses = generateUtilityClasses('MuiMenu2Item', [
  'root',
  'highlighted',
  'disabled',
  'divider',
  'gutters',
  'inset',
  'startAdornment',
  'endAdornment',
]);

export default menu2ItemClasses;
