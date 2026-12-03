import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { spy } from 'sinon';
import { act, createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import type { Menu2RadioItemProps } from '@mui/material/Unstable_Menu2RadioItem';
import Menu2RadioItem, {
  menu2RadioItemClasses as classes,
  menu2RadioItemIndicatorClasses,
} from '@mui/material/Unstable_Menu2RadioItem';
import describeConformance from '../../test/describeConformance';

const renderCases: {
  name: string;
  render?: Menu2RadioItemProps['render'];
  slots?: Menu2RadioItemProps['slots'];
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

describe('<Menu2RadioItem />', () => {
  const { render } = createRenderer();

  describeConformance(<Menu2RadioItem value="one">One</Menu2RadioItem>, () => ({
    classes,
    render: (node) =>
      render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2RadioGroup>{node}</Menu2RadioGroup>
          </Menu2Popup>
        </Menu2>,
      ),
    getRootElement: ({ baseElement }) => baseElement.querySelector(`.${classes.root}`),
    refInstanceof: window.HTMLDivElement,
    skip: ['componentProp'],
    slots: {
      root: { expectedClassName: classes.root },
      indicator: { expectedClassName: classes.indicator },
    },
    muiName: 'MuiMenu2RadioItem',
    testVariantProps: { 'data-variant': 'probe' },
  }));

  it('replaces the styled root and keeps the checked state and indicator slots', async () => {
    const renderItem = vi.fn(() => <div />);
    const slotRef = React.createRef<HTMLDivElement>();
    const { user } = render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2RadioGroup defaultValue="one">
            <Menu2RadioItem
              value="two"
              render={renderItem}
              icon={<span data-testid="icon" />}
              checkedIcon={<span data-testid="checked-icon" />}
              slots={{ root: 'div' }}
              slotProps={{
                root: (ownerState) => ({
                  ref: slotRef,
                  'data-slot-checked': String(ownerState.checked),
                  'data-slot-value': ownerState.value,
                }),
              }}
              sx={{ paddingLeft: '31px' }}
            >
              Two
            </Menu2RadioItem>
          </Menu2RadioGroup>
        </Menu2Popup>
      </Menu2>,
    );
    const item = screen.getByRole('menuitemradio', { name: 'Two' });
    const indicator = item.querySelector(`.${menu2RadioItemIndicatorClasses.root}`)!;
    expect(slotRef.current).to.equal(item);
    expect(item).to.have.attribute('data-slot-checked', 'false');
    expect(item).to.have.attribute('data-slot-value', 'two');
    expect(item).not.to.have.class('MuiButtonBase-root');
    expect(getComputedStyle(item).display).not.to.equal('flex');
    expect(getComputedStyle(item).paddingLeft).not.to.equal('31px');
    expect(indicator).to.have.class(classes.indicator);
    expect(indicator.querySelector('[data-testid="icon"]')).not.to.equal(null);
    expect(renderItem).not.toHaveBeenCalled();

    await user.click(item);
    expect(item).to.have.attribute('aria-checked', 'true');
    expect(item).to.have.attribute('data-slot-checked', 'true');
    expect(indicator).to.have.attribute('data-checked');
    expect(indicator.querySelector('[data-testid="checked-icon"]')).not.to.equal(null);
    expect(item.querySelector(`.${menu2RadioItemIndicatorClasses.root}`)).to.equal(indicator);
    expect(slotRef.current).to.equal(item);
  });

  // The item root is a ButtonBase. Base UI and ButtonBase both emulate keyboard
  // activation on a non-native root, which used to select the item twice.
  renderCases.forEach(({ name, render: renderProp, nativeButton, slots }) => {
    it(`selects once per activation with a ${name} and keeps the menu open by default`, async () => {
      const onValueChange = spy();
      const onOpenChange = spy();
      const { user } = render(
        <Menu2 defaultOpen modal={false} onOpenChange={onOpenChange}>
          <Menu2Popup anchor={document.body}>
            <Menu2RadioGroup defaultValue="one" onValueChange={onValueChange}>
              <Menu2RadioItem
                value="two"
                render={renderProp}
                nativeButton={nativeButton}
                slots={slots}
                slotProps={{ root: (state) => ({ 'data-slot-checked': String(state.checked) }) }}
              >
                Two
              </Menu2RadioItem>
            </Menu2RadioGroup>
          </Menu2Popup>
        </Menu2>,
      );

      const item = screen.getByRole('menuitemradio', { name: 'Two' });
      await act(async () => {
        item.focus();
      });

      await user.keyboard('[Space]');
      expect(onValueChange.callCount).to.equal(1);
      expect(onValueChange.lastCall.args[0]).to.equal('two');
      expect(item).to.have.attribute('aria-checked', 'true');
      expect(item).to.have.attribute('data-slot-checked', 'true');
      expect(onOpenChange.callCount).to.equal(0);

      await user.keyboard('[Enter]');
      expect(onValueChange.callCount).to.equal(2);
      expect(onValueChange.lastCall.args[0]).to.equal('two');
      expect(onOpenChange.callCount).to.equal(0);

      await user.click(item);
      expect(onValueChange.callCount).to.equal(3);
      expect(onValueChange.lastCall.args[0]).to.equal('two');
      expect(item).to.have.attribute('aria-checked', 'true');
      expect(onOpenChange.callCount).to.equal(0);
      expect(screen.getByRole('menu')).not.to.equal(null);
    });
  });

  // A real browser reports the transform as a matrix, jsdom as written.
  function getScale(element: Element) {
    const { transform } = window.getComputedStyle(element);
    return Number(/^(?:matrix|scale)\(([^,)]+)/.exec(transform)?.[1]);
  }

  function renderGroup() {
    return render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2RadioGroup defaultValue="one">
            <Menu2RadioItem value="one">One</Menu2RadioItem>
            <Menu2RadioItem value="two">Two</Menu2RadioItem>
          </Menu2RadioGroup>
        </Menu2Popup>
      </Menu2>,
    );
  }

  // The indicator is aria-hidden, so find it by its utility class.
  function getIndicator(name: string) {
    return screen
      .getByRole('menuitemradio', { name })
      .querySelector(`.${menu2RadioItemIndicatorClasses.root}`)!;
  }

  it('renders both Radio layers and scales the dot with the state', () => {
    renderGroup();

    const checked = getIndicator('One');
    const unchecked = getIndicator('Two');
    [checked, unchecked].forEach((indicator) => {
      expect(indicator.querySelector('[data-testid="RadioButtonUncheckedIcon"]')).not.to.equal(
        null,
      );
      expect(indicator.querySelector('[data-testid="RadioButtonCheckedIcon"]')).not.to.equal(null);
    });
    expect(getScale(checked.querySelector('[data-testid="RadioButtonCheckedIcon"]')!)).to.equal(1);
    expect(getScale(unchecked.querySelector('[data-testid="RadioButtonCheckedIcon"]')!)).to.equal(
      0,
    );
  });

  it.skipIf(isJsdom())('keeps the transition the real Radio animates the dot with', () => {
    renderGroup();

    const dot = getIndicator('One').querySelector('[data-testid="RadioButtonCheckedIcon"]')!;
    expect(window.getComputedStyle(dot).transitionProperty).to.contain('transform');
  });

  it('keeps the icon and dot mounted when selection changes', async () => {
    const { user } = renderGroup();
    const indicator = getIndicator('Two');
    const icon = indicator.firstElementChild;
    const dot = indicator.querySelector('[data-testid="RadioButtonCheckedIcon"]')!;
    expect(getScale(dot)).to.equal(0);

    await user.click(screen.getByRole('menuitemradio', { name: 'Two' }));
    expect(indicator.firstElementChild).to.equal(icon);
    expect(indicator.querySelector('[data-testid="RadioButtonCheckedIcon"]')).to.equal(dot);
    await waitFor(() => expect(getScale(dot)).to.equal(1));

    await user.click(screen.getByRole('menuitemradio', { name: 'One' }));
    expect(indicator.firstElementChild).to.equal(icon);
    expect(indicator.querySelector('[data-testid="RadioButtonCheckedIcon"]')).to.equal(dot);
    await waitFor(() => expect(getScale(dot)).to.equal(0));
  });
});
