import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import ScopedCssBaseline, {
  scopedCssBaselineClasses as classes,
} from '@mui/material/ScopedCssBaseline';
import TextField from '@mui/material/TextField';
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

  it('does not override the box-sizing of components inside it', () => {
    render(
      <div>
        <TextField />
        <ScopedCssBaseline>
          <TextField slotProps={{ htmlInput: { 'data-testid': 'input' } }} />
          <div data-testid="plain" />
        </ScopedCssBaseline>
      </div>,
    );

    expect(screen.getByTestId('input')).toHaveComputedStyle({ boxSizing: 'content-box' });
    expect(screen.getByTestId('plain')).toHaveComputedStyle({ boxSizing: 'border-box' });
  });
});
