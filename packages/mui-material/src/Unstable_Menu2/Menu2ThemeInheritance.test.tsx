import Menu2SubmenuPopup, {
  menu2SubmenuPopupClasses,
} from '@mui/material/Unstable_Menu2SubmenuPopup';
import Menu2Popup, { menu2PopupClasses } from '@mui/material/Unstable_Menu2Popup';
import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import { StyledEngineProvider } from '@mui/styled-engine';
import type { ThemeOptions } from '@mui/material/styles';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Menu2 from '@mui/material/Unstable_Menu2';
import type { Menu2ItemProps } from '@mui/material/Unstable_Menu2Item';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2LinkItem from '@mui/material/Unstable_Menu2LinkItem';
import Menu2CheckboxItem from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import Menu2RadioItem from '@mui/material/Unstable_Menu2RadioItem';
import Menu2Submenu from '@mui/material/Unstable_Menu2Submenu';
import Menu2SubmenuTrigger from '@mui/material/Unstable_Menu2SubmenuTrigger';

interface ItemTestProps extends Pick<Menu2ItemProps, 'divider' | 'disableGutters' | 'sx'> {
  children: string;
}

const itemCases = [
  {
    name: 'MuiMenu2LinkItem',
    role: 'menuitem',
    renderItem: (props: ItemTestProps) => <Menu2LinkItem {...props} href="#target" />,
  },
  {
    name: 'MuiMenu2CheckboxItem',
    role: 'menuitemcheckbox',
    renderItem: (props: ItemTestProps) => <Menu2CheckboxItem {...props} />,
  },
  {
    name: 'MuiMenu2RadioItem',
    role: 'menuitemradio',
    renderItem: (props: ItemTestProps) => (
      <Menu2RadioGroup defaultValue="target">
        <Menu2RadioItem {...props} value="target" />
      </Menu2RadioGroup>
    ),
  },
  {
    name: 'MuiMenu2SubmenuTrigger',
    role: 'menuitem',
    renderItem: (props: ItemTestProps) => (
      <Menu2Submenu>
        <Menu2SubmenuTrigger {...props} openOnHover={false} />
        <Menu2SubmenuPopup>
          <Menu2Item>Nested</Menu2Item>
        </Menu2SubmenuPopup>
      </Menu2Submenu>
    ),
  },
] as const;

// Menu2Item reads the common MuiMenu2Item key as its own.
const commonItemCases = [
  {
    name: 'MuiMenu2Item',
    role: 'menuitem',
    renderItem: (props: ItemTestProps) => <Menu2Item {...props} />,
  },
  ...itemCases,
] as const;

describe.skipIf(isJsdom())('Menu2 theme style inheritance', () => {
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

      (['common', 'specific', 'sx'] as const).forEach((source) => {
        it(`applies common popup styles before submenu styles and sx: ${source}`, async () => {
          const useSpecific = source !== 'common';
          const useSx = source === 'sx';
          const { user } = renderWithTheme(
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup
                aria-label="Actions"
                anchor={document.body}
                align="center"
                slots={{ transition: null }}
                // Any backdrop slot props render the visual backdrop.
                slotProps={{ backdrop: {} }}
              >
                <Menu2Submenu>
                  <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
                  <Menu2SubmenuPopup
                    align="end"
                    slots={{ transition: null }}
                    slotProps={{
                      portal: { sx: useSx ? { zIndex: 1501 } : undefined },
                      positioner: { sx: useSx ? { paddingLeft: '3px' } : undefined },
                      root: { sx: useSx ? { maxHeight: 303, outlineOffset: 21 } : undefined },
                      list: { sx: useSx ? { outlineWidth: '3px' } : undefined },
                    }}
                  >
                    <Menu2Item>Nested</Menu2Item>
                  </Menu2SubmenuPopup>
                </Menu2Submenu>
              </Menu2Popup>
            </Menu2>,
            {
              MuiMenu2Popup: {
                styleOverrides: {
                  portal: { zIndex: 1401 },
                  positioner: { paddingLeft: 1 },
                  root: ({ ownerState }) => ({
                    maxHeight: ownerState.align === 'end' ? 301 : 300,
                  }),
                  list: { outline: '1px solid red' },
                },
                variants: [
                  { props: { align: 'center' }, style: { outlineOffset: 10 } },
                  { props: { align: 'end' }, style: { outlineOffset: 11 } },
                ],
              },
              MuiMenu2SubmenuPopup: useSpecific
                ? {
                    styleOverrides: {
                      portal: { zIndex: 1402 },
                      positioner: { paddingLeft: 2 },
                      root: { maxHeight: 302, outlineOffset: 12 },
                      list: { outlineWidth: 2 },
                    },
                  }
                : {},
            },
          );

          await user.click(screen.getByRole('menuitem', { name: 'More' }));
          await screen.findByRole('menuitem', { name: 'Nested' });

          const paper = screen.getByRole('menu', { name: 'More' });
          const root = paper.closest(`.${menu2SubmenuPopupClasses.portal}`)!;
          const positioner = paper.closest(`.${menu2SubmenuPopupClasses.positioner}`)!;
          const list = paper.querySelector(`.${menu2SubmenuPopupClasses.list}`)!;
          const expectedIndex = { common: 1, specific: 2, sx: 3 }[source];
          expect(getComputedStyle(root).zIndex).to.equal(
            String(useSx ? 1501 : 1400 + expectedIndex),
          );
          expect(getComputedStyle(paper).outlineOffset).to.equal(
            `${useSx ? 21 : 10 + expectedIndex}px`,
          );
          expect(getComputedStyle(positioner).paddingLeft).to.equal(`${expectedIndex}px`);
          expect(getComputedStyle(paper).maxHeight).to.equal(`${300 + expectedIndex}px`);
          expect(getComputedStyle(list).outlineWidth).to.equal(`${expectedIndex}px`);
          [root, positioner, list].forEach((element) => {
            expect(getComputedStyle(element).outlineOffset).to.equal('0px');
          });

          // The parent popup keeps the common styles. Its variant applies only to the root slot.
          const parentPaper = screen.getByRole('menu', { name: 'Actions' });
          const parentPortal = parentPaper.closest(`.${menu2PopupClasses.portal}`)!;
          const parentPositioner = parentPaper.closest(`.${menu2PopupClasses.positioner}`)!;
          const parentList = parentPaper.querySelector(`.${menu2PopupClasses.list}`)!;
          const backdrop = document.querySelector(`.${menu2PopupClasses.backdrop}`)!;
          expect(getComputedStyle(parentPortal).zIndex).to.equal('1401');
          expect(getComputedStyle(parentPaper).outlineOffset).to.equal('10px');
          expect(getComputedStyle(parentPositioner).paddingLeft).to.equal('1px');
          expect(getComputedStyle(parentPaper).maxHeight).to.equal('300px');
          expect(getComputedStyle(parentList).outlineWidth).to.equal('1px');
          [parentPortal, parentPositioner, parentList, backdrop].forEach((element) => {
            expect(getComputedStyle(element).outlineOffset).to.equal('0px');
          });
        });
      });

      commonItemCases.forEach(({ name, role, renderItem }) => {
        it(`applies common item overrides and variants to ${name}`, async () => {
          renderWithTheme(
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body} slots={{ transition: null }}>
                {renderItem({ children: 'Default' })}
                {renderItem({ children: 'States', divider: true })}
                {renderItem({ children: 'No gutters', disableGutters: true })}
              </Menu2Popup>
            </Menu2>,
            {
              MuiMenu2Item: {
                styleOverrides: {
                  root: ({ ownerState }) => ({ paddingBottom: ownerState.divider ? 11 : 10 }),
                  divider: { paddingTop: 12, marginTop: 13 },
                  gutters: { paddingLeft: 14 },
                },
                variants: [{ props: { divider: true }, style: { marginBottom: 15 } }],
              },
            },
          );

          const defaultStyle = getComputedStyle(await screen.findByRole(role, { name: 'Default' }));
          const stateStyle = getComputedStyle(screen.getByRole(role, { name: 'States' }));
          const noGuttersStyle = getComputedStyle(screen.getByRole(role, { name: 'No gutters' }));
          expect(defaultStyle.paddingBottom).to.equal('10px');
          expect(defaultStyle.paddingTop).not.to.equal('12px');
          expect(defaultStyle.marginTop).to.equal('0px');
          expect(defaultStyle.paddingLeft).to.equal('14px');
          expect(defaultStyle.marginBottom).to.equal('0px');
          expect(stateStyle.paddingBottom).to.equal('11px');
          expect(stateStyle.paddingTop).to.equal('12px');
          expect(stateStyle.marginTop).to.equal('13px');
          expect(stateStyle.paddingLeft).to.equal('14px');
          expect(stateStyle.marginBottom).to.equal('15px');
          expect(noGuttersStyle.paddingLeft).to.equal('0px');
        });
      });

      itemCases.forEach(({ name, role, renderItem }) => {
        it(`applies ${name} overrides after common item styles, with sx last`, async () => {
          renderWithTheme(
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body} slots={{ transition: null }}>
                {renderItem({ children: 'Specific', divider: true })}
                {renderItem({
                  children: 'Sx',
                  divider: true,
                  sx: {
                    paddingBottom: '31px',
                    paddingTop: '32px',
                    marginTop: '33px',
                    paddingLeft: '34px',
                    marginBottom: '35px',
                  },
                })}
              </Menu2Popup>
            </Menu2>,
            {
              MuiMenu2Item: {
                styleOverrides: {
                  root: { paddingBottom: 11 },
                  divider: { paddingTop: 12, marginTop: 13 },
                  gutters: { paddingLeft: 14 },
                },
                variants: [{ props: { divider: true }, style: { marginBottom: 15 } }],
              },
              [name]: {
                styleOverrides: {
                  root: { paddingBottom: 21, marginBottom: 25 },
                  divider: { paddingTop: 22, marginTop: 23 },
                  gutters: { paddingLeft: 24 },
                },
              },
            },
          );

          await screen.findByRole(role, { name: 'Specific' });
          ['Specific', 'Sx'].forEach((label, index) => {
            const style = getComputedStyle(screen.getByRole(role, { name: label }));
            expect(style.paddingBottom).to.equal(`${21 + index * 10}px`);
            expect(style.paddingTop).to.equal(`${22 + index * 10}px`);
            expect(style.marginTop).to.equal(`${23 + index * 10}px`);
            expect(style.paddingLeft).to.equal(`${24 + index * 10}px`);
            expect(style.marginBottom).to.equal(`${25 + index * 10}px`);
          });
        });
      });

      it('applies a common open-state override after the submenu trigger open tint', async () => {
        const { user } = renderWithTheme(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body} slots={{ transition: null }}>
              <Menu2Submenu>
                <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
                <Menu2SubmenuPopup slots={{ transition: null }}>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>,
          {
            MuiMenu2Item: {
              styleOverrides: { root: { '&.Mui-open': { backgroundColor: 'rgb(1, 2, 3)' } } },
            },
          },
        );

        const trigger = screen.getByRole('menuitem', { name: 'More' });
        expect(getComputedStyle(trigger).backgroundColor).not.to.equal('rgb(1, 2, 3)');
        await user.click(trigger);
        await screen.findByRole('menuitem', { name: 'Nested' });
        expect(trigger).to.have.class('Mui-open');
        expect(getComputedStyle(trigger).backgroundColor).to.equal('rgb(1, 2, 3)');
      });

      it('retains sx on the common Menu2Item after other item types extend its styled base', async () => {
        renderWithTheme(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body} slots={{ transition: null }}>
              <Menu2Item divider sx={{ paddingTop: '21px' }}>
                Action
              </Menu2Item>
            </Menu2Popup>
          </Menu2>,
          {
            MuiMenu2Item: {
              styleOverrides: { root: { paddingTop: 11 } },
              variants: [{ props: { divider: true }, style: { paddingTop: 12 } }],
            },
          },
        );

        const item = await screen.findByRole('menuitem', { name: 'Action' });
        expect(getComputedStyle(item).paddingTop).to.equal('21px');
      });

      it('does not inherit MuiMenu2Item default props in other item components', async () => {
        renderWithTheme(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body} slots={{ transition: null }}>
              <Menu2Item>Action</Menu2Item>
              {itemCases.map(({ name, renderItem }) => (
                <React.Fragment key={name}>{renderItem({ children: name })}</React.Fragment>
              ))}
            </Menu2Popup>
          </Menu2>,
          {
            MuiMenu2Item: { defaultProps: { divider: true, disableGutters: true } },
          },
        );

        const item = await screen.findByRole('menuitem', { name: 'Action' });
        expect(item).to.have.class('MuiMenu2Item-divider');
        expect(item).not.to.have.class('MuiMenu2Item-gutters');
        itemCases.forEach(({ name, role }) => {
          const target = screen.getByRole(role, { name });
          expect(target).not.to.have.class(`${name}-divider`);
          expect(target).to.have.class(`${name}-gutters`);
        });
      });

      it('does not inherit MuiMenu2Popup default props in submenu popups', async () => {
        const { user } = renderWithTheme(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body} slots={{ transition: null }}>
              <Menu2Submenu>
                <Menu2SubmenuTrigger openOnHover={false}>More</Menu2SubmenuTrigger>
                <Menu2SubmenuPopup slots={{ transition: null }}>
                  <Menu2Item>Nested</Menu2Item>
                </Menu2SubmenuPopup>
              </Menu2Submenu>
            </Menu2Popup>
          </Menu2>,
          { MuiMenu2Popup: { defaultProps: { elevation: 2 } } },
        );

        const trigger = screen.getByRole('menuitem', { name: 'More' });
        expect(screen.getByRole('menu')).to.have.class('MuiPaper-elevation2');
        await user.click(trigger);
        await screen.findByRole('menuitem', { name: 'Nested' });
        expect(screen.getByRole('menu', { name: 'More' })).to.have.class('MuiPaper-elevation8');
      });
    });
  });
});
