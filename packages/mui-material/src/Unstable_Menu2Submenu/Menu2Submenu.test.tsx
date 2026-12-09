import Menu2SubmenuPopup from '@mui/material/Unstable_Menu2SubmenuPopup';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { act, createRenderer, fireEvent, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import Button from '@mui/material/Button';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Item, { menu2ItemClasses } from '@mui/material/Unstable_Menu2Item';
import Menu2Submenu from '@mui/material/Unstable_Menu2Submenu';
import Menu2SubmenuTrigger, {
  menu2SubmenuTriggerClasses,
} from '@mui/material/Unstable_Menu2SubmenuTrigger';

describe('<Menu2Submenu />', () => {
  const { render } = createRenderer();

  it('does not render a DOM wrapper or an implicit submenu popup', () => {
    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <div data-testid="wrapper">
            <Menu2Submenu>
              <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
            </Menu2Submenu>
          </div>
        </Menu2Popup>
      </Menu2>,
    );
    const wrapper = screen.getByTestId('wrapper');
    expect(wrapper.firstElementChild).to.equal(screen.getByRole('menuitem', { name: 'More' }));
    expect(wrapper.children).to.have.length(1);
    expect(screen.getAllByRole('menu')).to.have.length(1);
  });

  it('applies the MuiMenu2Submenu theme default props', async () => {
    render(
      <ThemeProvider
        theme={createTheme({
          components: { MuiMenu2Submenu: { defaultProps: { defaultOpen: true } } },
        })}
      >
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Submenu>
              <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );

    expect(await screen.findByRole('menu', { name: 'More' })).not.to.equal(null);
  });

  // The popup takes the focus in a frame callback, not with the render. A key
  // that arrives first lands on the body and is lost.
  async function waitForPopupFocus(popup: HTMLElement) {
    await waitFor(() => {
      expect(popup.contains(document.activeElement)).to.equal(true);
    });
  }

  [undefined, false, true].forEach((closeParentOnEsc) => {
    it.skipIf(isJsdom())(
      `handles Escape with submenu closeParentOnEsc=${closeParentOnEsc}`,
      async () => {
        const onParentOpenChange = vi.fn();
        const onSubmenuOpenChange = vi.fn();
        const { user } = render(
          <Menu2 defaultOpen modal={false} onOpenChange={onParentOpenChange}>
            <Menu2Trigger render={<Button disableRipple>Options</Button>} />
            <Menu2Popup>
              <Menu2Submenu closeParentOnEsc={closeParentOnEsc} onOpenChange={onSubmenuOpenChange}>
                <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
                <Menu2SubmenuPopup>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>,
        );
        const parentTrigger = screen.getByRole('button', { name: 'Options' });
        const submenuTrigger = screen.getByRole('menuitem', { name: 'More' });
        const parentPopup = screen.getByRole('menu', { name: 'Options' });
        await waitForPopupFocus(parentPopup);
        await act(async () => submenuTrigger.focus());
        await user.keyboard('{ArrowRight}');
        const nestedItem = await screen.findByRole('menuitem', { name: 'Nested' });
        await waitForPopupFocus(screen.getByRole('menu', { name: 'More' }));
        await act(async () => nestedItem.focus());
        onSubmenuOpenChange.mockClear();

        await user.keyboard('{Escape}');

        expect(onSubmenuOpenChange).toHaveBeenCalledExactlyOnceWith(
          false,
          expect.objectContaining({ reason: 'escape-key' }),
        );
        await waitFor(() => {
          expect(screen.queryByRole('menuitem', { name: 'Nested' })).to.equal(null);
        });
        if (closeParentOnEsc) {
          expect(onParentOpenChange).toHaveBeenCalledExactlyOnceWith(
            false,
            expect.objectContaining({ reason: 'escape-key' }),
          );
          await waitFor(() => {
            expect(screen.queryByRole('menu')).to.equal(null);
            expect(document.activeElement).to.equal(parentTrigger);
          });
        } else {
          expect(onParentOpenChange).not.toHaveBeenCalled();
          expect(screen.getByRole('menu')).to.equal(parentPopup);
          await waitFor(() => {
            expect(document.activeElement).to.equal(submenuTrigger);
          });
        }
      },
    );
  });

  it.skipIf(isJsdom())(
    'keeps the open tint on the submenu trigger until focus returns after Escape',
    async () => {
      const { user } = render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Trigger render={<Button disableRipple>Options</Button>} />
          <Menu2Popup>
            <Menu2Item>One</Menu2Item>
            <Menu2Submenu>
              <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>,
      );
      const trigger = await screen.findByRole('menuitem', { name: 'More' });
      await waitForPopupFocus(screen.getByRole('menu', { name: 'Options' }));
      await act(async () => trigger.focus());
      await user.keyboard('{ArrowRight}');
      const nested = await screen.findByRole('menuitem', { name: 'Nested' });
      const popup = screen.getByRole('menu', { name: 'More' });
      await waitForPopupFocus(popup);
      await act(async () => nested.focus());
      await waitFor(() => {
        expect(popup.getAnimations()).to.have.length(0);
      });
      expect(trigger).to.have.class(menu2SubmenuTriggerClasses.open);
      expect(trigger).not.to.have.class(menu2SubmenuTriggerClasses.highlighted);

      // Sample the rendered tint at frame boundaries. MutationObserver batches
      // records and cannot reconstruct the state of each individual mutation.
      const backgrounds: string[] = [];
      let frame: number;
      const sample = () => {
        backgrounds.push(getComputedStyle(trigger).backgroundColor);
        frame = requestAnimationFrame(sample);
      };
      frame = requestAnimationFrame(sample);

      try {
        await user.keyboard('{Escape}');
        expect(trigger).not.to.have.class(menu2SubmenuTriggerClasses.open);
        expect(popup).to.have.attribute('data-ending-style');
        await waitFor(() => {
          expect(trigger).to.have.class(menu2SubmenuTriggerClasses.highlighted);
          expect(popup.isConnected).to.equal(false);
        });
      } finally {
        cancelAnimationFrame(frame);
      }

      expect(backgrounds.length).to.be.greaterThan(0);
      expect(backgrounds).not.to.include('rgba(0, 0, 0, 0)');
      expect(backgrounds).not.to.include('transparent');
    },
  );

  // Base UI reports `trigger-hover` for a pointer-opened submenu and
  // `sibling-open` for a keyboard-opened one.
  (['pointer', 'keyboard'] as const).forEach((openMethod) => {
    it.skipIf(isJsdom())(
      `drops the open tint when a sibling hover closes a ${openMethod}-opened submenu`,
      async () => {
        const onOpenChangeComplete = vi.fn();
        const { user } = render(
          <Menu2 defaultOpen modal={false}>
            <Menu2Trigger render={<Button disableRipple>Options</Button>} />
            <Menu2Popup>
              <Menu2Item>One</Menu2Item>
              <Menu2Submenu onOpenChangeComplete={onOpenChangeComplete}>
                <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
                <Menu2SubmenuPopup>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>,
        );
        const trigger = await screen.findByRole('menuitem', { name: 'More' });
        await waitForPopupFocus(screen.getByRole('menu', { name: 'Options' }));
        if (openMethod === 'pointer') {
          await user.click(trigger);
        } else {
          await act(async () => trigger.focus());
          await user.keyboard('{ArrowRight}');
        }
        const nested = await screen.findByRole('menuitem', { name: 'Nested' });
        const popup = screen.getByRole('menu', { name: 'More' });
        if (openMethod === 'keyboard') {
          await waitFor(() => expect(nested).toHaveFocus());
        }
        // Let enter finish so the test checks an exit animation, not a canceled enter.
        await waitFor(() => expect(onOpenChangeComplete).toHaveBeenCalledWith(true));
        expect(trigger).to.have.class(menu2SubmenuTriggerClasses.open);

        const closingBackgrounds: string[] = [];
        let frame: number;
        const sample = () => {
          if (popup.isConnected && popup.hasAttribute('data-ending-style')) {
            closingBackgrounds.push(window.getComputedStyle(trigger).backgroundColor);
          }
          frame = requestAnimationFrame(sample);
        };
        frame = requestAnimationFrame(sample);
        const sibling = screen.getByRole('menuitem', { name: 'One' });
        try {
          await user.hover(sibling);
          // user.hover() has no movement delta. Base UI ignores it for focus in WebKit.
          fireEvent.mouseMove(sibling, { movementX: 1, movementY: 0 });
          await waitFor(() => {
            expect(sibling).toHaveFocus();
            expect(sibling).to.have.class(menu2ItemClasses.highlighted);
          });
          await waitFor(() => {
            expect(screen.queryByRole('menuitem', { name: 'Nested' })).to.equal(null);
            expect(trigger).not.to.have.class(menu2SubmenuTriggerClasses.open);
            expect(onOpenChangeComplete).toHaveBeenCalledWith(false);
          });
          expect(sibling).toHaveFocus();
          expect(window.getComputedStyle(trigger).backgroundColor).to.equal('rgba(0, 0, 0, 0)');
        } finally {
          cancelAnimationFrame(frame);
          // Park the pointer, so it does not leak into the next test.
          await user.unhover(sibling);
        }
        // The sibling shows the highlight, so the trigger must not keep its tint.
        expect(closingBackgrounds).not.to.have.length(0);
        expect(new Set(closingBackgrounds)).to.deep.equal(new Set(['rgba(0, 0, 0, 0)']));
      },
    );
  });

  (['hover', 'click'] as const).forEach((activation) => {
    it.skipIf(isJsdom())(`respects the hover open delay on mouse ${activation}`, async () => {
      const delay = 200;
      let hoveredAt: number | undefined;
      let openedAt: number | undefined;
      const onMouseEnter = vi.fn(() => {
        hoveredAt ??= performance.now();
      });
      const onOpenChange = vi.fn((open: boolean) => {
        if (open) {
          openedAt = performance.now();
        }
      });
      const { user } = render(
        <Menu2 defaultOpen>
          <Menu2Trigger render={<button type="button">Options</button>} />
          <Menu2Popup>
            <Menu2Submenu onOpenChange={onOpenChange}>
              <Menu2SubmenuTrigger delay={delay} onMouseEnter={onMouseEnter}>
                More
              </Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>,
      );

      const submenuTrigger = await screen.findByRole('menuitem', { name: 'More' });
      await waitForPopupFocus(screen.getByRole('menu', { name: 'Options' }));
      await user[activation](submenuTrigger);

      await waitFor(() => expect(submenuTrigger).to.have.attribute('aria-expanded', 'true'), {
        timeout: 2000,
      });
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(
        true,
        expect.objectContaining({ reason: 'trigger-hover' }),
      );
      // Measure logical opening, not Grow's animation or the popup mount.
      expect(openedAt! - hoveredAt!).to.be.at.least(delay - 5);
      expect(onMouseEnter).toHaveBeenCalled();
      expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
    });
  });

  it.skipIf(isJsdom())('toggles on repeated touch when hover opening is enabled', async () => {
    const onOpenChange = vi.fn();
    const onOpenChangeComplete = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup>
          <Menu2Submenu onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
            <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );

    const submenuTrigger = await screen.findByRole('menuitem', { name: 'More' });
    const parentPopup = screen.getByRole('menu', { name: 'Options' });
    await waitForPopupFocus(parentPopup);
    await user.pointer({ keys: '[TouchA]', target: submenuTrigger });

    expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
    await waitFor(() => expect(onOpenChangeComplete).toHaveBeenCalledWith(true));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(
      true,
      expect.objectContaining({ reason: 'trigger-press' }),
    );
    onOpenChange.mockClear();

    await user.pointer({ keys: '[TouchA]', target: submenuTrigger });

    await waitFor(() => expect(screen.queryByRole('menuitem', { name: 'Nested' })).to.equal(null));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(
      false,
      expect.objectContaining({ reason: 'trigger-press' }),
    );
    expect(submenuTrigger).to.have.attribute('aria-expanded', 'false');
    expect(screen.getByRole('menu')).to.equal(parentPopup);
  });

  it.skipIf(isJsdom())('does not open on hover when openOnHover is false', async () => {
    const { user } = render(
      <Menu2 defaultOpen>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup>
          <Menu2Submenu>
            <Menu2SubmenuTrigger delay={0} openOnHover={false}>
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );

    const submenuTrigger = await screen.findByRole('menuitem', { name: 'More' });
    await user.hover(submenuTrigger);

    expect(screen.queryByRole('menuitem', { name: 'Nested' })).to.equal(null);

    await user.click(submenuTrigger);
    expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
  });

  it.skipIf(isJsdom())('keeps the submenu open during pointer transit', async () => {
    const closeDelay = 150;
    const onOpenChange = vi.fn();
    const onOpenChangeComplete = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup>
          <Menu2Submenu onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
            <Menu2SubmenuTrigger delay={0} closeDelay={closeDelay}>
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );

    const submenuTrigger = await screen.findByRole('menuitem', { name: 'More' });
    await user.hover(submenuTrigger);
    const popup = await screen.findByRole('menu', { name: 'More' });
    await waitFor(() => expect(onOpenChangeComplete).toHaveBeenCalledWith(true));
    onOpenChange.mockClear();
    const triggerRect = submenuTrigger.getBoundingClientRect();
    const popupRect = popup.getBoundingClientRect();

    // Base UI temporarily blocks pointer events outside the trigger and popup
    // while its safe polygon is active, so dispatch the real transit events
    // directly instead of asking user-event to cross the blocked region.
    fireEvent.mouseLeave(submenuTrigger, {
      relatedTarget: document.body,
      clientX: triggerRect.right,
      clientY: triggerRect.top + triggerRect.height / 2,
    });
    fireEvent.mouseMove(popup, {
      clientX: popupRect.left + 1,
      clientY: popupRect.top + 1,
    });
    fireEvent.mouseEnter(popup, {
      relatedTarget: submenuTrigger,
      clientX: popupRect.left + 1,
      clientY: popupRect.top + 1,
    });

    await act(async () => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, closeDelay + 100);
      });
    });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(submenuTrigger).to.have.attribute('aria-expanded', 'true');
    expect(popup.isConnected).to.equal(true);
    expect(popup).to.have.attribute('data-open');
    expect(popup).not.to.have.attribute('data-ending-style');
  });

  it.skipIf(isJsdom())('respects the hover close delay without pointer focus changes', async () => {
    const closeDelay = 150;
    let closedAt: number | undefined;
    const onOpenChange = vi.fn((open: boolean) => {
      if (!open && closedAt === undefined) {
        closedAt = performance.now();
      }
    });
    const onOpenChangeComplete = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen highlightItemOnHover={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup>
          <Menu2Submenu onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
            <Menu2SubmenuTrigger delay={0} closeDelay={closeDelay}>
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
          <Menu2Item closeOnClick={false}>Other</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );

    const submenuTrigger = await screen.findByRole('menuitem', { name: 'More' });
    await user.hover(submenuTrigger);
    const popup = await screen.findByRole('menu', { name: 'More' });
    await waitFor(() => expect(onOpenChangeComplete).toHaveBeenCalledWith(true));
    onOpenChange.mockClear();

    // Disable pointer focus changes to isolate the hover timer. A direct synthetic
    // sibling hover can otherwise close through focus-out before the delay expires.
    // Dispatch directly because the safe polygon blocks pointer events on siblings.
    const otherItem = screen.getByRole('menuitem', { name: 'Other' });
    const hoveredAt = performance.now();
    fireEvent.mouseOver(otherItem);
    fireEvent.mouseMove(otherItem, { movementX: 1, movementY: 0 });

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(submenuTrigger).to.have.attribute('aria-expanded', 'true');
    expect(popup).to.have.attribute('data-open');
    expect(popup).not.to.have.attribute('data-ending-style');
    await waitFor(() => expect(submenuTrigger).to.have.attribute('aria-expanded', 'false'));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(
      false,
      expect.objectContaining({ reason: 'sibling-open' }),
    );
    // Measure logical closure, not Grow's exit. Allow for browser timer rounding.
    expect(closedAt! - hoveredAt).to.be.at.least(closeDelay - 5);
    await waitFor(() => expect(popup.isConnected).to.equal(false));
  });

  it.skipIf(isJsdom())('overlaps the parent menu by default', async () => {
    // The popup animates, so geometry has to be read after the transition ends.
    async function settle(element: HTMLElement) {
      await act(async () => {
        await Promise.all(
          element.getAnimations().map((animation) => animation.finished.catch(() => {})),
        );
      });
      await waitFor(() => {
        const { transform, opacity } = window.getComputedStyle(element);
        expect(transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)').to.equal(true);
        expect(Number(opacity)).to.equal(1);
      });
    }

    // `defaultOpen` avoids clicking the trigger Button, whose ripple animates
    // past the end of the test and trips the act() check.
    const { user } = render(
      <Menu2 defaultOpen>
        <Menu2Trigger render={<Button disableRipple>Options</Button>} />
        <Menu2Popup>
          <Menu2Submenu>
            <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );

    const menu = await screen.findByRole('menu');
    await settle(menu);
    const parent = menu.getBoundingClientRect();
    const triggerRect = screen.getByRole('menuitem', { name: 'More' }).getBoundingClientRect();

    await user.click(screen.getByRole('menuitem', { name: 'More' }));
    await waitFor(() => {
      expect(screen.queryByRole('menu', { name: 'More' })).not.to.equal(null);
    });
    await settle(screen.getByRole('menu', { name: 'More' }));
    const submenu = screen.getByRole('menu', { name: 'More' }).getBoundingClientRect();

    // The submenu starts before the parent's right edge, so the two overlap.
    expect(submenu.left).to.be.lessThan(parent.right);
    // The overlap stays small, so the parent stays readable.
    expect(parent.right - submenu.left).to.be.lessThan(12);
    // The list's top padding is cancelled, so the first item meets the trigger.
    expect(Math.round(submenu.top)).to.equal(Math.round(triggerRect.top) - 8);
  });

  it.skipIf(isJsdom())('positions a submenu at inline-end in an RTL theme', async () => {
    const theme = createTheme({ direction: 'rtl' });
    const { user } = render(
      <ThemeProvider theme={theme}>
        <div dir="rtl" style={{ padding: '96px 400px' }}>
          <Menu2 defaultOpen>
            <Menu2Trigger render={<Button disableRipple>Options</Button>} />
            <Menu2Popup>
              <Menu2Submenu>
                <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
                <Menu2SubmenuPopup>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>
        </div>
      </ThemeProvider>,
    );

    const trigger = await screen.findByRole('menuitem', { name: 'More' });
    const triggerRect = trigger.getBoundingClientRect();
    await user.click(trigger);
    const paper = await screen.findByRole('menu', { name: 'More' });
    await waitFor(() => {
      const submenu = paper.getBoundingClientRect();
      expect(submenu.left).to.be.lessThan(triggerRect.left);
      // The 4px overlap stays on the inline-end edge when that edge is left.
      expect(submenu.right).to.be.greaterThan(triggerRect.left);
      expect(submenu.right - triggerRect.left).to.be.lessThan(12);
    });
  });

  // The focus ring replaces the focus tint for both item types.
  [true, false].forEach((focusVisible) => {
    it.skipIf(isJsdom())(
      `highlights the trigger like a plain item, focusVisible=${focusVisible}`,
      async () => {
        const { user } = render(
          <ThemeProvider theme={createTheme({ focusVisible })}>
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body}>
                <Menu2Item>Plain</Menu2Item>
                <Menu2Submenu>
                  <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
                  <Menu2SubmenuPopup>
                    <Menu2Item>Nested</Menu2Item>
                  </Menu2SubmenuPopup>
                </Menu2Submenu>
              </Menu2Popup>
            </Menu2>
          </ThemeProvider>,
        );

        const plain = await screen.findByRole('menuitem', { name: 'Plain' });
        const submenuTrigger = screen.getByRole('menuitem', { name: 'More' });
        await waitForPopupFocus(screen.getByRole('menu'));

        await user.keyboard('{ArrowDown}');
        await waitFor(() => {
          expect(plain).to.equal(document.activeElement);
        });
        expect(plain).to.have.class(menu2ItemClasses.highlighted);
        const plainHighlight = window.getComputedStyle(plain).backgroundColor;

        await user.keyboard('{ArrowDown}');
        await waitFor(() => {
          expect(submenuTrigger).to.equal(document.activeElement);
        });
        expect(submenuTrigger).to.have.class(menu2SubmenuTriggerClasses.highlighted);
        expect(window.getComputedStyle(submenuTrigger).backgroundColor).to.equal(plainHighlight);
      },
    );
  });

  // Open is a state, not a focus cue. The tint stays below the highlight, so an
  // open parent stays visible without reading as the focused item.
  it.skipIf(isJsdom())('tints an open trigger below the highlight', async () => {
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup>
          <Menu2Item>Plain</Menu2Item>
          <Menu2Submenu>
            <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );

    const plain = await screen.findByRole('menuitem', { name: 'Plain' });
    const submenuTrigger = screen.getByRole('menuitem', { name: 'More' });
    await waitForPopupFocus(screen.getByRole('menu', { name: 'Options' }));

    await user.keyboard('{ArrowDown}');
    await waitFor(() => {
      expect(plain).to.equal(document.activeElement);
    });
    const highlighted = window.getComputedStyle(plain).backgroundColor;

    await user.keyboard('{ArrowDown}{ArrowRight}');
    const nested = await screen.findByRole('menuitem', { name: 'Nested' });
    await waitFor(() => expect(nested).toHaveFocus());
    // `action.hover` against `action.focus`, after focus moves into the submenu.
    await waitFor(() => {
      expect(window.getComputedStyle(submenuTrigger).backgroundColor).to.equal(
        'rgba(0, 0, 0, 0.04)',
      );
    });
    expect(highlighted).to.equal('rgba(0, 0, 0, 0.12)');
  });
});
