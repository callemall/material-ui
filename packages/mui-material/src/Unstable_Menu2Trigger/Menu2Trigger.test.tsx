import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as React from 'react';
import {
  act,
  createRenderer,
  isJsdom,
  reactMajor,
  screen,
  waitFor,
} from '@mui/internal-test-utils';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import Tooltip from '@mui/material/Tooltip';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Trigger, { menu2TriggerClasses } from '@mui/material/Unstable_Menu2Trigger';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import { resetMenu2WarningFlags } from '@mui/material/Unstable_Menu2/menu2Utils';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import describeConformance from '../../test/describeConformance';

describe('<Menu2Trigger />', () => {
  const { render } = createRenderer();

  beforeEach(() => {
    resetMenu2WarningFlags();
  });

  describeConformance(<Menu2Trigger render={<button type="button">Actions</button>} />, () => ({
    classes: menu2TriggerClasses,
    inheritComponent: 'button',
    render: (node) => render(node, { wrapper: Menu2 }),
    refInstanceof: window.HTMLButtonElement,
    muiName: 'MuiMenu2Trigger',
    // This behavioral wrapper styles its render element through className, not a
    // classes/component prop or styled slots. Theme default props still apply.
    skip: ['classesRoot', 'componentProp', 'themeStyleOverrides', 'themeVariants'],
  }));

  it('warns once for a fragment without a secondary missing-ref warning', () => {
    expect(() => {
      const { setProps } = render(
        <Menu2Trigger
          render={
            <React.Fragment>
              <button type="button">First</button>
              <button type="button">Second</button>
            </React.Fragment>
          }
        />,
        { wrapper: Menu2 },
      );
      setProps({ 'aria-label': 'Updated actions' });
    }).toErrorDev([
      'MUI: The `render` prop of `Menu2Trigger` cannot be a fragment',
      // React 19 rejects the trigger props on the fragment at each render, and
      // Base UI finds no <button> behind the fragment ref.
      reactMajor >= 19 && 'Invalid prop `onClick` supplied to `React.Fragment`',
      reactMajor >= 19 && 'Base UI: A component that acts as a button expected a native <button>',
      reactMajor >= 19 && 'Invalid prop `onClick` supplied to `React.Fragment`',
      reactMajor >= 19 && 'Invalid prop `onClick` supplied to `React.Fragment`',
    ]);
  });

  it('warns once when a render element drops the ref', () => {
    const RefDroppingChild = React.forwardRef<HTMLButtonElement, React.ComponentProps<'button'>>(
      function RefDroppingChild(props, _ref) {
        return <button type="button" {...props} />;
      },
    );

    expect(() => {
      const { setProps } = render(
        <Menu2Trigger render={<RefDroppingChild>Actions</RefDroppingChild>} />,
        { wrapper: Menu2 },
      );
      setProps({ 'aria-label': 'Updated actions' });
    }).toErrorDev([
      'MUI: The element rendered by the `render` prop of `Menu2Trigger` did not receive a ref',
    ]);
  });

  it('forwards props and merges render element refs and handlers without a wrapping element', async () => {
    const childRef = React.createRef<HTMLButtonElement>();
    const triggerRef = React.createRef<HTMLElement>();
    const childClick = vi.fn();
    const triggerClick = vi.fn();
    const { user, unmount } = render(
      <Menu2>
        <div data-testid="container">
          <Menu2Trigger
            ref={triggerRef}
            className="trigger-class"
            data-testid="trigger"
            title="Open actions"
            onClick={triggerClick}
            render={
              <Button ref={childRef} className="child-class" onClick={childClick} disableRipple>
                Actions
              </Button>
            }
          />
        </div>
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Item</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const button = screen.getByRole('button', { name: 'Actions' });
    const container = screen.getByTestId('container');

    expect(container.children).to.have.length(1);
    expect(button.parentElement).to.equal(container);
    expect(button).to.have.attribute('data-testid', 'trigger');
    expect(button).to.have.attribute('title', 'Open actions');
    expect(button).to.have.class('child-class');
    expect(button).to.have.class('trigger-class');
    expect(button).to.have.class(menu2TriggerClasses.root);
    expect(childRef.current).to.equal(button);
    expect(triggerRef.current).to.equal(button);

    await user.click(button);

    expect(await screen.findByRole('menu')).not.to.equal(null);
    expect(childClick).toHaveBeenCalledTimes(1);
    expect(triggerClick).toHaveBeenCalledTimes(1);
    expect(button.parentElement).to.equal(container);
    unmount();
    expect(childRef.current).to.equal(null);
    expect(triggerRef.current).to.equal(null);
  });

  it('forwards Tooltip props and its ref to the render element', async () => {
    const { user } = render(
      <Menu2>
        <Tooltip title="Document actions" describeChild enterDelay={0} leaveDelay={0}>
          <Menu2Trigger render={<Button disableRipple>Actions</Button>} />
        </Tooltip>
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Rename</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const button = screen.getByRole('button', { name: 'Actions' });

    await user.hover(button);

    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).to.have.text('Document actions');
    expect(button).to.have.attribute('aria-describedby', tooltip.id);
    await user.unhover(button);
    await waitFor(() => expect(screen.queryByRole('tooltip')).to.equal(null));
    await user.click(button);

    expect(await screen.findByRole('menu', { name: 'Actions' })).not.to.equal(null);
  });

  it('supports a non-native button render element', async () => {
    const { user } = render(
      <Menu2>
        <Menu2Trigger
          nativeButton={false}
          render={
            <span role="button" tabIndex={0}>
              Actions
            </span>
          }
        />
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Item</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const button = screen.getByRole('button', { name: 'Actions' });

    expect(button.tagName).to.equal('SPAN');
    expect(button).not.to.have.attribute('nativebutton');
    await act(async () => button.focus());
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('menu', { name: 'Actions' })).not.to.equal(null);
    await waitFor(() =>
      expect(document.activeElement).to.equal(screen.getByRole('menuitem', { name: 'Item' })),
    );
  });

  [
    {
      name: 'ListItemButton',
      element: (onClick: () => void) => <ListItemButton onClick={onClick}>Actions</ListItemButton>,
    },
    {
      name: 'clickable Chip',
      element: (onClick: () => void) => <Chip label="Actions" clickable onClick={onClick} />,
    },
  ].forEach(({ name, element }) => {
    (['pointer', 'Enter', 'Space'] as const).forEach((activation) => {
      it(`opens once after ${activation} activation with a non-native ${name}`, async () => {
        const onClick = vi.fn();
        const onOpenChange = vi.fn();
        const { user } = render(
          <Menu2 onOpenChange={onOpenChange}>
            <Menu2Trigger nativeButton={false} render={element(onClick)} />
            <Menu2Popup transitionDuration={0}>
              <Menu2Item>Item</Menu2Item>
            </Menu2Popup>
          </Menu2>,
        );
        const trigger = screen.getByRole('button', { name: 'Actions' });
        if (activation === 'pointer') {
          await user.click(trigger);
        } else {
          await act(async () => trigger.focus());
          await user.keyboard(`[${activation}]`);
        }

        expect(await screen.findByRole('menu')).not.to.equal(null);
        expect(onOpenChange).toHaveBeenCalledTimes(1);
        expect(onOpenChange.mock.calls[0][0]).to.equal(true);
        expect(onClick).toHaveBeenCalledTimes(1);
      });
    });
  });

  it('passes children as content to the render element', () => {
    render(<Menu2Trigger render={<Button disableRipple />}>Actions</Menu2Trigger>, {
      wrapper: Menu2,
    });

    expect(screen.getByRole('button', { name: 'Actions' })).to.have.class(menu2TriggerClasses.root);
  });

  it('passes props, ref, and live state to a render callback', async () => {
    const triggerRef = React.createRef<HTMLElement>();
    const onClick = vi.fn();
    const { user } = render(
      <Menu2>
        <Menu2Trigger
          ref={triggerRef}
          onClick={onClick}
          className="trigger-class"
          render={(props, state) => (
            <button {...props} data-open={state.open} data-disabled={state.disabled}>
              Actions
            </button>
          )}
        />
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Item</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const button = screen.getByRole('button', { name: 'Actions' });

    expect(triggerRef.current).to.equal(button);
    expect(button).to.have.class('trigger-class');
    expect(button).to.have.class(menu2TriggerClasses.root);
    expect(button).to.have.attribute('data-open', 'false');
    expect(button).to.have.attribute('data-disabled', 'false');

    await user.click(button);

    expect(await screen.findByRole('menu', { name: 'Actions' })).not.to.equal(null);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).to.have.attribute('data-open', 'true');
    expect(button).to.have.class(menu2TriggerClasses.open);

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('menu')).to.equal(null));
    expect(button).to.have.attribute('data-open', 'false');
    expect(button).not.to.have.class(menu2TriggerClasses.open);
    await waitFor(() => expect(document.activeElement).to.equal(button));
  });

  it('warns when a render callback does not forward the ref', () => {
    expect(() => {
      render(<Menu2Trigger render={() => <button type="button">Actions</button>} />, {
        wrapper: Menu2,
      });
    }).toErrorDev([
      'MUI: The element rendered by the `render` prop of `Menu2Trigger` did not receive a ref',
    ]);
  });

  it('does not open the menu from a disabled trigger', async () => {
    const changed = vi.fn();
    const { user } = render(
      <Menu2 onOpenChange={changed}>
        <Menu2Trigger disabled render={<button type="button">Disabled</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Item</Menu2Item>
        </Menu2Popup>
      </Menu2>,
    );
    const disabled = screen.getByRole('button', { name: 'Disabled' });

    expect(disabled).to.have.attribute('disabled');
    expect(disabled).to.have.class(menu2TriggerClasses.disabled);
    await user.click(disabled);
    expect(changed).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).to.equal(null);
  });

  it('inherits and updates the disabled state from the menu', async () => {
    function Test() {
      const [disabled, setDisabled] = React.useState(true);
      return (
        <React.Fragment>
          <button type="button" onClick={() => setDisabled(false)}>
            Enable menu
          </button>
          <Menu2 disabled={disabled}>
            <Menu2Trigger render={<button type="button">Actions</button>} />
            <Menu2Popup transitionDuration={0}>
              <Menu2Item>Item</Menu2Item>
            </Menu2Popup>
          </Menu2>
        </React.Fragment>
      );
    }
    const { user } = render(<Test />);
    const button = screen.getByRole('button', { name: 'Actions' });

    expect(button).to.have.attribute('disabled');
    expect(button).to.have.attribute('data-disabled', '');
    expect(button).to.have.class(menu2TriggerClasses.disabled);
    await user.click(button);
    expect(screen.queryByRole('menu')).to.equal(null);
    await user.click(screen.getByRole('button', { name: 'Enable menu' }));

    expect(button).not.to.have.attribute('disabled');
    expect(button).not.to.have.attribute('data-disabled');
    expect(button).not.to.have.class(menu2TriggerClasses.disabled);
    await user.click(button);
    expect(await screen.findByRole('menu', { name: 'Actions' })).not.to.equal(null);
  });

  [false, true].forEach((openOnHover) => {
    it.skipIf(isJsdom())(`respects openOnHover=${openOnHover}`, async () => {
      const { user } = render(
        <Menu2>
          <Menu2Trigger
            // TODO: Remove the static id when the minimum Base UI version includes
            // https://github.com/mui/base-ui/pull/6359. A generated id drops the hover listeners on React 17.
            id="trigger"
            openOnHover={openOnHover}
            delay={0}
            closeDelay={0}
            render={<Button disableRipple>Actions</Button>}
          />
          <Menu2Popup transitionDuration={0}>
            <Menu2Item>Item</Menu2Item>
          </Menu2Popup>
        </Menu2>,
      );
      const trigger = screen.getByRole('button', { name: 'Actions' });

      await user.hover(trigger);

      if (openOnHover) {
        expect(await screen.findByRole('menu', { name: 'Actions' })).not.to.equal(null);
        expect(trigger).to.have.class(menu2TriggerClasses.open);
      } else {
        expect(screen.queryByRole('menu')).to.equal(null);
        expect(trigger).not.to.have.class(menu2TriggerClasses.open);
      }
      await user.unhover(trigger);
    });
  });
});
