import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import { StyledEngineProvider } from '@mui/styled-engine';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Item, { menu2ItemClasses } from '@mui/material/Unstable_Menu2Item';
import Menu2CheckboxItem, {
  menu2CheckboxItemClasses,
} from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import Menu2RadioItem, { menu2RadioItemClasses } from '@mui/material/Unstable_Menu2RadioItem';

function getIndicator(role: 'menuitemcheckbox' | 'menuitemradio', checked: boolean) {
  const className =
    role === 'menuitemcheckbox'
      ? menu2CheckboxItemClasses.indicator
      : menu2RadioItemClasses.indicator;
  return screen.getByRole(role, { checked }).querySelector<HTMLElement>(`.${className}`)!;
}

describe.skipIf(isJsdom())('Menu2 shared styled bases', () => {
  const { render } = createRenderer();

  [false, true].forEach((modularCssLayers) => {
    describe(`modularCssLayers: ${modularCssLayers}`, () => {
      it('uses selection-control colors instead of decorative icon colors', () => {
        const theme = createTheme({
          modularCssLayers,
          palette: {
            text: { secondary: 'rgb(12, 34, 56)' },
            action: { active: 'rgb(98, 76, 54)' },
            primary: { main: 'rgb(65, 43, 21)' },
          },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body} slots={{ transition: null }}>
                  <Menu2Item startAdornment={<svg width={20} height={20} aria-hidden="true" />}>
                    Action
                  </Menu2Item>
                  {[true, false].map((checked) => (
                    <Menu2CheckboxItem key={String(checked)} defaultChecked={checked}>
                      Checkbox
                    </Menu2CheckboxItem>
                  ))}
                  <Menu2RadioGroup defaultValue="true">
                    {[true, false].map((checked) => (
                      <Menu2RadioItem key={String(checked)} value={String(checked)}>
                        Radio
                      </Menu2RadioItem>
                    ))}
                  </Menu2RadioGroup>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        const startAdornment = screen
          .getByRole('menuitem', { name: 'Action' })
          .querySelector(`.${menu2ItemClasses.startAdornment}`)!;
        expect(getComputedStyle(startAdornment).color).to.equal(theme.palette.action.active);
        (['menuitemcheckbox', 'menuitemradio'] as const).forEach((role) => {
          expect(getComputedStyle(getIndicator(role, true)).color).to.equal(
            theme.palette.primary.main,
          );
          expect(getComputedStyle(getIndicator(role, false)).color).to.equal(
            theme.palette.text.secondary,
          );
        });
      });

      it('does not apply ListItemIcon theme colors', () => {
        const theme = createTheme({
          modularCssLayers,
          components: {
            MuiListItemIcon: { styleOverrides: { root: { color: 'rgb(123, 45, 67)' } } },
          },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body} slots={{ transition: null }}>
                  <Menu2Item startAdornment={<svg width={20} height={20} aria-hidden="true" />}>
                    Action
                  </Menu2Item>
                  {[true, false].map((checked) => (
                    <Menu2CheckboxItem key={String(checked)} defaultChecked={checked}>
                      Checkbox
                    </Menu2CheckboxItem>
                  ))}
                  <Menu2RadioGroup defaultValue="true">
                    {[true, false].map((checked) => (
                      <Menu2RadioItem key={String(checked)} value={String(checked)}>
                        Radio
                      </Menu2RadioItem>
                    ))}
                  </Menu2RadioGroup>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        const startAdornment = screen
          .getByRole('menuitem', { name: 'Action' })
          .querySelector(`.${menu2ItemClasses.startAdornment}`)!;
        expect(getComputedStyle(startAdornment).color).to.equal('rgba(0, 0, 0, 0.54)');
        (['menuitemcheckbox', 'menuitemradio'] as const).forEach((role) => {
          expect(getComputedStyle(getIndicator(role, true)).color).to.equal('rgb(25, 118, 210)');
          expect(getComputedStyle(getIndicator(role, false)).color).to.equal('rgba(0, 0, 0, 0.6)');
        });
      });

      (['default', 'theme', 'sx'] as const).forEach((source) => {
        it(`applies indicator styles from ${source}`, () => {
          const theme = createTheme({
            modularCssLayers,
            components:
              source === 'default'
                ? {}
                : {
                    MuiMenu2CheckboxItem: {
                      styleOverrides: {
                        indicator: {
                          minWidth: 40,
                          '&[data-checked]': { color: 'rgb(1, 2, 3)' },
                          variants: [{ props: { checked: true }, style: { minWidth: 41 } }],
                        },
                      },
                    },
                    MuiMenu2RadioItem: {
                      styleOverrides: {
                        indicator: {
                          minWidth: 44,
                          '&[data-checked]': { color: 'rgb(4, 5, 6)' },
                          variants: [{ props: { checked: true }, style: { minWidth: 45 } }],
                        },
                      },
                    },
                  },
          });
          const indicatorSx =
            source === 'sx'
              ? { minWidth: 51, '&[data-checked]': { color: 'rgb(7, 8, 9)' } }
              : undefined;
          render(
            <StyledEngineProvider enableCssLayer={modularCssLayers}>
              <ThemeProvider theme={theme}>
                <Menu2 defaultOpen modal={false}>
                  <Menu2Popup anchor={document.body} slots={{ transition: null }}>
                    <Menu2CheckboxItem
                      defaultChecked
                      slotProps={{ indicator: { sx: indicatorSx } }}
                    >
                      Checkbox
                    </Menu2CheckboxItem>
                    <Menu2RadioGroup defaultValue="one">
                      <Menu2RadioItem value="one" slotProps={{ indicator: { sx: indicatorSx } }}>
                        Radio
                      </Menu2RadioItem>
                    </Menu2RadioGroup>
                  </Menu2Popup>
                </Menu2>
              </ThemeProvider>
            </StyledEngineProvider>,
          );

          (['menuitemcheckbox', 'menuitemradio'] as const).forEach((role, index) => {
            const indicator = getIndicator(role, true);
            const styles = getComputedStyle(indicator);
            expect(indicator).to.have.attribute('data-checked');
            expect(styles.minWidth).to.equal(
              source === 'default' ? '36px' : `${source === 'sx' ? 51 : 41 + index * 4}px`,
            );
            const expectedColors = {
              default: 'rgb(25, 118, 210)',
              theme: ['rgb(1, 2, 3)', 'rgb(4, 5, 6)'][index],
              sx: 'rgb(7, 8, 9)',
            };
            expect(styles.color).to.equal(expectedColors[source]);
            // A flex item has a block outer display type.
            expect(styles.display).to.equal('flex');
            expect(styles.flexShrink).to.equal('0');
          });
        });
      });
    });
  });
});
