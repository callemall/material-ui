import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import TablePagination from '@mui/material/TablePagination';
import * as locales from '@mui/material/locale';

describe('locale', () => {
  const { render } = createRenderer();

  [false, true].forEach((cssVariables) => {
    it(`localizes components through createTheme (cssVariables: ${cssVariables})`, () => {
      render(
        <ThemeProvider theme={createTheme({ cssVariables }, locales.deDE)}>
          <Alert onClose={() => {}}>message</Alert>
          <TablePagination
            component="div"
            count={100}
            page={0}
            rowsPerPage={10}
            onPageChange={() => {}}
          />
        </ThemeProvider>,
      );

      expect(screen.getByRole('button', { name: 'Schließen' })).not.to.equal(null);
      expect(screen.getByText('Zeilen pro Seite:')).not.to.equal(null);
      expect(screen.getByRole('button', { name: 'Zur nächsten Seite' })).not.to.equal(null);
    });
  });

  it('formats TablePagination numbers with the locale', () => {
    render(
      <ThemeProvider theme={createTheme({}, locales.deDE)}>
        <TablePagination
          component="div"
          count={2000}
          page={0}
          rowsPerPage={10}
          onPageChange={() => {}}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('1–10 von 2.000')).not.to.equal(null);
  });

  it('overrides the TablePagination number format through the theme', () => {
    const theme = createTheme({}, locales.deDE, {
      components: {
        MuiTablePagination: {
          defaultProps: { formatNumber: (value: number) => `<${value}>` },
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <TablePagination
          component="div"
          count={2000}
          page={0}
          rowsPerPage={10}
          onPageChange={() => {}}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('<1>–<10> von <2000>')).not.to.equal(null);
  });

  it('sets formatNumber and reads it from the labelDisplayedRows arguments', () => {
    const formatNumber = (value: number) => `<${value}>`;

    Object.entries(locales).forEach(([name, locale]) => {
      const defaultProps = locale.components?.MuiTablePagination?.defaultProps;
      if (!defaultProps) {
        return;
      }

      expect(defaultProps.formatNumber, name).to.be.a('function');
      if (!defaultProps.labelDisplayedRows) {
        return;
      }

      expect(
        defaultProps.labelDisplayedRows({ from: 1, to: 10, count: 100, page: 0, formatNumber }),
        name,
      )
        .to.include('<1>')
        .and.to.include('<10>')
        .and.to.include('<100>');
      expect(
        defaultProps.labelDisplayedRows({ from: 1, to: 10, count: -1, page: 0, formatNumber }),
        name,
      ).to.include('<10>');
    });
  });

  it('formats TablePagination numbers the same way in every runtime', () => {
    // These locales use a stand-in locale, because Chromium has no number data for them.
    const expected = {
      azAZ: ['1.000', '12.345'],
      hyAM: ['1000', '12 345'],
      uzUZ: ['1 000', '12 345'],
    };

    Object.entries(expected).forEach(([name, output]) => {
      const formatNumber =
        locales[name as keyof typeof expected].components?.MuiTablePagination?.defaultProps
          ?.formatNumber;
      expect([formatNumber?.(1000), formatNumber?.(12345)], name).to.deep.equal(output);
    });
  });

  [
    { count: 100, label: '1-10 कुल 100 में' },
    { count: -1, label: '1-10 कुल 10 से अधिक में' },
  ].forEach(({ count, label }) => {
    it(`shows the hiIN TablePagination label when count is ${count}`, () => {
      render(
        <ThemeProvider theme={createTheme({}, locales.hiIN)}>
          <TablePagination
            component="div"
            count={count}
            page={0}
            rowsPerPage={10}
            onPageChange={() => {}}
          />
        </ThemeProvider>,
      );

      expect(screen.getByText(label)).not.to.equal(null);
    });
  });

  it('has no empty translations', () => {
    Object.entries(locales).forEach(([name, locale]) => {
      Object.values(locale.components ?? {}).forEach((component) => {
        Object.entries(component?.defaultProps ?? {}).forEach(([prop, value]) => {
          expect(value, `${name} ${prop}`).not.to.equal('');
        });
      });
    });
  });
});
