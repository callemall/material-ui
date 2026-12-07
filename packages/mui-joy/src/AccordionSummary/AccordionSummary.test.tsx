import * as React from 'react';
import { expect } from 'chai';
import { createRenderer } from '@mui/internal-test-utils';
import { ThemeProvider } from '@mui/joy/styles';
import Accordion from '@mui/joy/Accordion';
import AccordionSummary, { accordionSummaryClasses as classes } from '@mui/joy/AccordionSummary';
import describeConformance from '../../test/describeConformance';

describe('<AccordionSummary />', () => {
  const { render } = createRenderer();

  describeConformance(<AccordionSummary />, () => ({
    classes,
    inheritComponent: 'div',
    render,
    ThemeProvider,
    muiName: 'JoyAccordionSummary',
    refInstanceof: window.HTMLDivElement,
    testComponentPropWith: 'span',
    skip: ['classesRoot', 'componentsProp', 'themeVariants'],
    slots: {
      root: {
        expectedClassName: classes.root,
      },
    },
  }));

  it('should keep the ref attached to the root slot when the indicator is removed', () => {
    const ref = React.createRef<HTMLDivElement>();
    function Test({ indicator }: { indicator: React.ReactNode }) {
      return (
        <Accordion>
          <AccordionSummary ref={ref} indicator={indicator}>
            Summary
          </AccordionSummary>
        </Accordion>
      );
    }
    const { setProps } = render(<Test indicator={<span>indicator</span>} />);

    expect(ref.current).to.have.class(classes.root);

    setProps({ indicator: null });

    expect(ref.current).to.have.class(classes.root);
  });

  it('should not forward the ref to the button and indicator slots', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Accordion>
        <AccordionSummary ref={ref} indicator={<span>indicator</span>}>
          Summary
        </AccordionSummary>
      </Accordion>,
    );

    expect(ref.current).to.have.class(classes.root);
    expect(ref.current).not.to.have.class(classes.button);
    expect(ref.current).not.to.have.class(classes.indicator);
  });
});
