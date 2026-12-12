import Menu2SubmenuPopup from '@mui/material/Unstable_Menu2SubmenuPopup';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { act, createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import Button from '@mui/material/Button';
import { touchRippleClasses } from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2Submenu from '@mui/material/Unstable_Menu2Submenu';
import type { Menu2SubmenuTriggerProps } from '@mui/material/Unstable_Menu2SubmenuTrigger';
import Menu2SubmenuTrigger, {
  menu2SubmenuTriggerClasses as classes,
} from '@mui/material/Unstable_Menu2SubmenuTrigger';
import { createTheme, styled, ThemeProvider } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';

const CustomIndicator = styled('span')({});

const renderCases: {
  name: string;
  render?: Menu2SubmenuTriggerProps['render'];
  slots?: Menu2SubmenuTriggerProps['slots'];
  nativeButton?: boolean;
}[] = [
  { name: 'default root' },
  { name: 'render element', render: <div /> },
  { name: 'render callback', render: (props) => <div {...props} /> },
  { name: 'native button', render: <button type="button" /> },
  { name: 'root slot div', slots: { root: 'div' }, render: <button /> },
  { name: 'root slot button', slots: { root: 'button' }, render: <div /> },
  {
    name: 'native button callback',
    render: (props) => <button {...props} type="button" />,
    nativeButton: true,
  },
];

describe('<Menu2SubmenuTrigger />', () => {
  const { render } = createRenderer();

  it('merges custom render props, handlers, and refs without internal props', async () => {
    let received: string[] = [];
    const triggerRef = React.createRef<HTMLElement>();
    const renderRef = React.createRef<HTMLDivElement>();
    const slotRef = React.createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const onRenderClick = vi.fn();
    const CustomRoot = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
      function CustomRoot(props, ref) {
        received = Object.keys(props);
        return <div {...props} ref={ref} />;
      },
    );
    const { user, unmount } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger
              ref={triggerRef}
              openOnHover={false}
              onClick={onClick}
              className="external-root"
              title="More actions"
              slotProps={{ root: { ref: slotRef, className: 'slot-root' } }}
              render={
                <CustomRoot
                  ref={renderRef}
                  onClick={onRenderClick}
                  className="custom-root"
                  data-custom="value"
                />
              }
            >
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup transitionDuration={0}>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    expect(triggerRef.current).to.equal(trigger);
    expect(renderRef.current).to.equal(trigger);
    expect(slotRef.current).to.equal(trigger);
    expect(trigger).to.have.attribute('title', 'More actions');
    expect(trigger).to.have.attribute('data-custom', 'value');
    expect(trigger).to.have.class('external-root');
    expect(trigger).to.have.class('custom-root');
    expect(trigger).to.have.class('slot-root');
    expect(trigger.querySelector(`.${classes.indicator}`)).not.to.equal(null);
    [
      'ownerState',
      'sx',
      'disableRipple',
      'nativeButton',
      'slots',
      'slotProps',
      'internalRender',
      'internalRenderState',
    ].forEach((prop) => expect(received).not.to.include(prop));
    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
    await user.click(trigger);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onRenderClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
    expect(triggerRef.current).to.equal(trigger);
    expect(renderRef.current).to.equal(trigger);
    unmount();
    expect(triggerRef.current).to.equal(null);
    expect(renderRef.current).to.equal(null);
    expect(slotRef.current).to.equal(null);
  });

  it('replaces the styled root and keeps the open state and indicator slot', async () => {
    const renderTrigger = vi.fn(() => <div />);
    const slotRef = React.createRef<HTMLDivElement>();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger
              openOnHover={false}
              render={renderTrigger}
              slots={{ root: 'div', indicator: CustomIndicator }}
              slotProps={{
                root: (ownerState) => ({
                  ref: slotRef,
                  'data-slot-open': String(ownerState.open),
                  'data-slot-open-on-hover': String(ownerState.openOnHover),
                }),
                indicator: { children: '+', id: 'custom-indicator' },
              }}
              sx={{ paddingLeft: '31px' }}
            >
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup transitionDuration={0}>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    const indicator = trigger.querySelector('#custom-indicator')!;
    expect(slotRef.current).to.equal(trigger);
    expect(trigger).to.have.attribute('data-slot-open', 'false');
    expect(trigger).to.have.attribute('data-slot-open-on-hover', 'false');
    expect(trigger).to.have.attribute('aria-haspopup', 'menu');
    expect(trigger).not.to.have.class('MuiButtonBase-root');
    expect(getComputedStyle(trigger).display).not.to.equal('flex');
    expect(getComputedStyle(trigger).paddingLeft).not.to.equal('31px');
    expect(indicator).to.have.class(classes.indicator);
    expect(indicator).to.have.text('+');
    expect(renderTrigger).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
    await user.click(trigger);
    expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
    expect(trigger).to.have.attribute('aria-expanded', 'true');
    expect(trigger).to.have.attribute('data-slot-open', 'true');
    expect(slotRef.current).to.equal(trigger);
    expect(trigger.querySelector('#custom-indicator')).to.equal(indicator);
  });

  it('passes the trigger state and refs to an indicator render function', async () => {
    const indicatorRef = React.createRef<HTMLElement>();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger
              openOnHover={false}
              slotProps={{
                indicator: {
                  ref: indicatorRef,
                  render: (props, state) => <i {...props} data-render-open={String(state.open)} />,
                },
              }}
            >
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup transitionDuration={0}>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    const indicator = trigger.querySelector(`.${classes.indicator}`)!;
    expect(indicator.tagName).to.equal('I');
    expect(indicator).to.have.attribute('aria-hidden', 'true');
    expect(indicator).to.have.attribute('data-render-open', 'false');
    expect(indicator.querySelector('svg')).not.to.equal(null);
    expect(indicatorRef.current).to.equal(indicator);
    [
      'internalRender',
      'internalrender',
      'internalRenderState',
      'internalrenderstate',
      'render',
    ].forEach((attribute) => expect(indicator).not.to.have.attribute(attribute));

    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
    await user.click(trigger);
    expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
    expect(trigger.querySelector(`.${classes.indicator}`)).to.have.attribute(
      'data-render-open',
      'true',
    );
  });

  renderCases.forEach(({ name, render: renderProp, nativeButton, slots }) => {
    (['pointer', 'Enter', 'Space'] as const).forEach((activation) => {
      it(`opens once after ${activation} activation with a ${name}`, async () => {
        const onOpenChange = vi.fn();
        const onClick = vi.fn();
        const { user } = render(
          <Menu2 defaultOpen modal={false}>
            <Menu2Trigger render={<button type="button">Options</button>} />
            <Menu2Popup transitionDuration={0}>
              <Menu2Submenu onOpenChange={onOpenChange}>
                <Menu2SubmenuTrigger
                  render={renderProp}
                  slots={slots}
                  nativeButton={nativeButton}
                  openOnHover={false}
                  onClick={onClick}
                >
                  More
                </Menu2SubmenuTrigger>
                <Menu2SubmenuPopup transitionDuration={0}>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>,
        );
        const trigger = screen.getByRole('menuitem', { name: 'More' });
        await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
        if (activation === 'pointer') {
          await user.click(trigger);
        } else {
          await act(async () => trigger.focus());
          await user.keyboard(`[${activation}]`);
        }
        expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(
          true,
          expect.objectContaining({ reason: 'trigger-press' }),
        );
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(trigger).to.have.class(classes.open);
        expect(screen.getAllByRole('menu')).to.have.length(2);
      });
    });
  });

  it('passes disabled state to render and prevents keyboard opening', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Submenu onOpenChange={onOpenChange}>
            <Menu2SubmenuTrigger
              disabled
              render={(props, state) => <div {...props} data-disabled={String(state.disabled)} />}
            >
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup transitionDuration={0}>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    expect(trigger).to.have.attribute('data-disabled', 'true');
    expect(trigger).to.have.attribute('aria-disabled', 'true');
    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
    await act(async () => trigger.focus());
    await user.keyboard('[Space][Enter]{ArrowRight}');
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('menuitem', { name: 'Nested' })).to.equal(null);
  });

  [false, true].forEach((disableRipple) => {
    it.skipIf(isJsdom())(
      `keeps the indicator and ripple in a Tooltip render callback, disableRipple=${disableRipple}`,
      async () => {
        const { user } = render(
          <Menu2 defaultOpen modal={false}>
            <Menu2Trigger render={<button type="button">Options</button>} />
            <Menu2Popup transitionDuration={0}>
              <Menu2Submenu>
                <Menu2SubmenuTrigger
                  openOnHover={false}
                  disableRipple={disableRipple}
                  render={(props) => (
                    <Tooltip title="Open more actions" describeChild>
                      <div {...props} />
                    </Tooltip>
                  )}
                >
                  More
                </Menu2SubmenuTrigger>
                <Menu2SubmenuPopup transitionDuration={0}>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>,
        );
        const trigger = screen.getByRole('menuitem', { name: 'More' });
        const indicator = trigger.querySelector(`.${classes.indicator}`);
        expect(indicator).not.to.equal(null);
        await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
        await user.pointer({ keys: '[MouseLeft>]', target: trigger });
        if (disableRipple) {
          expect(trigger.querySelector(`.${touchRippleClasses.root}`)).to.equal(null);
        } else {
          await waitFor(() =>
            expect(trigger.querySelector(`.${touchRippleClasses.rippleVisible}`)).not.to.equal(
              null,
            ),
          );
        }
        await user.pointer({ keys: '[/MouseLeft]', target: trigger });
        expect(await screen.findByRole('menuitem', { name: 'Nested' })).not.to.equal(null);
        expect(trigger.querySelector(`.${classes.indicator}`)).to.equal(indicator);
      },
    );
  });

  it('renders a decorative submenu indicator by default', () => {
    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    const indicator = trigger.querySelector(`.${classes.indicator}`);
    expect(indicator).not.to.equal(null);
    expect(indicator).to.have.attribute('aria-hidden', 'true');
    expect(indicator!.querySelector('svg')).not.to.equal(null);
  });

  describeConformance(<Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>, () => ({
    classes,
    render: (node) => {
      const wrap = (child: React.ReactElement) => (
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Submenu>
              {child}
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>
      );
      const view = render(wrap(node));
      // `setProps` must reach `node` (the ThemeProvider), not the Menu2 wrapper.
      return {
        ...view,
        setProps: (props: object) => view.rerender(wrap(React.cloneElement(node, props))),
      };
    },
    getRootElement: ({ baseElement }) =>
      baseElement.querySelector('[role="menuitem"][aria-haspopup="menu"]'),
    refInstanceof: window.HTMLDivElement,
    skip: ['componentProp'],
    muiName: 'MuiMenu2SubmenuTrigger',
    testVariantProps: { divider: true },
    slots: {
      root: { expectedClassName: classes.root },
      indicator: { expectedClassName: classes.indicator },
    },
    testDeepOverrides: { slotName: 'indicator', slotClassName: classes.indicator },
  }));

  (['ltr', 'rtl'] as const).forEach((direction) => {
    it(`uses the built-in arrow for ${direction}`, () => {
      render(
        <ThemeProvider theme={createTheme({ direction })}>
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body}>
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

      const indicator = screen
        .getByRole('menuitem', { name: 'More' })
        .querySelector(`.${classes.indicator}`)!;
      expect(indicator.querySelectorAll('svg')).to.have.length(1);
      expect(
        indicator.querySelector(
          `[data-testid="KeyboardArrow${direction === 'rtl' ? 'Left' : 'Right'}Icon"]`,
        ),
      ).not.to.equal(null);
    });

    [
      { name: 'default', indicator: undefined },
      { name: 'custom', indicator: CustomIndicator },
    ].forEach(({ name, indicator }) => {
      it(`does not mirror custom content in the ${name} indicator in ${direction}`, () => {
        render(
          <ThemeProvider theme={createTheme({ direction })}>
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body}>
                <Menu2Submenu>
                  <Menu2SubmenuTrigger
                    slots={{ indicator }}
                    slotProps={{ indicator: { children: <span>More →</span> } }}
                  >
                    More
                  </Menu2SubmenuTrigger>
                  <Menu2SubmenuPopup>
                    <Menu2Item>Nested</Menu2Item>
                  </Menu2SubmenuPopup>
                </Menu2Submenu>
              </Menu2Popup>
            </Menu2>
          </ThemeProvider>,
        );

        const target = screen
          .getByRole('menuitem', { name: 'More' })
          .querySelector(`.${classes.indicator}`)!;
        expect(target).to.have.text('More →');
        expect(target.querySelector('svg')).to.equal(null);
        expect(['', 'none']).to.include(getComputedStyle(target).transform);
        expect(['', 'none']).to.include(getComputedStyle(target.firstElementChild!).transform);
      });
    });
  });

  it.skipIf(isJsdom())('aligns the indicator at the trailing edge', () => {
    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body} slots={{ transition: null }}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger sx={{ width: 240 }}>More</Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    const indicator = trigger.querySelector(`.${classes.indicator}`)!;
    const triggerRect = trigger.getBoundingClientRect();
    const iconRect = indicator.querySelector('svg')!.getBoundingClientRect();
    // Measure the label text node, not the whole row.
    const label = document.createRange();
    label.selectNodeContents(
      Array.from(trigger.childNodes).find((node) => node.textContent === 'More')!,
    );
    const labelRect = label.getBoundingClientRect();
    expect(triggerRect.right - iconRect.right).to.be.closeTo(16, 0.1);
    expect(iconRect.left - labelRect.right).to.be.greaterThan(8);
  });

  it('can replace the icon or hide the indicator', () => {
    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger slotProps={{ indicator: { children: <span>+</span> } }}>
              Custom
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
          <Menu2Submenu>
            <Menu2SubmenuTrigger slots={{ indicator: null }}>Hidden</Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const custom = screen.getByRole('menuitem', { name: 'Custom' });
    expect(custom.querySelector(`.${classes.indicator}`)).to.have.text('+');
    expect(custom.querySelector('svg')).to.equal(null);
    expect(
      screen.getByRole('menuitem', { name: 'Hidden' }).querySelector(`.${classes.indicator}`),
    ).to.equal(null);
  });

  it('does not forward sx to a host indicator slot', () => {
    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Submenu>
            <Menu2SubmenuTrigger
              slots={{ indicator: 'span' }}
              slotProps={{ indicator: { sx: { color: 'red' } } }}
            >
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const indicator = screen
      .getByRole('menuitem', { name: 'More' })
      .querySelector(`.${classes.indicator}`)!;
    expect(indicator.tagName).to.equal('SPAN');
    expect(indicator).to.have.attribute('aria-hidden', 'true');
    expect(indicator).not.to.have.attribute('sx');
    expect(indicator).not.to.have.attribute('ownerState');
  });

  it('can omit the indicator through theme defaults and restore it per trigger', () => {
    const theme = createTheme({
      components: { MuiMenu2SubmenuTrigger: { defaultProps: { slots: { indicator: null } } } },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Submenu>
              <Menu2SubmenuTrigger>Hidden</Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
            <Menu2Submenu>
              <Menu2SubmenuTrigger slots={{ indicator: undefined }}>Visible</Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );

    expect(
      screen.getByRole('menuitem', { name: 'Hidden' }).querySelector(`.${classes.indicator}`),
    ).to.equal(null);
    const visible = screen
      .getByRole('menuitem', { name: 'Visible' })
      .querySelector(`.${classes.indicator}`)!;
    expect(visible).to.have.attribute('aria-hidden', 'true');
    expect(visible.querySelector('[data-testid="KeyboardArrowRightIcon"]')).not.to.equal(null);
    // `undefined` restores the styled default. A plain 'span' loses its layout.
    expect(getComputedStyle(visible).paddingLeft).to.equal('8px');
  });

  it('can remove and restore the indicator without changing the trigger or its refs', async () => {
    const triggerRef = React.createRef<HTMLDivElement>();
    const indicatorRef = React.createRef<HTMLSpanElement>();

    function Test() {
      const [hidden, setHidden] = React.useState(false);
      return (
        <Menu2 defaultOpen modal={false}>
          <Menu2Trigger render={<button type="button">Options</button>} />
          <Menu2Popup transitionDuration={0}>
            <Menu2Item closeOnClick={false} onClick={() => setHidden(!hidden)}>
              Toggle indicator
            </Menu2Item>
            <Menu2Submenu>
              <Menu2SubmenuTrigger
                ref={triggerRef}
                slots={{ indicator: hidden ? null : undefined }}
                slotProps={{ indicator: { ref: indicatorRef } }}
              >
                More
              </Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>
      );
    }

    const { user } = render(<Test />);
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    expect(triggerRef.current).to.equal(trigger);
    expect(indicatorRef.current).to.equal(trigger.querySelector(`.${classes.indicator}`));
    expect(indicatorRef.current).not.to.equal(null);
    await waitFor(() =>
      expect(screen.getByRole('menu').contains(document.activeElement)).to.equal(true),
    );

    await user.click(screen.getByRole('menuitem', { name: 'Toggle indicator' }));
    expect(triggerRef.current).to.equal(trigger);
    expect(indicatorRef.current).to.equal(null);
    expect(trigger.querySelector(`.${classes.indicator}`)).to.equal(null);

    await user.click(screen.getByRole('menuitem', { name: 'Toggle indicator' }));
    expect(triggerRef.current).to.equal(trigger);
    expect(indicatorRef.current).not.to.equal(null);
    expect(indicatorRef.current).to.equal(trigger.querySelector(`.${classes.indicator}`));
  });

  it('lets the caller set the custom indicator direction', () => {
    render(
      <ThemeProvider theme={createTheme({ direction: 'rtl' })}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Submenu>
              <Menu2SubmenuTrigger
                slotProps={{
                  indicator: {
                    children: <span>→</span>,
                    sx: (theme) => ({
                      transform: theme.direction === 'rtl' ? 'scaleX(-1)' : 'none',
                    }),
                  },
                }}
              >
                More
              </Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );

    const indicator = screen
      .getByRole('menuitem', { name: 'More' })
      .querySelector(`.${classes.indicator}`)!;
    expect(['scaleX(-1)', 'matrix(-1, 0, 0, 1, 0, 0)']).to.include(
      getComputedStyle(indicator).transform,
    );
  });

  it.skipIf(isJsdom())(
    'preserves Tooltip-wrapped label overrides and a single keyboard position',
    async () => {
      const { user } = render(
        <Menu2>
          <Menu2Trigger render={<Button>Open</Button>} />
          <Menu2Popup>
            <Menu2Item>Alpha</Menu2Item>
            <Menu2Submenu>
              <Tooltip title="Open more actions" describeChild>
                <Menu2SubmenuTrigger label="Zebra">More</Menu2SubmenuTrigger>
              </Tooltip>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
            <Menu2Item>Omega</Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );
      await act(async () => screen.getByRole('button', { name: 'Open' }).focus());
      await user.keyboard('{ArrowDown}');
      await waitFor(() =>
        expect(document.activeElement).to.equal(screen.getByRole('menuitem', { name: 'Alpha' })),
      );
      await user.keyboard('z');
      const trigger = screen.getByRole('menuitem', { name: 'More' });
      expect(document.activeElement).to.equal(trigger);
      expect(trigger).not.to.have.class('MuiMenu2Item-root');
      await user.keyboard('{ArrowDown}');
      expect(document.activeElement).to.equal(screen.getByRole('menuitem', { name: 'Omega' }));
      await user.keyboard('{ArrowUp}{ArrowRight}');
      await waitFor(() =>
        expect(document.activeElement).to.equal(screen.getByRole('menuitem', { name: 'Nested' })),
      );
      // Base UI omits aria-expanded during keyboard opening on VoiceOver platforms.
      expect(trigger).to.have.class(classes.open);
      await user.keyboard('{Escape}');
      await waitFor(() => expect(document.activeElement).to.equal(trigger));
      expect(screen.getByRole('menuitem', { name: 'Alpha' })).not.to.equal(null);
    },
  );

  it.skipIf(isJsdom())(
    'keeps a Tooltip-wrapped disabled trigger focusable without opening it',
    async () => {
      const onOpenChange = vi.fn();
      const { user } = render(
        <Menu2>
          <Menu2Trigger render={<Button>Open</Button>} />
          <Menu2Popup>
            <Menu2Submenu onOpenChange={onOpenChange}>
              <Tooltip title="Unavailable" describeChild>
                <Menu2SubmenuTrigger disabled>More</Menu2SubmenuTrigger>
              </Tooltip>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
            <Menu2Item>After</Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );
      await act(async () => screen.getByRole('button', { name: 'Open' }).focus());
      await user.keyboard('{ArrowDown}');
      const trigger = await screen.findByRole('menuitem', { name: 'More' });
      // Initial focus skips disabled items; arrow navigation can still reach them.
      await waitFor(() =>
        expect(document.activeElement).to.equal(screen.getByRole('menuitem', { name: 'After' })),
      );
      await user.keyboard('{ArrowUp}');
      await waitFor(() => expect(document.activeElement).to.equal(trigger));
      expect(trigger).to.have.attribute('aria-disabled', 'true');
      expect(getComputedStyle(trigger).pointerEvents).to.equal('none');
      await user.keyboard('{Enter}{ArrowRight}');
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('menuitem', { name: 'Nested' })).to.equal(null);
      await user.keyboard('{ArrowDown}');
      expect(document.activeElement).to.equal(screen.getByRole('menuitem', { name: 'After' }));
    },
  );

  it('provides live state to the render callback and indicator slot', async () => {
    const forwardedRef = React.createRef<HTMLDivElement>();
    const indicatorRef = React.createRef<HTMLSpanElement>();
    const onClick = vi.fn();
    // A page-sized anchor leaves no space for the popup and can cause resize loops.
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup>
          <Menu2Submenu>
            <Menu2SubmenuTrigger
              openOnHover={false}
              divider
              disableGutters
              ref={forwardedRef}
              onClick={onClick}
              render={(props, state) => (
                <div
                  {...props}
                  data-open-state={String(state.open)}
                  data-highlighted-state={String(state.highlighted)}
                  data-state-keys={Object.keys(state).sort().join(',')}
                />
              )}
              slotProps={{
                indicator: (state) => ({
                  ref: indicatorRef,
                  'data-open-state': String(state.open),
                  sx: { color: state.open ? 'rgb(1, 2, 3)' : 'rgb(4, 5, 6)' },
                }),
              }}
            >
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup>
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Popup>
      </Menu2>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    expect(forwardedRef.current).to.equal(trigger);
    // The Base UI state as is, without the visual props.
    expect(trigger).to.have.attribute('data-state-keys', 'disabled,highlighted,open');
    expect(indicatorRef.current).to.equal(trigger.querySelector(`.${classes.indicator}`));
    expect(indicatorRef.current).to.have.attribute('data-open-state', 'false');
    expect(getComputedStyle(indicatorRef.current!).color).to.equal('rgb(4, 5, 6)');
    expect(trigger).to.have.attribute('data-open-state', 'false');
    // Let the parent popup take its initial focus before opening a child popup.
    await waitFor(() =>
      expect(screen.getByRole('menu').contains(document.activeElement)).to.equal(true),
    );
    await user.click(trigger);
    await waitFor(() => expect(trigger).to.have.attribute('data-open-state', 'true'));
    expect(indicatorRef.current).to.have.attribute('data-open-state', 'true');
    expect(getComputedStyle(indicatorRef.current!).color).to.equal('rgb(1, 2, 3)');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(trigger).to.have.attribute('data-highlighted-state', 'true');
    expect(forwardedRef.current).to.equal(trigger);
  });

  it('applies the trigger theme defaults, overrides, and variants', () => {
    const theme = createTheme({
      components: {
        MuiMenu2SubmenuTrigger: {
          defaultProps: {
            disableRipple: true,
            render: <li className="custom-trigger" />,
          },
          styleOverrides: { root: { color: 'rgb(1, 2, 3)' } },
          variants: [{ props: { divider: true }, style: { paddingLeft: 24 } }],
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Submenu>
              <Menu2SubmenuTrigger
                divider
                className="external-trigger"
                sx={[false, (t) => ({ paddingRight: t.spacing(3) })]}
              >
                More
              </Menu2SubmenuTrigger>
              <Menu2SubmenuPopup>
                <Menu2Item>Nested</Menu2Item>
              </Menu2SubmenuPopup>
            </Menu2Submenu>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );
    const trigger = screen.getByRole('menuitem', { name: 'More' });
    expect(trigger.tagName).to.equal('LI');
    expect(trigger).to.have.class(classes.root);
    expect(trigger).to.have.class('MuiButtonBase-root');
    expect(trigger).to.have.class('custom-trigger');
    expect(trigger).to.have.class('external-trigger');
    expect(trigger).to.have.class(classes.divider);
    expect(getComputedStyle(trigger).color).to.equal('rgb(1, 2, 3)');
    expect(getComputedStyle(trigger).paddingLeft).to.equal('24px');
    expect(getComputedStyle(trigger).paddingRight).to.equal('24px');
    expect(trigger.querySelector(`.${classes.indicator}`)).not.to.equal(null);
  });
});
