import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import { StyledEngineProvider } from '@mui/styled-engine';
import { createTheme, styled, ThemeProvider } from '@mui/material/styles';
import { listItemIconClasses } from '@mui/material/ListItemIcon';
import SvgIcon, { svgIconClasses } from '@mui/material/SvgIcon';
import type { Menu2CheckboxItemSlotProps } from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2CheckboxItem, {
  getMenu2CheckboxItemUtilityClass,
  menu2CheckboxItemClasses,
} from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import Menu2RadioItem, {
  getMenu2RadioItemUtilityClass,
  menu2RadioItemClasses,
} from '@mui/material/Unstable_Menu2RadioItem';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2 from './Menu2';

interface IndicatorState {
  checked: boolean;
  disabled: boolean;
  highlighted: boolean;
}

interface ItemOptions {
  checked?: boolean;
  checkedClassName?: string;
  checkedIcon?: React.ReactNode;
  disabled?: boolean;
  disabledClassName?: string;
  icon?: React.ReactNode;
  indicator?: React.ElementType;
  indicatorClassName?: string;
  indicatorIconClassName?: string;
  indicatorProps?: Menu2CheckboxItemSlotProps['indicator'];
  otherRadioItem?: boolean;
}

const parts = [
  {
    name: 'MuiMenu2CheckboxItem',
    itemClasses: menu2CheckboxItemClasses,
    getUtilityClass: getMenu2CheckboxItemUtilityClass,
    role: 'menuitemcheckbox',
    createItem: (options: ItemOptions) => (
      <Menu2CheckboxItem
        defaultChecked={options.checked}
        checkedIcon={options.checkedIcon}
        disabled={options.disabled}
        icon={options.icon}
        closeOnClick={false}
        classes={{
          checked: options.checkedClassName,
          disabled: options.disabledClassName,
          indicator: options.indicatorClassName,
          indicatorIcon: options.indicatorIconClassName,
        }}
        slots={{ indicator: options.indicator }}
        slotProps={{ indicator: options.indicatorProps }}
      >
        Target
      </Menu2CheckboxItem>
    ),
  },
  {
    name: 'MuiMenu2RadioItem',
    itemClasses: menu2RadioItemClasses,
    getUtilityClass: getMenu2RadioItemUtilityClass,
    role: 'menuitemradio',
    createItem: (options: ItemOptions) => (
      <Menu2RadioGroup defaultValue={options.checked ? 'target' : undefined}>
        <Menu2RadioItem
          value="target"
          checkedIcon={options.checkedIcon}
          disabled={options.disabled}
          icon={options.icon}
          closeOnClick={false}
          classes={{
            checked: options.checkedClassName,
            disabled: options.disabledClassName,
            indicator: options.indicatorClassName,
            indicatorIcon: options.indicatorIconClassName,
          }}
          slots={{ indicator: options.indicator }}
          slotProps={{ indicator: options.indicatorProps }}
        >
          Target
        </Menu2RadioItem>
        {options.otherRadioItem && (
          <Menu2RadioItem value="other" closeOnClick={false}>
            Other
          </Menu2RadioItem>
        )}
      </Menu2RadioGroup>
    ),
  },
] as const;

const CustomIndicator = styled('span')({});

const OwnerStateIndicator = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & { ownerState: { checked: boolean } }
>(function OwnerStateIndicator({ ownerState, ...props }, ref) {
  return <span {...props} ref={ref} data-owner-checked={String(ownerState.checked)} />;
});

describe('Menu2 indicator slots', () => {
  const { render } = createRenderer();

  parts.forEach(({ name, itemClasses, getUtilityClass, role, createItem }) => {
    describe(`${name}`, () => {
      function renderItem(options: ItemOptions = {}) {
        return render(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body}>{createItem(options)}</Menu2Popup>
          </Menu2>,
        );
      }

      // The indicator is aria-hidden, so find it by its utility class.
      function queryIndicator() {
        return screen
          .getByRole(role, { name: 'Target' })
          .querySelector(`.${itemClasses.indicator}`);
      }

      it('uses the item indicator class and the global state classes', () => {
        expect(itemClasses.indicator).to.equal(`${name}-indicator`);
        expect(itemClasses.checked).to.equal('Mui-checked');
        expect(itemClasses.disabled).to.equal('Mui-disabled');
        expect(itemClasses.indicatorIcon).to.equal(`${name}-indicatorIcon`);
        (['indicator', 'checked', 'disabled', 'indicatorIcon'] as const).forEach((slot) => {
          expect(getUtilityClass(slot)).to.equal(itemClasses[slot]);
        });
      });

      (
        [
          { slotName: 'default', indicator: undefined },
          { slotName: 'host', indicator: 'i' },
          { slotName: 'custom', indicator: CustomIndicator },
        ] as const
      ).forEach(({ slotName, indicator }) => {
        it(`passes state, classes, attributes, and refs to the ${slotName} slot`, () => {
          const ref = React.createRef<HTMLSpanElement>();
          const { unmount } = renderItem({
            indicator,
            checked: true,
            checkedClassName: 'item-checked-class',
            checkedIcon: <span data-testid="checked-icon" />,
            disabled: true,
            disabledClassName: 'item-disabled-class',
            indicatorClassName: 'item-indicator-class',
            indicatorProps: {
              ref,
              className: 'slot-indicator-class',
              title: 'Indicator title',
              style: { marginLeft: '7px' },
              children: <span data-testid="custom-child" />,
              sx: { paddingLeft: '13px' },
            },
          });

          const target = screen.getByTitle('Indicator title');
          expect(ref.current).to.equal(target);
          expect(target.tagName).to.equal(indicator === 'i' ? 'I' : 'SPAN');
          if (slotName === 'default') {
            expect(target).not.to.have.class(listItemIconClasses.root);
          }
          [
            itemClasses.indicator,
            itemClasses.checked,
            itemClasses.disabled,
            'item-indicator-class',
            'slot-indicator-class',
          ].forEach((className) => {
            expect(target).to.have.class(className);
          });
          // The `classes.checked` and `classes.disabled` values apply to the root only.
          ['item-checked-class', 'item-disabled-class'].forEach((className) => {
            expect(screen.getByRole(role, { name: 'Target' })).to.have.class(className);
            expect(target).not.to.have.class(className);
          });
          expect(target).to.have.attribute('data-checked');
          expect(target).to.have.attribute('data-disabled');
          expect(target).to.have.attribute('aria-hidden', 'true');
          expect(target).to.have.attribute('title', 'Indicator title');
          expect(target.style.marginLeft).to.equal('7px');
          expect(target).not.to.have.attribute('ownerState');
          expect(target).not.to.have.attribute('sx');
          expect(target).not.to.have.attribute('keepMounted');
          expect(target.querySelector('[data-testid="custom-child"]')).not.to.equal(null);
          expect(screen.queryByTestId('checked-icon')).to.equal(null);
          if (indicator !== 'i') {
            expect(getComputedStyle(target).paddingLeft).to.equal('13px');
          }
          unmount();
          expect(ref.current).to.equal(null);
        });
      });

      it('renders another element on the default slot', () => {
        renderItem({ indicatorProps: { render: <i /> } });
        const indicator = queryIndicator()!;
        expect(indicator.tagName).to.equal('I');
        expect(getComputedStyle(indicator).minWidth).to.equal('36px');
        expect(indicator).to.have.attribute('aria-hidden', 'true');
      });

      it('passes the Base UI state and refs to a render function', async () => {
        const ref = React.createRef<HTMLElement>();
        const { user } = renderItem({
          indicatorProps: {
            ref,
            render: (props, state) => <i {...props} data-render-checked={String(state.checked)} />,
          },
        });
        const indicator = queryIndicator()!;
        expect(indicator.tagName).to.equal('I');
        expect(getComputedStyle(indicator).minWidth).to.equal('36px');
        expect(indicator).to.have.attribute('data-render-checked', 'false');
        expect(ref.current).to.equal(indicator);

        await user.click(screen.getByRole(role, { name: 'Target' }));
        expect(queryIndicator()).to.have.attribute('data-render-checked', 'true');
        expect(ref.current).to.equal(queryIndicator());
      });

      it('ignores render on a custom slot', () => {
        renderItem({
          indicator: CustomIndicator,
          indicatorProps: { render: <i /> },
        });
        const indicator = queryIndicator()!;
        expect(indicator.tagName).to.equal('SPAN');
        expect(indicator).not.to.have.attribute('render');
      });

      [false, true].forEach((modularCssLayers) => {
        it.skipIf(isJsdom())(
          `does not take ListItemIcon theme styles (modularCssLayers: ${modularCssLayers})`,
          () => {
            const theme = createTheme({
              modularCssLayers,
              components: {
                MuiListItemIcon: {
                  styleOverrides: { root: { minWidth: 48, paddingRight: 11 } },
                },
              },
            });
            render(
              <StyledEngineProvider enableCssLayer={modularCssLayers}>
                <ThemeProvider theme={theme}>
                  <Menu2 defaultOpen modal={false}>
                    <Menu2Popup anchor={document.body} slots={{ transition: null }}>
                      {createItem({})}
                    </Menu2Popup>
                  </Menu2>
                </ThemeProvider>
              </StyledEngineProvider>,
            );

            const indicator = queryIndicator()!;
            expect(indicator).not.to.have.class(listItemIconClasses.root);
            expect(getComputedStyle(indicator).minWidth).to.equal('36px');
            expect(getComputedStyle(indicator).paddingRight).to.equal('0px');
          },
        );
      });

      (
        [
          { iconSource: 'theme icons', itemIcons: {}, ids: ['theme-icon', 'theme-checked-icon'] },
          {
            iconSource: 'an item checkedIcon over the theme',
            itemIcons: { checkedIcon: <span data-testid="item-checked-icon" /> },
            ids: ['theme-icon', 'item-checked-icon'],
          },
          {
            iconSource: 'item icons over the theme',
            itemIcons: {
              icon: <span data-testid="item-icon" />,
              checkedIcon: <span data-testid="item-checked-icon" />,
            },
            ids: ['item-icon', 'item-checked-icon'],
          },
        ] as const
      ).forEach(({ iconSource, itemIcons, ids: [uncheckedId, checkedId] }) => {
        it(`renders the icon for each state from ${iconSource}`, async () => {
          const theme = createTheme({
            components: {
              [name]: {
                defaultProps: {
                  icon: <span data-testid="theme-icon" />,
                  checkedIcon: <span data-testid="theme-checked-icon" />,
                },
              },
            },
          });
          const { user } = render(
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body}>
                  {createItem({ otherRadioItem: true, ...itemIcons })}
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>,
          );
          const item = screen.getByRole(role, { name: 'Target' });
          const expectIcon = (id: string) => {
            ['theme-icon', 'theme-checked-icon', 'item-icon', 'item-checked-icon'].forEach(
              (testId) => {
                expect(item.querySelector(`[data-testid="${testId}"]`) !== null).to.equal(
                  testId === id,
                );
              },
            );
          };

          expectIcon(uncheckedId);
          await user.click(item);
          await waitFor(() => expect(item).to.have.attribute('aria-checked', 'true'));
          expectIcon(checkedId);
          await user.click(
            role === 'menuitemradio' ? screen.getByRole(role, { name: 'Other' }) : item,
          );
          await waitFor(() => expect(item).to.have.attribute('aria-checked', 'false'));
          expectIcon(uncheckedId);
        });
      });

      (['icon', 'checkedIcon'] as const).forEach((hiddenProp) => {
        it(`hides only the ${hiddenProp} state with null and keeps the indicator`, async () => {
          const { user } = renderItem({
            icon: <span data-testid="icon" />,
            checkedIcon: <span data-testid="checked-icon" />,
            [hiddenProp]: null,
          });
          const indicator = queryIndicator()!;
          expect(indicator.childNodes).to.have.length(hiddenProp === 'icon' ? 0 : 1);

          const item = screen.getByRole(role, { name: 'Target' });
          await user.click(item);
          await waitFor(() => expect(item).to.have.attribute('aria-checked', 'true'));
          expect(queryIndicator()).to.equal(indicator);
          expect(indicator.childNodes).to.have.length(hiddenProp === 'checkedIcon' ? 0 : 1);
        });
      });

      it('hides the icon with false indicator children', async () => {
        const { user } = renderItem({ indicatorProps: { children: false } });
        expect(queryIndicator()!.childNodes).to.have.length(0);

        const item = screen.getByRole(role, { name: 'Target' });
        await user.click(item);
        await waitFor(() => expect(item).to.have.attribute('aria-checked', 'true'));
        expect(queryIndicator()!.childNodes).to.have.length(0);
      });

      it('applies the icon classes and the small size to the default icon', () => {
        renderItem({ indicatorIconClassName: 'item-icon-class' });
        const icon = queryIndicator()!.firstElementChild!;
        expect(icon).to.have.class(itemClasses.indicatorIcon);
        expect(icon).to.have.class('item-icon-class');
        const svg = icon.tagName.toLowerCase() === 'svg' ? icon : icon.querySelector('svg')!;
        expect(svg).to.have.class(svgIconClasses.fontSizeSmall);
      });

      ([undefined, 'medium'] as const).forEach((fontSize) => {
        it(`merges the icon classes into a custom icon (fontSize: ${fontSize})`, () => {
          renderItem({
            checked: true,
            checkedIcon: (
              <SvgIcon data-testid="icon" className="node-icon-class" fontSize={fontSize} />
            ),
            indicatorIconClassName: 'item-icon-class',
          });
          const icon = screen.getByTestId('icon');
          [itemClasses.indicatorIcon, 'item-icon-class', 'node-icon-class'].forEach((className) =>
            expect(icon).to.have.class(className),
          );
          expect(icon).to.have.class(
            fontSize === 'medium' ? svgIconClasses.fontSizeMedium : svgIconClasses.fontSizeSmall,
          );
        });
      });

      [false, true].forEach((customIcon) => {
        it(`applies styleOverrides.indicatorIcon to the ${customIcon ? 'custom' : 'default'} icon`, () => {
          const theme = createTheme({
            components: {
              [name]: {
                styleOverrides: { indicator: { minWidth: 43 }, indicatorIcon: { marginRight: 7 } },
              },
            },
          });
          render(
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body}>
                  {createItem({ icon: customIcon ? <SvgIcon /> : undefined })}
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>,
          );
          const indicator = queryIndicator()!;
          const icon = indicator.firstElementChild!;
          expect(icon).to.have.class(itemClasses.indicatorIcon);
          expect(getComputedStyle(icon).marginRight).to.equal('7px');
          expect(getComputedStyle(indicator).marginRight).not.to.equal('7px');
          expect(getComputedStyle(indicator).minWidth).to.equal('43px');
        });
      });

      it('provides live state to the slot callback and the custom slot owner state', async () => {
        const states: IndicatorState[] = [];
        const { user } = render(
          <Menu2>
            <Menu2Trigger render={<button type="button">Options</button>} />
            <Menu2Popup transitionDuration={0}>
              <Menu2Item>Before</Menu2Item>
              {createItem({
                indicator: OwnerStateIndicator,
                indicatorProps: (state) => {
                  states.push(state);
                  return {};
                },
              })}
              <Menu2Item>After</Menu2Item>
            </Menu2Popup>
          </Menu2>,
        );

        await user.click(screen.getByRole('button', { name: 'Options' }));
        await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
        expect(states[states.length - 1]).to.include({
          checked: false,
          disabled: false,
          highlighted: false,
        });
        await user.keyboard('{ArrowDown}{ArrowDown}');
        const item = screen.getByRole(role, { name: 'Target' });
        await waitFor(() => expect(item).toHaveFocus());
        const indicator = queryIndicator()!;
        // Only the item gets a highlighted class. The indicator gets the Base UI attribute.
        expect(item).to.have.class(itemClasses.highlighted);
        expect(indicator.className).not.to.include('highlighted');
        expect(indicator).to.have.attribute('data-highlighted');
        expect(states[states.length - 1].highlighted).to.equal(true);
        expect(indicator).to.have.attribute('data-owner-checked', 'false');
        expect(indicator).not.to.have.attribute('data-checked');

        await user.keyboard('[Space]');
        await waitFor(() => expect(item).to.have.attribute('aria-checked', 'true'));
        expect(states[states.length - 1].checked).to.equal(true);
        expect(indicator).to.have.class(itemClasses.checked);
        expect(indicator).to.have.attribute('data-checked');
        expect(indicator).to.have.attribute('data-owner-checked', 'true');

        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(screen.getByRole('menuitem', { name: 'After' })).toHaveFocus());
        expect(states[states.length - 1].highlighted).to.equal(false);
        expect(item).not.to.have.class(itemClasses.highlighted);
        expect(indicator).not.to.have.attribute('data-highlighted');
      });

      (
        [
          { slotName: 'default', indicator: undefined },
          { slotName: 'host', indicator: 'span' },
          { slotName: 'custom', indicator: CustomIndicator },
        ] as const
      ).forEach(({ slotName, indicator }) => {
        [undefined, true, false].forEach((keepMounted) => {
          it(`uses keepMounted=${keepMounted} for the ${slotName} slot`, async () => {
            const { user } = renderItem({
              indicator,
              indicatorProps: { keepMounted },
            });

            expect(queryIndicator() === null).to.equal(keepMounted === false);
            await user.click(screen.getByRole(role, { name: 'Target' }));
            await waitFor(() => expect(queryIndicator()).not.to.equal(null));
            expect(queryIndicator()).to.have.attribute('data-checked');
          });
        });
      });

      it('uses item theme defaults and keeps root variants out of the indicator', () => {
        const theme = createTheme({
          components: {
            [name]: {
              defaultProps: {
                slotProps: {
                  indicator: { sx: { paddingLeft: '13px' } },
                },
              },
              styleOverrides: { indicator: { minWidth: 43 } },
              variants: [
                {
                  props: { disabled: true },
                  style: { borderTopWidth: 7, borderTopStyle: 'solid' },
                },
              ],
            },
          },
        });
        render(
          <ThemeProvider theme={theme}>
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body}>{createItem({ disabled: true })}</Menu2Popup>
            </Menu2>
          </ThemeProvider>,
        );

        const item = screen.getByRole(role, { name: 'Target' });
        const indicator = queryIndicator()!;
        expect(getComputedStyle(item).borderTopWidth).to.equal('7px');
        expect(getComputedStyle(indicator).borderTopWidth).not.to.equal('7px');
        expect(getComputedStyle(indicator).minWidth).to.equal('43px');
        expect(getComputedStyle(indicator).paddingLeft).to.equal('13px');
      });
    });
  });
});
