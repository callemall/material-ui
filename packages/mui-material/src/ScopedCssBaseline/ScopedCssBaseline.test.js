import { describe, it, expect } from 'vitest';
import { createRenderer } from '@mui/internal-test-utils';
import ScopedCssBaseline, {
  scopedCssBaselineClasses as classes,
} from '@mui/material/ScopedCssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';

describe('<ScopedCssBaseline />', () => {
  const { render } = createRenderer();

  describeConformance(<ScopedCssBaseline />, () => ({
    classes,
    inheritComponent: 'div',
    render,
    muiName: 'MuiScopedCssBaseline',
    refInstanceof: window.HTMLDivElement,
    testComponentPropWith: 'span',
    skip: ['componentsProp', 'themeVariants'],
  }));

  it('should not throw with `colorSchemes` and without `cssVariables`', () => {
    const theme = createTheme({ colorSchemes: { light: true, dark: true } });

    expect(() =>
      render(
        <ThemeProvider theme={theme}>
          <ScopedCssBaseline />
        </ThemeProvider>,
      ),
    ).not.to.throw();
  });
});
