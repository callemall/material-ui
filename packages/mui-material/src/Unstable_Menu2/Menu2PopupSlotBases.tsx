'use client';
import { styled } from '../zero-styled';
import memoTheme from '../utils/memoTheme';
import Paper from '../Paper';
import menu2PopupClasses from '../Unstable_Menu2Popup/menu2PopupClasses';
import menu2SubmenuPopupClasses from '../Unstable_Menu2SubmenuPopup/menu2SubmenuPopupClasses';

// Keep the list padding visible when keyboard navigation scrolls an item into view.
const listPadding = 'var(--Menu2-listPadding, 8px)';

// The bases apply the MuiMenu2Popup theme styles. The submenu wrappers add the
// MuiMenu2SubmenuPopup styles after them, and sx runs on the outermost component.
/**
 * @ignore - internal component.
 */
export const Menu2PortalBase = styled('div', { name: 'MuiMenu2Popup', slot: 'portal' })(
  memoTheme(({ theme }) => ({
    // Keep Base UI's interaction backdrop and the popup in one stacking context.
    // This layer has no full-screen box, so non-modal menus remain click-through.
    // Keep it out of layout so it does not resize the anchor when content changes.
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    zIndex: (theme.vars || theme).zIndex.modal,
    // Base UI hides the positioner after its exit transition, but retains the
    // portal with keepMounted. Hide this layer too, including its own styles.
    [`&:has(> .${menu2PopupClasses.positioner}[hidden], > .${menu2SubmenuPopupClasses.positioner}[hidden])`]:
      { display: 'none' },
  })),
);

export const Menu2PositionerBase = styled('div', { name: 'MuiMenu2Popup', slot: 'positioner' })({
  // The portal controls page stacking. Keep the popup above its sibling backdrops.
  zIndex: 1,
});

export const Menu2RootBase = styled(Paper, { name: 'MuiMenu2Popup', slot: 'root' })({
  outline: 0,
  // Support momentum scrolling on iOS versions before 13.
  WebkitOverflowScrolling: 'touch',
  // The popup has no full-screen Modal. Limit its height to the viewport
  // and the space available at the anchor, not to its parent's height.
  maxHeight: 'min(calc(100vh - 96px), var(--available-height))',
  maxWidth: 'var(--available-width)',
  overflowY: 'auto',
  scrollPaddingBlock: listPadding,
  // Grow uses the origin that Base UI sets on the positioner.
  transformOrigin: 'var(--transform-origin)',
});

export const Menu2ListBase = styled('div', { name: 'MuiMenu2Popup', slot: 'list' })({
  position: 'relative',
  // The margin and list style also reset a `ul` from `slotProps.list.render`.
  margin: 0,
  paddingBlock: listPadding,
  paddingInline: 0,
  listStyle: 'none',
  // The items, not the list, show focus.
  outline: 0,
});
