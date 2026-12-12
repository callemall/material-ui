import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import type { Menu2PopupProps } from '@mui/material/Unstable_Menu2Popup';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import Button from '@mui/material/Button';
import { createTheme, ThemeProvider } from '../styles';
import Menu2 from './Menu2';
import Menu2Item from '../Unstable_Menu2Item';

describe.skipIf(isJsdom())('Menu2 animation origin', () => {
  const { render } = createRenderer();

  for (const direction of ['ltr', 'rtl'] as const) {
    for (const align of ['start', 'end'] as const) {
      for (const flip of [false, true]) {
        it(`uses the aligned edge for ${direction} ${align}, flip=${flip}`, async () => {
          const completed = vi.fn();
          const { user } = render(
            <ThemeProvider theme={createTheme({ direction })}>
              <Menu2 onOpenChangeComplete={completed}>
                <Menu2Trigger
                  render={
                    <button
                      type="button"
                      style={{
                        position: 'fixed',
                        left: 240,
                        ...(flip ? { bottom: 16 } : { top: 100 }),
                        width: 80,
                        height: 32,
                      }}
                    >
                      Options
                    </button>
                  }
                />
                <Menu2Popup
                  align={align}
                  side="bottom"
                  sideOffset={8}
                  transitionDuration={300}
                  slotProps={{ portal: { dir: direction }, root: { sx: { width: 200 } } }}
                >
                  <Menu2Item>Item</Menu2Item>
                  <Menu2Item>Another item</Menu2Item>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>,
          );
          const trigger = screen.getByRole('button', { name: 'Options' });
          await user.click(trigger);
          const popup = await screen.findByRole('menu');
          await waitFor(() => expect(popup.getAnimations().length).to.be.greaterThan(0));
          expect(popup).to.have.attribute('data-side', flip ? 'top' : 'bottom');
          expect(popup).to.have.attribute('data-align', align);

          const anchorRect = trigger.getBoundingClientRect();
          // The positioner does not scale with Grow. Its bounds give the final placement.
          const positionerRect = popup.parentElement!.getBoundingClientRect();
          const alignsLeft = (align === 'start') === (direction === 'ltr');
          expect(positionerRect[alignsLeft ? 'left' : 'right']).to.be.closeTo(
            anchorRect[alignsLeft ? 'left' : 'right'],
            1,
          );
          expect(
            flip ? anchorRect.top - positionerRect.bottom : positionerRect.top - anchorRect.bottom,
          ).to.be.closeTo(8, 1);

          // Base UI uses the aligned popup edge when there is no arrow or collision shift.
          const expectedX = alignsLeft ? 0 : positionerRect.width;
          const expectedY = (flip ? anchorRect.top : anchorRect.bottom) - positionerRect.top;
          const expectOrigin = () => {
            const [x, y] = getComputedStyle(popup).transformOrigin.split(' ').map(parseFloat);
            expect(x).to.be.closeTo(expectedX, 1);
            expect(y).to.be.closeTo(expectedY, 1);
          };

          expectOrigin();
          await waitFor(() => expect(completed).toHaveBeenCalledExactlyOnceWith(true));
          expectOrigin();
          completed.mockClear();
          await user.keyboard('{Escape}');
          await waitFor(() => expect(popup.getAnimations().length).to.be.greaterThan(0));
          expectOrigin();
          await waitFor(() => expect(completed).toHaveBeenCalledExactlyOnceWith(false));
        });
      }
    }
  }
});

describe.skipIf(isJsdom())('Menu2 placement', () => {
  const { render } = createRenderer();

  async function openAndMeasure(
    popupProps: Partial<Menu2PopupProps>,
    {
      direction = 'ltr',
      triggerHeight,
    }: { direction?: 'ltr' | 'rtl'; triggerHeight?: number } = {},
  ) {
    const completed = vi.fn();
    const { user } = render(
      <ThemeProvider theme={createTheme({ direction })}>
        {/* Keep the trigger away from the viewport edges, so collision handling does not move the popup. */}
        <div style={{ marginLeft: 200, marginTop: 200 }}>
          <Menu2 onOpenChangeComplete={completed}>
            <Menu2Trigger
              render={
                <button type="button" style={{ height: triggerHeight }}>
                  Options
                </button>
              }
            />
            <Menu2Popup {...popupProps}>
              <Menu2Item>Profile</Menu2Item>
            </Menu2Popup>
          </Menu2>
        </div>
      </ThemeProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Options' });
    await user.click(trigger);
    const popup = await screen.findByRole('menu');
    // Grow scales the surface, so measure it after the open transition.
    await waitFor(() => expect(completed).toHaveBeenCalledExactlyOnceWith(true));
    return {
      anchorRect: trigger.getBoundingClientRect(),
      surfaceRect: popup.getBoundingClientRect(),
    };
  }

  it('puts the surface flush below the trigger at its start edge by default', async () => {
    const { anchorRect, surfaceRect } = await openAndMeasure({});
    expect(surfaceRect.left).to.be.closeTo(anchorRect.left, 1);
    expect(surfaceRect.top).to.be.closeTo(anchorRect.bottom, 1);
  });

  for (const width of [360, 120]) {
    it(`caps a ${width}px popup at the width available inside the collision boundary`, async () => {
      const boundary = { x: 160, y: 160, width: 240, height: 240 };
      const padding = 12;
      const { surfaceRect } = await openAndMeasure({
        collisionBoundary: boundary,
        collisionPadding: padding,
        sx: { width },
      });

      expect(surfaceRect.width).to.be.closeTo(Math.min(width, boundary.width - 2 * padding), 1);
      expect(surfaceRect.left).to.be.at.least(boundary.x + padding - 1);
      expect(surfaceRect.right).to.be.at.most(boundary.x + boundary.width - padding + 1);
    });
  }

  for (const direction of ['ltr', 'rtl'] as const) {
    for (const triggerHeight of [36, 64]) {
      it(`covers a ${triggerHeight}px trigger with a negative sideOffset in ${direction}`, async () => {
        const { anchorRect, surfaceRect } = await openAndMeasure(
          {
            side: 'bottom',
            // `end` keeps the physical left alignment in RTL.
            align: direction === 'rtl' ? 'end' : 'start',
            sideOffset: ({ anchor }) => -anchor.height,
          },
          { direction, triggerHeight },
        );
        expect(surfaceRect.left).to.be.closeTo(anchorRect.left, 1);
        expect(surfaceRect.top).to.be.closeTo(anchorRect.top, 1);
      });
    }
  }

  it('keeps an --anchor-width popup as wide as its trigger when the container resizes', async () => {
    const { container, user } = render(
      <ThemeProvider theme={createTheme({ motion: { reducedMotion: 'always' } })}>
        <Menu2>
          <Menu2Trigger
            render={
              <Button variant="outlined" fullWidth sx={{ maxWidth: 320 }}>
                Project actions
              </Button>
            }
          />
          <Menu2Popup sx={{ minWidth: 'var(--anchor-width)' }}>
            <Menu2Item>Rename</Menu2Item>
            <Menu2Item>Archive</Menu2Item>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );
    container.style.width = '240px';
    const trigger = screen.getByRole('button', { name: 'Project actions' });
    await user.click(trigger);
    const menu = await screen.findByRole('menu', { name: 'Project actions' });

    function expectMatchingWidths(expectedWidth: number) {
      const triggerWidth = trigger.getBoundingClientRect().width;
      expect(triggerWidth).to.be.closeTo(expectedWidth, 1);
      expect(menu.getBoundingClientRect().width).to.be.closeTo(triggerWidth, 1);
    }

    await waitFor(() => expectMatchingWidths(240));
    container.style.width = '300px';
    await waitFor(() => expectMatchingWidths(300));
    expect(screen.getByRole('menu', { name: 'Project actions' })).to.equal(menu);
  });
});
