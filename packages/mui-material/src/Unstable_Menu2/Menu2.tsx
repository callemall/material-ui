'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import exactProp from '@mui/utils/exactProp';
import useEventCallback from '@mui/utils/useEventCallback';
import useEnhancedEffect from '@mui/utils/useEnhancedEffect';
import { useRtl } from '@mui/system/RtlProvider';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { useDefaultProps } from '../DefaultPropsProvider';
import getActiveElement from '../utils/getActiveElement';
import { isOutsideMenuTree } from './menu2Utils';
import Menu2ModalContext from './Menu2ModalContext';
import Menu2FinalFocusContext from './Menu2FinalFocusContext';

/**
 * Controls a menu without rendering a DOM element.
 * Use `MuiMenu2.defaultProps` to set behavior defaults in the theme.
 *
 * Demos:
 *
 * - [Menu v2](https://next.mui.com/material-ui/react-menu2/)
 *
 * API:
 *
 * - [Menu2 API](https://next.mui.com/material-ui/api/menu-2/)
 */
function Menu2(inProps: Menu2Props) {
  const props = useDefaultProps({ props: inProps, name: 'MuiMenu2' });
  const {
    children,
    actionsRef,
    defaultOpen,
    disabled,
    highlightItemOnHover,
    loopFocus,
    modal = true,
    onOpenChange,
    onOpenChangeComplete,
    open,
  } = props;
  const isRtl = useRtl();
  const [hoverOpen, setHoverOpen] = React.useState(false);
  const customFinalFocusRef = React.useRef(false);
  const openRef = React.useRef(open);
  useEnhancedEffect(() => {
    openRef.current = open;
    // A controlled menu can reopen through its prop without an open event.
    if (open === false && hoverOpen) {
      setHoverOpen(false);
    }
  }, [open, hoverOpen]);
  const handleOpenChange = useEventCallback<NonNullable<Menu2Props['onOpenChange']>>(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (eventDetails.isCanceled) {
        return;
      }
      if (nextOpen) {
        setHoverOpen(eventDetails.reason === 'trigger-hover');
      }
      const trigger = eventDetails.trigger as HTMLElement | undefined;
      if (
        !nextOpen &&
        eventDetails.reason === 'item-press' &&
        !customFinalFocusRef.current &&
        trigger?.isConnected
      ) {
        const previous = getActiveElement(trigger.ownerDocument) as HTMLElement | null;
        // Like Base UI, keep focus that onOpenChange moved out of the menu.
        const popup = (eventDetails.event.target as Element | null)?.closest('[data-rootownerid]');
        if (popup && isOutsideMenuTree(previous, popup)) {
          return;
        }
        // Like classic Menu, focus the trigger before a Dialog that the item opens saves its return target.
        trigger.focus({ preventScroll: true });
        // A controlled menu can ignore the close. Then focus goes back into the menu.
        queueMicrotask(() => {
          if (openRef.current && getActiveElement(trigger.ownerDocument) === trigger) {
            previous?.focus({ preventScroll: true });
          }
        });
      }
    },
  );

  return (
    <DirectionProvider direction={isRtl ? 'rtl' : 'ltr'}>
      <BaseMenu.Root
        actionsRef={actionsRef}
        defaultOpen={defaultOpen}
        disabled={disabled}
        highlightItemOnHover={highlightItemOnHover}
        loopFocus={loopFocus}
        // Material UI owns the modal state. ModalManager locks the scroll and
        // an internal popup layer blocks outside clicks.
        modal={false}
        onOpenChange={handleOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        open={open}
      >
        <Menu2FinalFocusContext.Provider value={customFinalFocusRef}>
          <Menu2ModalContext.Provider value={modal && !hoverOpen}>
            {children}
          </Menu2ModalContext.Provider>
        </Menu2FinalFocusContext.Provider>
      </BaseMenu.Root>
    </DirectionProvider>
  );
}

export type Menu2ChangeEventDetails = BaseMenu.Root.ChangeEventDetails;

export type Menu2ChangeEventReason = BaseMenu.Root.ChangeEventReason;

export type Menu2Actions = BaseMenu.Root.Actions;

/**
 * Controls a menu without rendering an element.
 * Place `Menu2Trigger` and `Menu2Popup` inside this component.
 */
export interface Menu2Props extends Pick<
  BaseMenu.Root.Props,
  'defaultOpen' | 'disabled' | 'highlightItemOnHover' | 'loopFocus' | 'open'
> {
  /**
   * A ref to imperative actions.
   * - `unmount`: Ends the closing phase of the menu after an externally controlled closing animation finishes.
   *   Call `preventUnmountOnClose()` in `onOpenChange` first, otherwise the menu completes closing on its own.
   *   Whether it leaves the DOM is decided by `keepMounted` on `Menu2Popup`.
   * - `close`: Closes the menu imperatively when called.
   */
  actionsRef?: React.RefObject<Menu2Actions | null> | undefined;
  /**
   * The menu trigger and popup.
   */
  children?: React.ReactNode;
  /**
   * Determines if the menu enters a modal state when open.
   * - `true`: the page scroll is locked, and an internal popup layer blocks pointer interactions outside the menu.
   * - `false`: user interaction with the rest of the document is allowed.
   *
   * Nested menus ignore this prop, and menus opened by hover are never modal.
   * @default true
   */
  modal?: boolean | undefined;
  /**
   * Event handler called when the menu is opened or closed.
   * @param {boolean} open The new open state.
   * @param {object} eventDetails The reason for the change and the native event.
   */
  onOpenChange?: ((open: boolean, eventDetails: Menu2ChangeEventDetails) => void) | undefined;
  /**
   * Event handler called after the opening or closing animation completes.
   * @param {boolean} open Whether the menu is open.
   */
  onOpenChangeComplete?: BaseMenu.Root.Props['onOpenChangeComplete'] | undefined;
}

Menu2.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * A ref to imperative actions.
   * - `unmount`: Ends the closing phase of the menu after an externally controlled closing animation finishes.
   *   Call `preventUnmountOnClose()` in `onOpenChange` first, otherwise the menu completes closing on its own.
   *   Whether it leaves the DOM is decided by `keepMounted` on `Menu2Popup`.
   * - `close`: Closes the menu imperatively when called.
   */
  actionsRef: PropTypes.shape({
    current: PropTypes.shape({
      close: PropTypes.func.isRequired,
      unmount: PropTypes.func.isRequired,
    }),
  }),
  /**
   * The menu trigger and popup.
   */
  children: PropTypes.node,
  /**
   * Whether the menu is initially open.
   *
   * To render a controlled menu, use the `open` prop instead.
   * @default false
   */
  defaultOpen: PropTypes.bool,
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled: PropTypes.bool,
  /**
   * Whether moving the pointer over items should highlight them.
   * Disabling this prop allows CSS `:hover` to be differentiated from the `:focus` (`data-highlighted`) state.
   * @default true
   */
  highlightItemOnHover: PropTypes.bool,
  /**
   * Whether to loop keyboard focus back to the first item
   * when the end of the list is reached while using the arrow keys.
   * @default true
   */
  loopFocus: PropTypes.bool,
  /**
   * Determines if the menu enters a modal state when open.
   * - `true`: the page scroll is locked, and an internal popup layer blocks pointer interactions outside the menu.
   * - `false`: user interaction with the rest of the document is allowed.
   *
   * Nested menus ignore this prop, and menus opened by hover are never modal.
   * @default true
   */
  modal: PropTypes.bool,
  /**
   * Event handler called when the menu is opened or closed.
   * @param {boolean} open The new open state.
   * @param {object} eventDetails The reason for the change and the native event.
   */
  onOpenChange: PropTypes.func,
  /**
   * Event handler called after the opening or closing animation completes.
   * @param {boolean} open Whether the menu is open.
   */
  onOpenChangeComplete: PropTypes.func,
  /**
   * Whether the menu is currently open.
   */
  open: PropTypes.bool,
} as any;

if (process.env.NODE_ENV !== 'production') {
  // eslint-disable-next-line
  (Menu2 as any)['propTypes' + ''] = exactProp(Menu2.propTypes);
}

export default Menu2;
