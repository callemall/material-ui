import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import OTPFieldSeparator, { otpFieldSeparatorClasses } from '@mui/material/OTPFieldSeparator';
import describeConformance from '../../test/describeConformance';

describe('<OTPFieldSeparator />', () => {
  const { render } = createRenderer();

  describeConformance(<OTPFieldSeparator />, () => ({
    classes: otpFieldSeparatorClasses,
    render,
    refInstanceof: window.HTMLDivElement,
    muiName: 'MuiOTPFieldSeparator',
    testVariantProps: { orientation: 'horizontal' },
    skip: ['componentProp'],
  }));

  it.each([
    { children: undefined, text: '-', orientation: undefined },
    { children: ':', text: ':', orientation: 'horizontal' as const },
  ])('renders "$text" as a decorative separator', ({ children, text, orientation }) => {
    render(
      <OTPFieldSeparator
        orientation={orientation}
        classes={{ root: 'custom-separator' }}
        className={(state) => state.orientation}
      >
        {children}
      </OTPFieldSeparator>,
    );
    const separator = screen.getByText(text);
    expect(separator).to.have.attribute('aria-hidden', 'true');
    expect(separator)
      .to.have.class(otpFieldSeparatorClasses.root)
      .and.have.class('custom-separator');
    expect(separator).to.have.class(orientation ?? 'vertical');
  });
});
