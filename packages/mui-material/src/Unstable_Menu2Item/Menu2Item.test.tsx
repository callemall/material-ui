import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { spy } from 'sinon';
import { act, createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import Tooltip from '@mui/material/Tooltip';
import { touchRippleClasses } from '@mui/material/ButtonBase';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import type { Menu2ItemOwnerState, Menu2ItemProps } from '@mui/material/Unstable_Menu2Item';
import Menu2Item, { menu2ItemClasses as classes } from '@mui/material/Unstable_Menu2Item';
import describeConformance from '../../test/describeConformance';

describe('<Menu2Item />', () => {
  const { render } = createRenderer();

  describeConformance(<Menu2Item>Item</Menu2Item>, () => ({
    classes,
    render: (node) =>
      render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>{node}</Menu2Popup>
        </Menu2>,
      ),
    getRootElement: ({ baseElement }) => baseElement.querySelector(`.${classes.root}`),
    refInstanceof: window.HTMLDivElement,
    skip: ['componentProp'],
    slots: { root: { expectedClassName: classes.root } },
    muiName: 'MuiMenu2Item',
    testVariantProps: { divider: true },
  }));

  it('forwards DOM props and refs to a custom render element without internal props', async () => {
    let received: string[] = [];
    const rootRef = React.createRef<HTMLElement>();
    const slotRef = React.createRef<HTMLDivElement>();
    const renderRef = React.createRef<HTMLDivElement>();
    const CustomRoot = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
      function CustomRoot(props, ref) {
        received = Object.keys(props);
        return <div ref={ref} {...props} />;
      },
    );

    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Item
            ref={rootRef}
            render={<CustomRoot ref={renderRef} data-custom="value" />}
            slotProps={{ root: { ref: slotRef } }}
          >
            Item
          </Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );

    const item = await screen.findByRole('menuitem', { name: 'Item' });
    expect(rootRef.current).to.equal(item);
    expect(slotRef.current).to.equal(item);
    expect(renderRef.current).to.equal(item);
    expect(item).to.have.attribute('data-custom', 'value');
    expect(received).to.include('className');
    expect(received).not.to.include('disableRipple');
    expect(received).not.to.include('nativeButton');
    expect(received).not.to.include('ownerState');
    expect(received).not.to.include('sx');
    expect(received).not.to.include('internalRender');
    expect(received).not.to.include('internalRenderState');
  });

  it.skipIf(isJsdom())(
    'makes the full row clickable when rendered as a native button',
    async () => {
      const onClick = vi.fn();
      const { user } = render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body} slots={{ transition: null }} sx={{ width: 320 }}>
            <Menu2Item render={<button />} onClick={onClick}>
              Save
            </Menu2Item>
            <Menu2Item render={<button />} sx={{ width: 96 }}>
              Cancel
            </Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      const popup = screen.getByRole('menu');
      const item = screen.getByRole('menuitem', { name: 'Save' });
      const { top, height } = item.getBoundingClientRect();
      const hit = document.elementFromPoint(
        popup.getBoundingClientRect().right - 1,
        top + height / 2,
      );

      expect(hit).to.equal(item);
      expect(getComputedStyle(item).textAlign).to.equal('start');
      expect(
        screen.getByRole('menuitem', { name: 'Cancel' }).getBoundingClientRect().width,
      ).to.equal(96);
      await user.click(hit!);
      expect(onClick).toHaveBeenCalledTimes(1);
    },
  );

  it('keeps Material styles, theme overrides, and sx on a rendered element', () => {
    const theme = createTheme({
      spacing: 10,
      components: {
        MuiMenu2Item: {
          styleOverrides: { root: { paddingTop: '21px' } },
          variants: [{ props: { divider: true }, style: { paddingBottom: '19px' } }],
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Item
              divider
              className="external-item"
              render={<li className="custom-item" />}
              sx={[false, (t) => ({ paddingLeft: t.spacing(3), paddingRight: t.spacing(2) })]}
              style={{ marginLeft: 7, marginRight: 11 }}
              slotProps={{
                root: {
                  className: 'slot-item',
                  style: { marginRight: 13 },
                  sx: { paddingLeft: '35px' },
                },
              }}
            >
              Item
            </Menu2Item>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );

    const item = screen.getByRole('menuitem', { name: 'Item' });
    expect(item.tagName).to.equal('LI');
    expect(item).to.have.class(classes.root);
    expect(item).to.have.class(classes.divider);
    expect(item).to.have.class('MuiButtonBase-root');
    expect(item).to.have.class('custom-item');
    expect(item).to.have.class('external-item');
    expect(item).to.have.class('slot-item');
    expect(item).not.to.have.attribute('sx');
    const styles = getComputedStyle(item);
    expect(styles.display).to.equal('flex');
    expect(styles.paddingTop).to.equal('21px');
    expect(styles.paddingBottom).to.equal('19px');
    expect(styles.paddingLeft).to.equal('35px');
    expect(styles.paddingRight).to.equal('20px');
    expect(styles.marginLeft).to.equal('7px');
    expect(styles.marginRight).to.equal('13px');
  });

  describe('root slot', () => {
    it('replaces the styled root without Material styles or ripple', async () => {
      const rootRef = React.createRef<HTMLElement>();
      const slotRef = React.createRef<HTMLDivElement>();
      const theme = createTheme({
        components: {
          MuiMenu2Item: { styleOverrides: { root: { paddingTop: '21px' } } },
        },
      });
      const { user, unmount } = render(
        <ThemeProvider theme={theme}>
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body}>
              <Menu2Item
                ref={rootRef}
                divider
                closeOnClick={false}
                className="external-item"
                slots={{ root: 'div' }}
                slotProps={{
                  root: {
                    ref: slotRef,
                    className: 'slot-item',
                    // The cast passes data-* without a DataAttributesOverrides augmentation.
                    ...({ 'data-custom': 'value' } as object),
                  },
                }}
                sx={{ paddingLeft: '31px' }}
              >
                Item
              </Menu2Item>
            </Menu2Popup>
          </Menu2>
        </ThemeProvider>,
      );

      const item = screen.getByRole('menuitem', { name: 'Item' });
      expect(rootRef.current).to.equal(item);
      expect(slotRef.current).to.equal(item);
      expect(item).to.have.class(classes.root);
      expect(item).to.have.class(classes.divider);
      expect(item).to.have.class('external-item');
      expect(item).to.have.class('slot-item');
      expect(item).to.have.attribute('data-custom', 'value');
      expect(item).not.to.have.class('MuiButtonBase-root');
      expect(getComputedStyle(item).display).not.to.equal('flex');
      expect(getComputedStyle(item).paddingTop).not.to.equal('21px');
      expect(getComputedStyle(item).paddingLeft).not.to.equal('31px');
      for (const attribute of ['sx', 'ownerstate', 'component', 'disableripple', 'nativebutton']) {
        expect(item).not.to.have.attribute(attribute);
      }

      await user.pointer({ keys: '[MouseLeft>]', target: item });
      expect(item.querySelector(`.${touchRippleClasses.root}`)).to.equal(null);
      await user.pointer({ keys: '[/MouseLeft]', target: item });

      unmount();
      expect(rootRef.current).to.equal(null);
      expect(slotRef.current).to.equal(null);
    });

    it('uses a custom root instead of render without forwarding default-root props', () => {
      let received: string[] = [];
      const renderItem = vi.fn(() => <div />);
      const CustomRoot = React.forwardRef<
        HTMLDivElement,
        React.HTMLAttributes<HTMLDivElement> & { ownerState?: Menu2ItemOwnerState; sx?: unknown }
      >(function CustomRoot({ ownerState, sx, ...props }, ref) {
        received = Object.keys(props);
        return <div {...props} ref={ref} data-custom-divider={String(ownerState?.divider)} />;
      });
      render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Item divider disableRipple slots={{ root: CustomRoot }} render={renderItem}>
              Item
            </Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      const item = screen.getByRole('menuitem', { name: 'Item' });
      expect(item).to.have.attribute('data-custom-divider', 'true');
      expect(item).to.have.class(classes.root);
      expect(item).not.to.have.class('MuiButtonBase-root');
      expect(renderItem).not.toHaveBeenCalled();
      expect(received).to.include('className');
      for (const prop of [
        'internalRender',
        'internalRenderState',
        'component',
        'disableRipple',
        'nativeButton',
      ]) {
        expect(received).not.to.include(prop);
      }
    });

    it.skipIf(isJsdom())('updates slot state without replacing the focused root', async () => {
      const { user } = render(
        <Menu2>
          <Menu2Trigger render={<button type="button">Options</button>} />
          <Menu2Popup transitionDuration={0}>
            <Menu2Item>Before</Menu2Item>
            <Menu2Item
              divider
              disableGutters
              label="Item"
              slots={{ root: 'div' }}
              slotProps={{
                root: (ownerState) => ({
                  'data-slot-highlighted': String(ownerState.highlighted),
                  'data-slot-disabled': String(ownerState.disabled),
                  'data-slot-divider': String(ownerState.divider),
                  'data-slot-gutters': String(ownerState.disableGutters),
                  'data-slot-label': ownerState.label,
                }),
              }}
            >
              Item
            </Menu2Item>
            <Menu2Item>After</Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      await user.click(screen.getByRole('button', { name: 'Options' }));
      const item = await screen.findByRole('menuitem', { name: 'Item' });
      await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
      expect(item).to.have.attribute('data-slot-highlighted', 'false');
      expect(item).to.have.attribute('data-slot-disabled', 'false');
      expect(item).to.have.attribute('data-slot-divider', 'true');
      expect(item).to.have.attribute('data-slot-gutters', 'true');
      expect(item).to.have.attribute('data-slot-label', 'Item');

      await user.keyboard('{ArrowDown}{ArrowDown}');
      await waitFor(() => expect(item).toHaveFocus());
      expect(item).to.have.attribute('data-slot-highlighted', 'true');
      expect(item).to.have.attribute('data-highlighted');
      expect(item).to.have.class(classes.highlighted);
      expect(screen.getByRole('menuitem', { name: 'Item' })).to.equal(item);

      await user.keyboard('{ArrowDown}');
      await waitFor(() => expect(item).to.have.attribute('data-slot-highlighted', 'false'));
      expect(item).not.to.have.attribute('data-highlighted');
      expect(screen.getByRole('menuitem', { name: 'Item' })).to.equal(item);
    });

    const CustomButton = React.forwardRef<
      HTMLButtonElement,
      React.ButtonHTMLAttributes<HTMLButtonElement> & { ownerState?: object; sx?: unknown }
    >(function CustomButton({ ownerState, sx, ...props }, ref) {
      return <button {...props} ref={ref} />;
    });

    (
      [
        { name: 'host div', root: 'div', nativeButton: undefined },
        { name: 'host button', root: 'button', nativeButton: undefined },
        { name: 'custom button', root: CustomButton, nativeButton: true },
      ] as const
    ).forEach(({ name, root, nativeButton }) => {
      it(`merges handlers and activates once per key or click with a ${name}`, async () => {
        const onClick = vi.fn();
        const onSlotClick = vi.fn();
        const { user } = render(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body}>
              <Menu2Item
                nativeButton={nativeButton}
                closeOnClick={false}
                onClick={onClick}
                render={root === 'div' ? <button /> : <div />}
                slots={{ root }}
                slotProps={{ root: { onClick: onSlotClick } }}
              >
                Item
              </Menu2Item>
            </Menu2Popup>
          </Menu2>,
        );

        const item = screen.getByRole('menuitem', { name: 'Item' });
        expect(item.tagName).to.equal(root === 'div' ? 'DIV' : 'BUTTON');
        await act(async () => item.focus());
        await user.keyboard('[Space][Enter]');
        await user.click(item);
        expect(onClick).toHaveBeenCalledTimes(3);
        expect(onSlotClick).toHaveBeenCalledTimes(3);
        expect(screen.getByRole('menu')).not.to.equal(null);
      });
    });

    it('closes by default when a replacement root is activated', async () => {
      const onOpenChange = vi.fn();
      const { user } = render(
        <Menu2 defaultOpen modal={false} onOpenChange={onOpenChange}>
          <Menu2Popup anchor={document.body}>
            <Menu2Item slots={{ root: 'div' }}>Item</Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      const item = screen.getByRole('menuitem', { name: 'Item' });
      await act(async () => item.focus());
      await user.keyboard('[Enter]');

      await waitFor(() => expect(screen.queryByRole('menu')).to.equal(null));
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange.mock.calls[0][0]).to.equal(false);
      expect(onOpenChange.mock.calls[0][1].reason).to.equal('item-press');
    });

    it('lets a root slot handler cancel Base UI activation', async () => {
      const onClick = vi.fn();
      const onOpenChange = vi.fn();
      const onSlotClick = vi.fn();
      const { user } = render(
        <Menu2 defaultOpen modal={false} onOpenChange={onOpenChange}>
          <Menu2Popup anchor={document.body}>
            <Menu2Item
              onClick={onClick}
              slots={{ root: 'div' }}
              slotProps={{
                root: {
                  onClick: (event) => {
                    event.preventBaseUIHandler();
                    onSlotClick();
                  },
                },
              }}
            >
              Item
            </Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      await user.click(screen.getByRole('menuitem', { name: 'Item' }));
      expect(onSlotClick).toHaveBeenCalledTimes(1);
      expect(onClick).not.toHaveBeenCalled();
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.getByRole('menu')).not.to.equal(null);
    });

    it('keeps a disabled replacement focusable without activation', async () => {
      const onClick = vi.fn();
      const { user } = render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Item disabled onClick={onClick} slots={{ root: 'div' }}>
              Item
            </Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      const item = screen.getByRole('menuitem', { name: 'Item' });
      expect(item).to.have.attribute('aria-disabled', 'true');
      expect(item).to.have.attribute('data-disabled');
      expect(item).to.have.class(classes.disabled);
      await act(async () => item.focus());
      expect(item).toHaveFocus();
      await user.keyboard('[Space][Enter]');
      await user.click(item);
      expect(onClick).not.toHaveBeenCalled();
      expect(screen.getByRole('menu')).not.to.equal(null);
    });
  });

  it('lets the item click handler prevent the menu from closing', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen modal={false} onOpenChange={onOpenChange}>
        <Menu2Popup anchor={document.body}>
          <Menu2Item onClick={(event) => event.preventBaseUIHandler()}>Item</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );

    await user.click(screen.getByRole('menuitem', { name: 'Item' }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).not.to.equal(null);
  });

  it.skipIf(isJsdom())('updates render state without replacing the focused item', async () => {
    const { user } = render(
      <Menu2>
        <Menu2Trigger render={<button type="button">Options</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Before</Menu2Item>
          <Menu2Item
            divider
            disableGutters
            render={(props, state) => (
              <div
                {...props}
                data-render-highlighted={String(state.highlighted)}
                data-render-disabled={String(state.disabled)}
                data-state-keys={Object.keys(state).sort().join(',')}
              />
            )}
          >
            Item
          </Menu2Item>
          <Menu2Item>After</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );

    await user.click(screen.getByRole('button', { name: 'Options' }));
    const item = await screen.findByRole('menuitem', { name: 'Item' });
    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
    expect(item).to.have.attribute('data-render-highlighted', 'false');
    expect(item).to.have.attribute('data-render-disabled', 'false');
    // The Base UI state as is, without the visual props.
    expect(item).to.have.attribute('data-state-keys', 'disabled,highlighted');

    await user.keyboard('{ArrowDown}{ArrowDown}');
    await waitFor(() => expect(item).toHaveFocus());
    expect(item).to.have.attribute('data-render-highlighted', 'true');
    expect(screen.getByRole('menuitem', { name: 'Item' })).to.equal(item);

    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(item).to.have.attribute('data-render-highlighted', 'false'));
    expect(screen.getByRole('menuitem', { name: 'Item' })).to.equal(item);
  });

  it('passes disabled state to render and prevents keyboard activation', async () => {
    const onClick = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Item
            disabled
            onClick={onClick}
            render={(props, state) => <div {...props} data-disabled={String(state.disabled)} />}
          >
            Item
          </Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const item = screen.getByRole('menuitem', { name: 'Item' });
    expect(item).to.have.attribute('aria-disabled', 'true');
    expect(item).to.have.attribute('data-disabled', 'true');
    await act(async () => item.focus());
    await user.keyboard('[Space][Enter]');
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).not.to.equal(null);
  });

  const renderCases: { name: string; render: NonNullable<Menu2ItemProps['render']> }[] = [
    { name: 'element', render: <div /> },
    { name: 'callback', render: (props) => <div {...props} /> },
    {
      name: 'tooltip callback',
      render: (props) => (
        <Tooltip title="Create a file" describeChild enterDelay={0} leaveDelay={0}>
          <div {...props} />
        </Tooltip>
      ),
    },
  ];

  renderCases.forEach(({ name, render: renderProp }) => {
    it.skipIf(isJsdom())(`keeps the first-press ripple with a ${name}`, async () => {
      const { user } = render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body} transitionDuration={0}>
            <Menu2Item render={renderProp} closeOnClick={false}>
              Item
            </Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );
      const item = screen.getByRole('menuitem', { name: 'Item' });
      await user.pointer({ keys: '[MouseLeft>]', target: item });
      await waitFor(() =>
        expect(item.querySelector(`.${touchRippleClasses.rippleVisible}`)).not.to.equal(null),
      );
      expect(item).to.have.text('Item');
      await user.pointer({ keys: '[/MouseLeft]', target: item });
    });
  });

  it.skipIf(isJsdom())('respects disableRipple with a rendered element', async () => {
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Item render={<div />} disableRipple closeOnClick={false}>
            Item
          </Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const item = screen.getByRole('menuitem', { name: 'Item' });
    await user.pointer({ keys: '[MouseLeft>]', target: item });
    expect(item.querySelector(`.${touchRippleClasses.root}`)).to.equal(null);
    await user.pointer({ keys: '[/MouseLeft]', target: item });
  });

  it('merges render-element handlers with menu handlers and activates once per key', async () => {
    const onClick = vi.fn();
    const renderOnClick = vi.fn();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Item
            closeOnClick={false}
            onClick={onClick}
            render={<div onClick={renderOnClick} />}
          >
            Item
          </Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const item = screen.getByRole('menuitem', { name: 'Item' });
    await act(async () => item.focus());
    await user.keyboard('[Space][Enter]');
    await user.click(item);
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(renderOnClick).toHaveBeenCalledTimes(3);
    expect(screen.getByRole('menu')).not.to.equal(null);
  });

  // The item root is a ButtonBase. Base UI and ButtonBase both emulate keyboard
  // activation on a non-native root, which used to fire the item twice.
  it('fires once per activation without closing when closeOnClick is false', async () => {
    const onClick = spy();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Item closeOnClick={false} onClick={onClick}>
            Item
          </Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );

    const item = screen.getByRole('menuitem', { name: 'Item' });
    await act(async () => {
      item.focus();
    });

    await user.keyboard('[Space]');
    expect(onClick.callCount).to.equal(1);

    await user.keyboard('[Enter]');
    expect(onClick.callCount).to.equal(2);

    await user.click(item);
    expect(onClick.callCount).to.equal(3);
    expect(screen.getByRole('menu')).not.to.equal(null);
  });

  (['pointer', 'Enter', 'Space'] as const).forEach((activation) => {
    it(`closes by default after ${activation} activation`, async () => {
      const onClick = spy();
      const onOpenChange = spy();
      const { user } = render(
        <Menu2 defaultOpen modal={false} onOpenChange={onOpenChange}>
          <Menu2Popup anchor={document.body}>
            <Menu2Item onClick={onClick}>Item</Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );

      const item = screen.getByRole('menuitem', { name: 'Item' });
      onOpenChange.resetHistory();

      if (activation === 'pointer') {
        await user.click(item);
      } else {
        await act(async () => {
          item.focus();
        });
        await user.keyboard(`[${activation}]`);
      }

      expect(onClick.callCount).to.equal(1);
      await waitFor(() => {
        expect(screen.queryByRole('menu')).to.equal(null);
      });
      expect(onOpenChange.callCount).to.equal(1);
      expect(onOpenChange.args[0][0]).to.equal(false);
      expect(onOpenChange.args[0][1].reason).to.equal('item-press');
      expect(onOpenChange.args[0][1].event).to.be.instanceOf(Event);
      expect(onOpenChange.args[0][1].event).to.equal(onClick.args[0][0].nativeEvent);
    });
  });
});
