import Menu2SubmenuPopup from '@mui/material/Unstable_Menu2SubmenuPopup';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import { StyledEngineProvider } from '@mui/styled-engine';
import type { ThemeOptions } from '../styles';
import { createTheme, ThemeProvider } from '../styles';
import buttonBaseClasses from '../ButtonBase/buttonBaseClasses';
import Menu2CheckboxItem from '../Unstable_Menu2CheckboxItem';
import type { Menu2ItemProps } from '../Unstable_Menu2Item';
import Menu2Item from '../Unstable_Menu2Item';
import Menu2LinkItem from '../Unstable_Menu2LinkItem';
import Menu2RadioGroup from '../Unstable_Menu2RadioGroup';
import Menu2RadioItem from '../Unstable_Menu2RadioItem';
import Menu2Submenu from '../Unstable_Menu2Submenu';
import Menu2SubmenuTrigger, { menu2SubmenuTriggerClasses } from '../Unstable_Menu2SubmenuTrigger';
import Menu2 from './Menu2';
import {
  menu2CheckboxItemIndicatorClasses,
  menu2ItemClasses,
  menu2RadioItemIndicatorClasses,
} from './menu2Classes';

// The render callback reports the highlighted state that it receives.
const renderRoot: Menu2ItemProps['render'] = (props, state) => (
  <div {...props} data-render-highlighted={String(state.highlighted)} />
);

const highlightedCases = [
  {
    name: 'MuiMenu2Item',
    role: 'menuitem',
    item: <Menu2Item render={renderRoot}>Target</Menu2Item>,
  },
  {
    name: 'MuiMenu2LinkItem',
    role: 'menuitem',
    item: (
      <Menu2LinkItem
        href="#target"
        render={(props, state) => (
          <a {...props} data-render-highlighted={String(state.highlighted)}>
            {props.children}
          </a>
        )}
      >
        Target
      </Menu2LinkItem>
    ),
  },
  {
    name: 'MuiMenu2CheckboxItem',
    role: 'menuitemcheckbox',
    item: <Menu2CheckboxItem render={renderRoot}>Target</Menu2CheckboxItem>,
  },
  {
    name: 'MuiMenu2RadioItem',
    role: 'menuitemradio',
    item: (
      <Menu2RadioGroup defaultValue="target">
        <Menu2RadioItem value="target" render={renderRoot}>
          Target
        </Menu2RadioItem>
      </Menu2RadioGroup>
    ),
  },
  {
    name: 'MuiMenu2SubmenuTrigger',
    role: 'menuitem',
    item: (
      <Menu2Submenu>
        <Menu2SubmenuTrigger openOnHover={false} render={renderRoot}>
          Target
        </Menu2SubmenuTrigger>
        <Menu2SubmenuPopup>
          <Menu2Item>Nested</Menu2Item>
        </Menu2SubmenuPopup>
      </Menu2Submenu>
    ),
  },
  {
    name: 'MuiMenu2CheckboxItem',
    role: 'menuitemcheckbox',
    slot: 'indicator',
    stateName: 'MuiMenu2CheckboxItemIndicator',
    indicatorClass: menu2CheckboxItemIndicatorClasses.root,
    item: <Menu2CheckboxItem defaultChecked>Target</Menu2CheckboxItem>,
  },
  {
    name: 'MuiMenu2RadioItem',
    role: 'menuitemradio',
    slot: 'indicator',
    stateName: 'MuiMenu2RadioItemIndicator',
    indicatorClass: menu2RadioItemIndicatorClasses.root,
    item: (
      <Menu2RadioGroup defaultValue="target">
        <Menu2RadioItem value="target">Target</Menu2RadioItem>
      </Menu2RadioGroup>
    ),
  },
] as const;

// Indicators have no role, so find them by class inside their item.
async function findTarget(entry: (typeof highlightedCases)[number]) {
  const item = await screen.findByRole(entry.role, { name: 'Target' });
  return 'indicatorClass' in entry
    ? item.querySelector<HTMLElement>(`.${entry.indicatorClass}`)!
    : item;
}

// Each hook sets its own custom property, so a failure names the hook.
function getHighlightedComponents(
  name: string,
  slot: string,
  stateName: string,
): ThemeOptions['components'] {
  const rule = {
    [`&.${stateName}-highlighted`]: {
      '--menu2-highlighted-rule': 'active',
      backgroundColor: 'rgb(1, 2, 3)',
    },
  };
  if (slot !== 'root') {
    return { [name]: { styleOverrides: { [slot]: rule } } };
  }
  // Every item part inherits a MuiMenu2Item root callback.
  const callback = ({ ownerState }: { ownerState: { highlighted: boolean } }) => ({
    '--menu2-highlighted-callback': ownerState.highlighted ? 'active' : 'idle',
  });
  return {
    MuiMenu2Item: { styleOverrides: { root: callback } },
    [name]: {
      // For Menu2Item, this entry replaces the common entry, so it keeps the callback.
      styleOverrides: { root: name === 'MuiMenu2Item' ? [callback, rule] : rule },
      variants: [
        { props: { highlighted: true }, style: { '--menu2-highlighted-variant': 'active' } },
      ],
    },
  };
}

describe.skipIf(isJsdom())('Menu2 state style overrides', () => {
  const { render } = createRenderer();

  [false, true].forEach((modularCssLayers) => {
    describe(`modularCssLayers: ${modularCssLayers}`, () => {
      function renderWithTheme(children: React.ReactNode, components: ThemeOptions['components']) {
        return render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={createTheme({ modularCssLayers, components })}>
              {children}
            </ThemeProvider>
          </StyledEngineProvider>,
        );
      }

      highlightedCases.forEach((entry) => {
        const { name, item } = entry;
        const slot = 'slot' in entry ? entry.slot : 'root';
        const stateName = 'stateName' in entry ? entry.stateName : name;
        it(`applies ${name}.${slot} highlight styles only while the item is highlighted`, async () => {
          const { user, unmount } = renderWithTheme(
            <Menu2>
              <Menu2Trigger render={<button type="button">Options</button>} />
              <Menu2Popup transitionDuration={0}>
                <Menu2Item>Before</Menu2Item>
                {item}
                <Menu2Item>After</Menu2Item>
              </Menu2Popup>
            </Menu2>,
            getHighlightedComponents(name, slot, stateName),
          );

          try {
            await user.click(screen.getByRole('button', { name: 'Options' }));
            const target = await findTarget(entry);
            await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
            const read = (hook: string) =>
              getComputedStyle(target).getPropertyValue(`--menu2-highlighted-${hook}`).trim();
            // An indicator takes only the slot rule.
            const expectHooks = (highlighted: boolean) => {
              const active = highlighted ? 'active' : '';
              expect({
                rule: read('rule'),
                variant: read('variant'),
                callback: read('callback'),
                render: target.getAttribute('data-render-highlighted'),
              }).to.deep.equal(
                slot === 'root'
                  ? {
                      rule: active,
                      variant: active,
                      callback: highlighted ? 'active' : 'idle',
                      render: String(highlighted),
                    }
                  : { rule: active, variant: '', callback: '', render: null },
              );
            };
            expectHooks(false);
            const idleColor = getComputedStyle(target).backgroundColor;

            await user.keyboard('{ArrowDown}');
            await waitFor(() =>
              expect(screen.getByRole('menuitem', { name: 'Before' })).toHaveFocus(),
            );
            expectHooks(false);

            await user.keyboard('{ArrowDown}');
            await waitFor(() => expect(target).to.have.attribute('data-highlighted'));
            expectHooks(true);
            expect(getComputedStyle(target).backgroundColor).to.equal('rgb(1, 2, 3)');

            await user.keyboard('{ArrowDown}');
            await waitFor(() =>
              expect(screen.getByRole('menuitem', { name: 'After' })).toHaveFocus(),
            );
            expect(target).not.to.have.attribute('data-highlighted');
            expectHooks(false);
            expect(getComputedStyle(target).backgroundColor).to.equal(idleColor);
          } finally {
            unmount();
          }
        });
      });

      ['item', 'indicator'].forEach((kind) => {
        it(`lets a matching highlighted sx selector override the ${kind} theme`, async () => {
          const name = kind === 'item' ? 'MuiMenu2Item' : 'MuiMenu2CheckboxItem';
          const slot = kind === 'item' ? 'root' : 'indicator';
          const highlightedClass =
            kind === 'item'
              ? menu2ItemClasses.highlighted
              : menu2CheckboxItemIndicatorClasses.highlighted;
          const sx = { [`&.${highlightedClass}`]: { backgroundColor: 'rgb(4, 5, 6)' } };
          const highlightedStyles = {
            [`&.${highlightedClass}`]: {
              backgroundColor: 'rgb(1, 2, 3)',
              '--menu2-highlighted-test': 'active',
            },
          };
          const { user, unmount } = renderWithTheme(
            <Menu2>
              <Menu2Trigger render={<button type="button">Options</button>} />
              <Menu2Popup transitionDuration={0}>
                {kind === 'item' ? (
                  <Menu2Item sx={sx}>Target</Menu2Item>
                ) : (
                  <Menu2CheckboxItem defaultChecked slotProps={{ indicator: { sx } }}>
                    Target
                  </Menu2CheckboxItem>
                )}
              </Menu2Popup>
            </Menu2>,
            {
              [name]: {
                styleOverrides: { [slot]: highlightedStyles },
              },
            },
          );

          try {
            await user.click(screen.getByRole('button', { name: 'Options' }));
            const item = await screen.findByRole(
              kind === 'item' ? 'menuitem' : 'menuitemcheckbox',
              { name: 'Target' },
            );
            const target =
              kind === 'item'
                ? item
                : item.querySelector<HTMLElement>(`.${menu2CheckboxItemIndicatorClasses.root}`)!;
            await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
            expect(getComputedStyle(target).backgroundColor).not.to.equal('rgb(4, 5, 6)');
            expect(getComputedStyle(target).getPropertyValue('--menu2-highlighted-test')).to.equal(
              '',
            );
            await user.keyboard('{ArrowDown}');
            await waitFor(() => expect(target).to.have.attribute('data-highlighted'));
            expect(getComputedStyle(target).backgroundColor).to.equal('rgb(4, 5, 6)');
            expect(
              getComputedStyle(target).getPropertyValue('--menu2-highlighted-test').trim(),
            ).to.equal('active');
          } finally {
            unmount();
          }
        });
      });

      it('applies theme overrides to a closing trigger without focus', async () => {
        const completed = vi.fn();
        const ownerStates: object[] = [];
        function Demo() {
          const [open, setOpen] = React.useState(false);
          return (
            <Menu2>
              <Menu2Trigger render={<button type="button">Options</button>} />
              <Menu2Popup transitionDuration={0}>
                <Menu2Submenu open={open} onOpenChange={setOpen} onOpenChangeComplete={completed}>
                  <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
                  <Menu2SubmenuPopup
                    finalFocus={false}
                    transitionDuration={{ enter: 0, exit: 300 }}
                  >
                    <Menu2Item
                      onKeyDown={(event) => {
                        if (event.key === 'F2') {
                          setOpen(false);
                        }
                      }}
                    >
                      Nested
                    </Menu2Item>
                  </Menu2SubmenuPopup>
                </Menu2Submenu>
              </Menu2Popup>
            </Menu2>
          );
        }
        const { user, unmount } = renderWithTheme(<Demo />, {
          MuiMenu2SubmenuTrigger: {
            styleOverrides: {
              root: ({ ownerState }) => {
                ownerStates.push(ownerState);
                return {
                  '--menu2-open-test': 'open' in ownerState && ownerState.open ? 'open' : 'closed',
                  '&&': { backgroundColor: 'rgb(1, 2, 3)' },
                };
              },
            },
          },
        });

        try {
          await user.click(screen.getByRole('button', { name: 'Options' }));
          const trigger = await screen.findByRole('menuitem', { name: 'More' });
          await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
          const marker = () =>
            getComputedStyle(trigger).getPropertyValue('--menu2-open-test').trim();
          expect(marker()).to.equal('closed');

          await user.keyboard('{ArrowDown}{ArrowRight}');
          await waitFor(() =>
            expect(screen.getByRole('menuitem', { name: 'Nested' })).toHaveFocus(),
          );
          await waitFor(() => expect(completed).toHaveBeenCalledExactlyOnceWith(true));
          expect(marker()).to.equal('open');
          expect(getComputedStyle(trigger).backgroundColor).to.equal('rgb(1, 2, 3)');
          const popup = screen.getByRole('menu', { name: 'More' });

          completed.mockClear();
          await user.keyboard('{F2}');
          expect(popup).to.have.attribute('data-ending-style');
          expect(trigger).not.to.have.class(menu2SubmenuTriggerClasses.open);
          expect(trigger).not.to.have.class(buttonBaseClasses.focusVisible);
          expect(marker()).to.equal('closed');
          expect(getComputedStyle(trigger).backgroundColor).to.equal('rgb(1, 2, 3)');

          await waitFor(() => expect(completed).toHaveBeenCalledExactlyOnceWith(false));
          expect(popup.isConnected).to.equal(false);
          expect(marker()).to.equal('closed');
          expect(getComputedStyle(trigger).backgroundColor).to.equal('rgb(1, 2, 3)');
          expect(ownerStates).not.to.have.length(0);
          ownerStates.forEach((state) => {
            expect(state).not.to.have.property('closing');
            expect(state).not.to.have.property('retainClosingTint');
          });
        } finally {
          unmount();
        }
      });
    });
  });
});
