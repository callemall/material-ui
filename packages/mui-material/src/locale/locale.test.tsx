import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Pagination from '@mui/material/Pagination';
import Rating from '@mui/material/Rating';
import TablePagination from '@mui/material/TablePagination';
import TextField from '@mui/material/TextField';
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

  it('enUS matches the built-in defaults', () => {
    function Components() {
      return (
        <React.Fragment>
          <Alert onClose={() => {}}>message</Alert>
          <Autocomplete
            options={['a']}
            value="a"
            renderInput={(params) => <TextField {...params} label="label" />}
          />
          <Breadcrumbs maxItems={2}>
            <span>1</span>
            <span>2</span>
            <span>3</span>
          </Breadcrumbs>
          <Pagination count={10} showFirstButton showLastButton />
          <Rating value={1} />
          <Rating value={null} readOnly />
          <TablePagination
            component="div"
            count={2000}
            page={1}
            rowsPerPage={10}
            onPageChange={() => {}}
            showFirstButton
            showLastButton
          />
          <TablePagination
            component="div"
            count={-1}
            page={0}
            rowsPerPage={10}
            onPageChange={() => {}}
          />
        </React.Fragment>
      );
    }

    // useId() values differ between the two renders; everything else must match.
    const withoutIds = (html: string) => html.replace(/_r_[0-9a-z]+_/g, '_id_');

    const { container: defaults } = render(<Components />);
    const expected = withoutIds(defaults.innerHTML);
    const { container: localized } = render(
      <ThemeProvider theme={createTheme({}, locales.enUS)}>
        <Components />
      </ThemeProvider>,
    );

    expect(Object.keys(locales.enUS.components ?? {})).not.to.have.length(0);
    expect(withoutIds(localized.innerHTML)).to.equal(expected);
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
