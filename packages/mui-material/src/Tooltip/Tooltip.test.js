import { expect, describe, beforeEach, it, afterEach } from 'vitest';
import * as React from 'react';
import { spy } from 'sinon';
import {
  act,
  createRenderer,
  fireEvent,
  screen,
  simulatePointerDevice,
  programmaticFocusTriggersFocusVisible,
  reactMajor,
  flushEffects,
  isJsdom,
  waitFor,
} from '@mui/internal-test-utils';
import { camelCase } from 'es-toolkit/string';
import Dialog from '@mui/material/Dialog';
import Tooltip, { tooltipClasses as classes } from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import {
  ThemeProvider,
  createTheme,
  unstable_enhanceDensity as enhanceDensity,
} from '@mui/material/styles';
import { testReset } from './Tooltip';
import describeConformance from '../../test/describeConformance';
import { blend, contrastRatio, WCAG_MINIMUM_RATIO } from '../../test/contrast';

async function focusVisible(element) {
  await act(async () => {
    element.blur();
  });
  fireEvent.keyDown(document.body, { key: 'Tab' });
  await act(async () => {
    element.focus();
  });
}

function focusVisibleSync(element) {
  act(() => {
    element.blur();
  });
  fireEvent.keyDown(document.body, { key: 'Tab' });
  act(() => {
    element.focus();
  });
}

// The real browser pointer rests at the viewport origin, where the test container starts.
// Offset the trigger so the pointer is not inside it. https://github.com/mui/material-ui/pull/47669
function AwayFromRealPointer({ children }) {
  return <div style={{ margin: 50 }}>{children}</div>;
}

const fixedRightPlacementPopperProps = {
  popperOptions: {
    modifiers: [
      { name: 'flip', enabled: false },
      { name: 'preventOverflow', enabled: false },
    ],
  },
};

function getTooltipParts() {
  const popper = screen.getByRole('tooltip');
  const tooltip = popper.querySelector(`.${classes.tooltip}`);
  const arrow = popper.querySelector(`.${classes.arrow}`);

  expect(tooltip).not.to.equal(null);
  expect(arrow).not.to.equal(null);

  return { popper, tooltip, arrow };
}

function hasInjectedStyle(declaration) {
  const normalizedStyles = (document.head.textContent ?? '').replace(/\s+/g, '');

  return normalizedStyles.includes(declaration.replace(/\s+/g, ''));
}

function expectArrowOnInlineEnd(tooltip, arrow) {
  const tooltipRect = tooltip.getBoundingClientRect();
  const arrowRect = arrow.getBoundingClientRect();
  const tooltipCenterX = (tooltipRect.left + tooltipRect.right) / 2;
  const arrowCenterX = (arrowRect.left + arrowRect.right) / 2;

  expect(arrowCenterX).to.be.greaterThan(tooltipCenterX);
}

function expectRtlRightPlacementStyles() {
  const { popper, tooltip, arrow } = getTooltipParts();

  expect(popper).to.have.attribute('data-popper-placement', 'right');
  expect(tooltip).toHaveComputedStyle({ direction: 'rtl' });
  expect(getComputedStyle(tooltip).marginInlineStart).to.equal('14px');
  expect(hasInjectedStyle('inset-inline-start: 0')).to.equal(true);
  expectArrowOnInlineEnd(tooltip, arrow);
}

describe('<Tooltip />', () => {
  const { clock, render } = createRenderer({ clock: 'fake' });

  beforeEach(() => {
    testReset();
  });

  function TestPopper(props) {
    const { children, className, 'data-testid': testId } = props;
    return (
      <div className={className} data-testid={testId ?? 'custom'}>
        {typeof children === 'function' ? children({}) : children}
      </div>
    );
  }

  const TestTooltipSlot = React.forwardRef(function TestTooltipSlot({ ownerState, ...props }, ref) {
    return <div data-testid="custom" ref={ref} {...props} />;
  });

  describeConformance(
    <Tooltip title="Hello World" arrow open>
      <button type="submit">Hello World</button>
    </Tooltip>,
    () => ({
      classes,
      inheritComponent: 'button',
      render,
      muiName: 'MuiTooltip',
      refInstanceof: window.HTMLButtonElement,
      testRootOverrides: { slotName: 'popper', slotClassName: classes.popper },
      testDeepOverrides: { slotName: 'tooltip', slotClassName: classes.tooltip },
      slots: {
        popper: {
          expectedClassName: classes.popper,
          testWithComponent: TestPopper,
          testWithElement: null,
        },
        transition: { testWithElement: null },
        tooltip: {
          expectedClassName: classes.tooltip,
          testWithComponent: TestTooltipSlot,
          testWithElement: TestTooltipSlot,
        },
        arrow: { expectedClassName: classes.arrow },
      },
      skip: ['componentProp', 'themeVariants'],
    }),
  );

  it('should render a popper', () => {
    render(
      <Tooltip title="Hello World" open>
        <button type="submit">Hello World</button>
      </Tooltip>,
    );

    expect(screen.getByRole('tooltip')).to.have.class(classes.popper);
  });

  describe('prop: disableHoverListener', () => {
    it('should hide the native title', () => {
      render(
        <Tooltip title="Hello World" disableHoverListener>
          <button type="submit">Hello World</button>
        </Tooltip>,
      );
      expect(screen.getByRole('button')).not.to.have.attribute('title', 'Hello World');
    });
  });

  describe('prop: title', () => {
    it('should display if the title is present', () => {
      render(
        <Tooltip title="Hello World" open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.getByRole('tooltip')).toBeVisible();
    });

    it('should display if the title is 0', () => {
      render(
        <Tooltip title={0} open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.getByRole('tooltip')).toBeVisible();
    });

    it('should not display if the title is an empty string', () => {
      render(
        <Tooltip title="" open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should not display if the title is a false', () => {
      render(
        <Tooltip title={false} open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should not display if the title is a null', () => {
      render(
        <Tooltip title={null} open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should not display if the title is an undefined', () => {
      render(
        <Tooltip title={undefined} open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should label the child when closed', () => {
      render(
        <Tooltip title="the title">
          <button data-testid="target">The content</button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the title');
      expect(target).not.to.have.attribute('title');
    });

    it('cannot label the child when closed with an exotic title', () => {
      render(
        <Tooltip title={<div>the title</div>}>
          <button data-testid="target">the content</button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the content');
      expect(target).not.to.have.attribute('title');
    });

    it('should label the child when open', () => {
      render(
        <Tooltip open title="the title">
          <button data-testid="target">The content</button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the title');
      expect(target).not.to.have.attribute('title');
    });

    it('should label the child when open with an exotic title', () => {
      render(
        <Tooltip open title={<div>the title</div>}>
          <button data-testid="target">The content</button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the title');
      expect(target).not.to.have.attribute('title');
    });

    it('can describe the child when closed', () => {
      render(
        <Tooltip describeChild title="the title">
          <button aria-label="the label" data-testid="target">
            The content
          </button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the label');
      expect(target).toHaveAccessibleDescription('the title');
      expect(target).to.have.attribute('title', 'the title');
    });

    it('cannot describe the child when closed with an exotic title', () => {
      render(
        <Tooltip describeChild title={<div>the title</div>}>
          <button aria-label="the label" data-testid="target">
            The content
          </button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the label');
      expect(target).toHaveAccessibleDescription('');
      expect(target).not.to.have.attribute('title');
    });

    it('can describe the child when open', () => {
      render(
        <Tooltip describeChild open title="the title">
          <button aria-label="the label" data-testid="target">
            The content
          </button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the label');
      expect(target).toHaveAccessibleDescription('the title');
      expect(target).not.to.have.attribute('title');
    });

    it('can describe the child when open with an exotic title', () => {
      render(
        <Tooltip describeChild open title={<div>the title</div>}>
          <button aria-label="the label" data-testid="target">
            The content
          </button>
        </Tooltip>,
      );

      const target = screen.getByTestId('target');
      expect(target).toHaveAccessibleName('the label');
      expect(target).toHaveAccessibleDescription('the title');
      expect(target).not.to.have.attribute('title');
    });
  });

  describe('prop: placement', () => {
    it('should have top placement', () => {
      const renderSpy = spy();
      function PopperSpy({ placement }) {
        renderSpy(placement);
        return null;
      }

      render(
        <Tooltip
          title="Hello World"
          placement="top"
          slots={{
            popper: PopperSpy,
          }}
        >
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(renderSpy.args[0][0]).to.equal('top');
    });
  });

  describe.skipIf(isJsdom())('prop: slots.arrow', () => {
    const CustomArrow = React.forwardRef(function CustomArrow({ ownerState, ...other }, ref) {
      return <span ref={ref} {...other} />;
    });

    async function renderWithCustomArrow(placement) {
      render(
        <AwayFromRealPointer>
          <Tooltip
            arrow
            open
            placement={placement}
            title="Hello World"
            slots={{ arrow: CustomArrow }}
            slotProps={{ popper: fixedRightPlacementPopperProps }}
          >
            <button type="submit">Anchor</button>
          </Tooltip>
        </AwayFromRealPointer>,
      );
      await flushEffects();
      const { arrow } = getTooltipParts();
      const arrowStyle = getComputedStyle(arrow);
      return { arrowStyle, em: parseFloat(arrowStyle.fontSize) };
    }

    it('keeps the default arrow offset on top placement', async () => {
      const { arrowStyle, em } = await renderWithCustomArrow('top');
      expect(parseFloat(arrowStyle.marginBottom)).to.be.closeTo(-0.71 * em, 0.05);
    });

    it('keeps the default arrow box on left placement', async () => {
      const { arrowStyle, em } = await renderWithCustomArrow('left');
      expect(parseFloat(arrowStyle.height)).to.be.closeTo(em, 0.05);
      expect(parseFloat(arrowStyle.width)).to.be.closeTo(0.71 * em, 0.05);
      expect(parseFloat(arrowStyle.marginRight)).to.be.closeTo(-0.71 * em, 0.05);
    });
  });

  it('should respond to external events', () => {
    const transitionTimeout = 10;
    const enterDelay = 100;
    render(
      <Tooltip
        enterDelay={enterDelay}
        title="Hello World"
        slotProps={{
          transition: { timeout: transitionTimeout },
        }}
      >
        <button id="testChild" type="submit">
          Hello World
        </button>
      </Tooltip>,
    );
    expect(screen.queryByRole('tooltip')).to.equal(null);

    fireEvent.mouseOver(screen.getByRole('button'));
    clock.tick(enterDelay);

    expect(screen.getByRole('tooltip')).toBeVisible();

    fireEvent.mouseLeave(screen.getByRole('button'));
    // Tooltip schedules timeout even with no delay
    clock.tick(0);
    clock.tick(transitionTimeout);

    expect(screen.queryByRole('tooltip')).to.equal(null);
  });

  describe('hover enter delay', () => {
    it('opens at the original deadline when moving between trigger descendants', () => {
      render(
        <Tooltip describeChild title="Hello World" enterDelay={300}>
          <button type="button">
            <span>First</span>
            <span>Second</span>
          </button>
        </Tooltip>,
      );
      const button = screen.getByRole('button');
      const first = screen.getByText('First');
      const second = screen.getByText('Second');

      expect(button).to.have.attribute('title', 'Hello World');
      fireEvent.mouseOver(first);
      expect(button).not.to.have.attribute('title');
      clock.tick(150);
      fireEvent.mouseOut(first, { relatedTarget: second });
      fireEvent.mouseOver(second, { relatedTarget: first });
      clock.tick(149);

      expect(screen.queryByRole('tooltip')).to.equal(null);
      clock.tick(1);
      expect(screen.getByRole('tooltip')).toBeVisible();
    });

    it('starts a fresh delay after leaving and re-entering the trigger', () => {
      render(
        <Tooltip title="Hello World" enterDelay={300}>
          <button type="button">
            <span>First</span>
            <span>Second</span>
          </button>
        </Tooltip>,
      );
      const first = screen.getByText('First');
      const second = screen.getByText('Second');

      fireEvent.mouseOver(first);
      clock.tick(150);
      fireEvent.mouseOut(first, { relatedTarget: document.body });
      clock.tick(100);
      fireEvent.mouseOver(second, { relatedTarget: document.body });
      clock.tick(299);

      expect(screen.queryByRole('tooltip')).to.equal(null);
      clock.tick(1);
      expect(screen.getByRole('tooltip')).toBeVisible();
    });
  });

  it('opens when a disabled native button receives mouse events', async () => {
    clock.restore();

    const { user } = render(
      <Tooltip title="Hello World" enterDelay={0} slotProps={{ transition: { timeout: 0 } }}>
        <button disabled type="button">
          Hello World
        </button>
      </Tooltip>,
    );

    await user.hover(screen.getByRole('button'));

    expect(screen.getByRole('tooltip')).toBeVisible();
  });

  it('keeps a disabled-trigger tooltip open when the tooltip is hovered', async () => {
    clock.restore();

    const { user } = render(
      <Tooltip
        title="Hello World"
        enterDelay={0}
        leaveDelay={500}
        slotProps={{ transition: { timeout: 0 } }}
      >
        <button disabled type="button">
          Hello World
        </button>
      </Tooltip>,
    );

    const button = screen.getByRole('button');

    await user.hover(button);
    expect(screen.getByRole('tooltip')).toBeVisible();

    await user.unhover(button);
    await act(async () => {
      await new Promise((resolve) => {
        // Wait a bit but not long enough for the tooltip to disappear
        setTimeout(resolve, 250);
      });
    });
    await user.hover(screen.getByRole('tooltip'));
    await act(async () => {
      await new Promise((resolve) => {
        // Wait out the close timeout until the tooltip should have disappeared
        setTimeout(resolve, 300);
      });
    });

    expect(screen.getByRole('tooltip')).toBeVisible();
  });

  it('opens on the next task when reduced motion is always', () => {
    const handleEntered = spy();
    const theme = createTheme({
      motion: {
        reducedMotion: 'always',
      },
    });

    render(
      <ThemeProvider theme={theme}>
        <Tooltip
          enterDelay={0}
          title="Hello World"
          slotProps={{ transition: { onEntered: handleEntered, timeout: 250 } }}
        >
          <button type="button">Anchor</button>
        </Tooltip>
      </ThemeProvider>,
    );

    fireEvent.mouseOver(screen.getByRole('button'));

    expect(handleEntered.callCount).to.equal(0);
    clock.tick(0);
    expect(handleEntered.callCount).to.equal(1);
    expect(screen.getByRole('tooltip')).to.have.text('Hello World');
  });

  it('should be controllable', () => {
    const eventLog = [];

    const { setProps } = render(
      <Tooltip
        enterDelay={100}
        title="Hello World"
        onOpen={() => eventLog.push('open')}
        onClose={() => eventLog.push('close')}
        open={false}
      >
        <button
          id="testChild"
          onMouseLeave={() => eventLog.push('mouseleave')}
          onMouseOver={() => eventLog.push('mouseover')}
          type="submit"
        >
          Hello World
        </button>
      </Tooltip>,
    );

    expect(eventLog).to.deep.equal([]);

    fireEvent.mouseOver(screen.getByRole('button'));
    clock.tick(100);

    expect(eventLog).to.deep.equal(['mouseover', 'open']);
    setProps({ open: true });

    fireEvent.mouseLeave(screen.getByRole('button'));
    clock.tick(0);

    expect(eventLog).to.deep.equal(['mouseover', 'open', 'mouseleave', 'close']);
  });

  it('should not call onOpen again if already open', () => {
    const eventLog = [];
    render(
      <Tooltip enterDelay={100} title="Hello World" onOpen={() => eventLog.push('open')} open>
        <button data-testid="trigger" onMouseOver={() => eventLog.push('mouseover')} />
      </Tooltip>,
    );

    expect(eventLog).to.deep.equal([]);

    fireEvent.mouseOver(screen.getByTestId('trigger'));
    clock.tick(100);

    expect(eventLog).to.deep.equal(['mouseover']);
  });

  it('should not call onClose if already closed', () => {
    const eventLog = [];
    render(
      <Tooltip title="Hello World" onClose={() => eventLog.push('close')} open={false}>
        <button data-testid="trigger" onMouseLeave={() => eventLog.push('mouseleave')} />
      </Tooltip>,
    );

    fireEvent.mouseLeave(screen.getByTestId('trigger'));
    clock.tick(0);

    expect(eventLog).to.deep.equal(['mouseleave']);
  });

  it('is dismissible by pressing Escape', () => {
    const handleClose = spy();
    const transitionTimeout = 0;
    render(
      <Tooltip
        enterDelay={0}
        onClose={handleClose}
        open
        title="Movie quote"
        slotProps={{
          transition: { timeout: transitionTimeout },
        }}
      >
        <button />
      </Tooltip>,
    );

    fireEvent.keyDown(
      // We don't care about the target. Any Escape should dismiss the tooltip
      // eslint-disable-next-line mui/disallow-active-element-as-key-event-target
      document.activeElement,
      { key: 'Escape' },
    );
    clock.tick(transitionTimeout);

    expect(handleClose.callCount).to.equal(1);
  });

  describe('touch screen', () => {
    it.skipIf(isJsdom())('keeps the touch offset under enhanceDensity', () => {
      const theme = enhanceDensity(createTheme());
      render(
        <ThemeProvider theme={theme}>
          <Tooltip enterTouchDelay={700} enterDelay={100} placement="bottom" title="Hello World">
            <button type="submit">Hello World</button>
          </Tooltip>
        </ThemeProvider>,
      );
      fireEvent.touchStart(screen.getByRole('button'));
      clock.tick(700 + 100);

      const popper = screen.getByRole('tooltip');
      const tooltip = popper.querySelector(`.${classes.tooltip}`);
      expect(tooltip).to.have.class(classes.touch);
      expect(popper).to.have.attribute('data-popper-placement', 'bottom');
      expect(getComputedStyle(tooltip).marginTop).to.equal('24px');
      expect(getComputedStyle(tooltip).fontSize).to.equal('14px');
      expect(getComputedStyle(tooltip).padding).to.equal('8px 16px');
    });

    it('should not respond to quick events', () => {
      render(
        <Tooltip title="Hello World">
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      fireEvent.touchStart(screen.getByRole('button'));
      fireEvent.touchEnd(screen.getByRole('button'));
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should open on long press', async () => {
      const enterTouchDelay = 700;
      const enterDelay = 100;
      const leaveTouchDelay = 1500;
      const transitionTimeout = 10;
      render(
        <Tooltip
          enterTouchDelay={enterTouchDelay}
          enterDelay={enterDelay}
          leaveTouchDelay={leaveTouchDelay}
          title="Hello World"
          slotProps={{
            transition: { timeout: transitionTimeout },
          }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );
      fireEvent.touchStart(screen.getByRole('button'));
      clock.tick(enterTouchDelay + enterDelay);

      expect(screen.getByRole('tooltip')).toBeVisible();

      fireEvent.touchEnd(screen.getByRole('button'));
      await act(async () => {
        screen.getByRole('button').blur();
      });
      clock.tick(leaveTouchDelay);
      clock.tick(transitionTimeout);

      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should not open if disableTouchListener', () => {
      render(
        <Tooltip title="Hello World" disableTouchListener>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );

      fireEvent.touchStart(screen.getByRole('button'));
      fireEvent.mouseOver(screen.getByRole('button'));
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });
  });

  describe('mount', () => {
    it('should mount without any issue', () => {
      render(
        <Tooltip title="Hello World" open>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
    });

    // JSDOM doesn't support :focus-visible
    it.skipIf(isJsdom())('should handle autoFocus + onFocus forwarding', async function test() {
      const handleFocus = spy();
      function AutoFocus(props) {
        return (
          <div>
            {props.open ? (
              <Tooltip enterDelay={100} title="Title">
                <input autoFocus onFocus={handleFocus} />
              </Tooltip>
            ) : null}
          </div>
        );
      }

      const { setProps } = render(
        <AutoFocus />,
        // TODO: https://github.com/reactwg/react-18/discussions/18#discussioncomment-893076
        { strictEffects: false },
      );

      setProps({ open: true });
      clock.tick(100);

      expect(screen.getByRole('tooltip')).toBeVisible();
      expect(handleFocus.callCount).to.equal(1);
    });
  });

  describe.skipIf(isJsdom())('prop: delay', () => {
    it('should take the enterDelay into account', async () => {
      render(
        <Tooltip title="Hello World" enterDelay={111}>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      simulatePointerDevice();

      await focusVisible(screen.getByRole('button'));
      expect(screen.queryByRole('tooltip')).to.equal(null);

      clock.tick(111);

      expect(screen.getByRole('tooltip')).toBeVisible();
    });

    it('should use hysteresis with the enterDelay', () => {
      render(
        <Tooltip
          title="Hello World"
          enterDelay={111}
          enterNextDelay={30}
          leaveDelay={5}
          slotProps={{
            transition: { timeout: 6 },
          }}
        >
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      const children = screen.getByRole('button');

      focusVisibleSync(children);

      expect(screen.queryByRole('tooltip')).to.equal(null);

      clock.tick(111);

      expect(screen.getByRole('tooltip')).toBeVisible();

      act(() => {
        document.activeElement.blur();
      });

      clock.tick(5);

      clock.tick(6);

      expect(screen.queryByRole('tooltip')).to.equal(null);

      focusVisibleSync(children);

      // Bypass `enterDelay` wait, use `enterNextDelay`.
      expect(screen.queryByRole('tooltip')).to.equal(null);

      clock.tick(30);

      expect(screen.getByRole('tooltip')).toBeVisible();
    });

    it('should take the leaveDelay into account', async () => {
      const leaveDelay = 111;
      const enterDelay = 0;
      const transitionTimeout = 10;
      render(
        <AwayFromRealPointer>
          <Tooltip
            leaveDelay={leaveDelay}
            enterDelay={enterDelay}
            title="tooltip"
            slotProps={{
              transition: { timeout: transitionTimeout },
            }}
          >
            <button id="testChild" type="submit">
              Hello World
            </button>
          </Tooltip>
        </AwayFromRealPointer>,
      );
      simulatePointerDevice();

      await focusVisible(screen.getByRole('button'));
      await clock.tickAsync(enterDelay);

      expect(screen.getByRole('tooltip')).toBeVisible();

      await act(async () => {
        screen.getByRole('button').blur();
      });

      expect(screen.getByRole('tooltip')).toBeVisible();

      await clock.tickAsync(leaveDelay);
      await clock.tickAsync(transitionTimeout - 1);

      expect(screen.getByRole('tooltip')).toBeVisible();

      await clock.tickAsync(2);

      expect(screen.queryByRole('tooltip')).to.equal(null);
    });
  });

  describe('prop: overrides', () => {
    [
      'onTouchStart',
      'onTouchEnd',
      'onMouseEnter',
      'onMouseMove',
      'onMouseOver',
      'onMouseLeave',
    ].forEach((name) => {
      it(`should be transparent for the ${name} event`, () => {
        const handler = spy();
        render(
          <Tooltip followCursor title="Hello World">
            <button id="testChild" type="submit" {...{ [name]: handler }}>
              Hello World
            </button>
          </Tooltip>,
        );
        const type = camelCase(name.slice(2));
        fireEvent[type](screen.getByRole('button'));
        expect(handler.callCount).to.equal(1, `${name} should've been called`);
      });
    });

    // JSDOM doesn't support :focus-visible
    it.skipIf(isJsdom())(
      `should be transparent for the focus and blur event`,
      async function test() {
        const handleBlur = spy();
        const handleFocus = spy();
        render(
          <Tooltip title="Hello World">
            <button id="testChild" type="submit" onFocus={handleFocus} onBlur={handleBlur}>
              Hello World
            </button>
          </Tooltip>,
        );
        const button = screen.getByRole('button');

        await act(async () => {
          button.focus();
        });

        expect(handleBlur.callCount).to.equal(0);
        expect(handleFocus.callCount).to.equal(1);

        await act(async () => {
          button.blur();
        });

        expect(handleBlur.callCount).to.equal(1);
        expect(handleFocus.callCount).to.equal(1);
      },
    );

    it('should ignore event from the tooltip', () => {
      const handleMouseOver = spy();
      render(
        <Tooltip title="Hello World" open>
          <button type="submit" onMouseOver={handleMouseOver}>
            Hello World
          </button>
        </Tooltip>,
      );

      fireEvent.mouseOver(screen.getByRole('tooltip'));

      expect(handleMouseOver.callCount).to.equal(0);
    });
  });

  describe('leaving right after `onOpen`', () => {
    it('calls `onClose` when the pointer leaves before `open` was updated by a render', () => {
      const handleClose = spy();

      function Controlled() {
        const [open, setOpen] = React.useState(false);
        return (
          <Tooltip
            title="Hello"
            open={open}
            enterDelay={100}
            onOpen={() => setOpen(true)}
            onClose={(event) => {
              handleClose(event);
              setOpen(false);
            }}
          >
            <button type="button">Trigger</button>
          </Tooltip>
        );
      }

      render(<Controlled />);
      const trigger = screen.getByRole('button');

      fireEvent.mouseOver(trigger);
      // The open timer fires and the pointer leaves before React re-rendered with `open`.
      // `act` batches the renders until the end, which reproduces that window.
      // eslint-disable-next-line testing-library/no-unnecessary-act
      act(() => {
        clock.tick(100);
        fireEvent.mouseLeave(trigger);
        clock.tick(0);
      });

      expect(handleClose.callCount).to.equal(1);
      const tooltip = screen.queryByRole('tooltip');
      if (tooltip) {
        expect(tooltip).to.have.class(classes.popperClose);
      }
    });

    it('does not call `onClose` for an open that the parent declined', () => {
      const handleClose = spy();
      render(
        <Tooltip title="Hello" open={false} onOpen={() => {}} onClose={handleClose}>
          <button type="button">Trigger</button>
        </Tooltip>,
      );
      const trigger = screen.getByRole('button');

      fireEvent.mouseOver(trigger);
      clock.tick(100);
      fireEvent.mouseLeave(trigger);
      clock.tick(0);

      expect(handleClose.callCount).to.equal(0);
    });
  });

  // https://github.com/mui/material-ui/issues/47073
  // When the element under the pointer is removed (e.g. an icon swapped on hover or open),
  // browsers don't dispatch `mouseout` for it, so React never fires `onMouseLeave`.
  // These tests dispatch the event sequences recorded with real pointer input:
  // Chromium sends `mouseover` on the new target with the trigger as `relatedTarget`,
  // WebKit sends it with `relatedTarget: null`.
  describe('hovered trigger content is replaced', () => {
    function FilledIcon() {
      return <svg data-testid="filled-icon" />;
    }
    function OutlinedIcon() {
      return <svg data-testid="outlined-icon" />;
    }

    function HoverSwapTrigger({ disabled, ...props }) {
      const [hovered, setHovered] = React.useState(false);
      return (
        <React.Fragment>
          <Tooltip title="Hello World" slotProps={{ transition: { timeout: 0 } }} {...props}>
            <IconButton
              disableRipple
              disabled={disabled}
              onMouseOver={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              {hovered ? <FilledIcon /> : <OutlinedIcon />}
            </IconButton>
          </Tooltip>
          <div data-testid="outside" />
        </React.Fragment>
      );
    }

    // The icon the pointer is over is removed on hover, so no mouseout is dispatched for it.
    function hoverIcon(icon = screen.getByTestId('outlined-icon')) {
      fireEvent.mouseOver(icon);
    }

    // The pointer is now over `element`, without a mouseout for the removed icon.
    function leaveTo(element = screen.getByTestId('outside'), relatedTarget = null) {
      fireEvent.mouseOver(element, { relatedTarget });
    }

    // A closed tooltip may stay in the DOM until its exit transition ends.
    function expectClosed() {
      const tooltip = screen.queryByRole('tooltip');
      if (tooltip) {
        expect(tooltip).to.have.class(classes.popperClose);
      }
    }

    function expectOpen() {
      expect(screen.getByRole('tooltip')).not.to.have.class(classes.popperClose);
    }

    it.each([
      ['Chromium', true],
      ['WebKit', false],
    ])(
      'cancels a pending open when the pointer leaves without a mouseout (%s)',
      (browser, relatedTargetIsTrigger) => {
        const handleOpen = spy();
        render(<HoverSwapTrigger enterDelay={100} onOpen={handleOpen} />);
        const outlinedIcon = screen.getByTestId('outlined-icon');

        hoverIcon(outlinedIcon);
        // The hovered icon was replaced and is no longer in the document.
        expect(outlinedIcon.isConnected).to.equal(false);

        clock.tick(50);
        leaveTo(
          screen.getByTestId('outside'),
          relatedTargetIsTrigger ? screen.getByRole('button') : null,
        );
        clock.tick(500);

        expect(handleOpen.callCount).to.equal(0);
        expectClosed();
      },
    );

    it('calls onClose for a controlled tooltip whose icon depends on `open`', () => {
      const handleClose = spy();

      function ControlledSwap() {
        const [open, setOpen] = React.useState(false);
        return (
          <React.Fragment>
            <Tooltip
              title="Hello World"
              enterDelay={0}
              open={open}
              onOpen={() => setOpen(true)}
              onClose={() => {
                handleClose();
                setOpen(false);
              }}
              slotProps={{ transition: { timeout: 0 } }}
            >
              <IconButton disableRipple>{open ? <FilledIcon /> : <OutlinedIcon />}</IconButton>
            </Tooltip>
            <div data-testid="outside" />
          </React.Fragment>
        );
      }

      render(<ControlledSwap />);
      const button = screen.getByRole('button');

      hoverIcon();
      expectOpen();
      expect(screen.queryByTestId('outlined-icon')).to.equal(null);

      leaveTo(screen.getByTestId('outside'), button);
      clock.tick(0); // leaveDelay
      clock.tick(0); // exit transition

      expect(handleClose.callCount).to.equal(1);
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('stays open while the pointer moves within the trigger and onto the interactive popper', () => {
      render(<HoverSwapTrigger enterDelay={0} />);

      hoverIcon();
      fireEvent.mouseOver(screen.getByTestId('filled-icon'));
      fireEvent.mouseOver(screen.getByRole('button'));
      clock.tick(0);
      expectOpen();

      fireEvent.mouseOver(screen.getByRole('tooltip'));
      clock.tick(0);
      expectOpen();
    });

    it('closes an uncontrolled tooltip that opened after the icon swap and calls onClose once', () => {
      const handleOpen = spy();
      const handleClose = spy();
      render(<HoverSwapTrigger enterDelay={0} onOpen={handleOpen} onClose={handleClose} />);

      hoverIcon();
      expectOpen();
      expect(handleOpen.callCount).to.equal(1);

      leaveTo(screen.getByTestId('outside'), screen.getByRole('button'));
      clock.tick(10);

      expectClosed();
      expect(handleClose.callCount).to.equal(1);
      // Like the Escape key handler, it receives the native event.
      expect(handleClose.firstCall.args[0].type).to.equal('mouseover');
    });

    it('only closes the tooltip whose hovered content was replaced', () => {
      render(
        <React.Fragment>
          <HoverSwapTrigger title="First" enterDelay={0} />
          <HoverSwapTrigger title="Second" enterDelay={0} />
        </React.Fragment>,
      );

      hoverIcon(screen.getAllByTestId('outlined-icon')[0]);
      expect(screen.getByRole('tooltip').textContent).to.equal('First');

      // Moves directly to the second trigger; no mouseout is dispatched for the removed icon.
      leaveTo(screen.getAllByRole('button')[1]);
      clock.tick(10);

      const tooltips = screen.getAllByRole('tooltip');
      const first = tooltips.find((tooltip) => tooltip.textContent === 'First');
      const second = tooltips.find((tooltip) => tooltip.textContent === 'Second');
      expect(first).to.have.class(classes.popperClose);
      expect(second).not.to.have.class(classes.popperClose);
    });

    it('stays open when a swapped child of a disabled trigger receives `mouseover`', () => {
      const { setProps } = render(<HoverSwapTrigger enterDelay={0} />);
      hoverIcon();
      expectOpen();

      setProps({ disabled: true });
      fireEvent.mouseOver(screen.getByTestId('filled-icon'));
      clock.tick(0);

      expectOpen();
    });

    it('does not close on a touch followed by `mouseover` inside the trigger', () => {
      const handleClose = spy();
      render(<HoverSwapTrigger enterDelay={0} onClose={handleClose} />);
      hoverIcon();

      fireEvent.touchStart(screen.getByRole('button'));
      fireEvent.mouseOver(screen.getByTestId('filled-icon'));
      clock.tick(0);

      expect(handleClose.callCount).to.equal(0);
      expectOpen();
    });

    describe('document listener cleanup', () => {
      let addSpy;
      let removeSpy;

      beforeEach(() => {
        addSpy = spy(document, 'addEventListener');
        removeSpy = spy(document, 'removeEventListener');
      });

      afterEach(() => {
        addSpy.restore();
        removeSpy.restore();
      });

      function countMouseOver(s) {
        return s.getCalls().filter((call) => call.args[0] === 'mouseover').length;
      }

      function expectBalanced() {
        expect(countMouseOver(addSpy)).to.be.greaterThan(0);
        expect(countMouseOver(removeSpy)).to.equal(countMouseOver(addSpy));
      }

      it('does not listen without a title', () => {
        render(<HoverSwapTrigger title="" />);

        hoverIcon();
        clock.tick(100);

        expect(countMouseOver(addSpy)).to.equal(0);
      });

      it('adds a single listener across repeated hovers', () => {
        render(<HoverSwapTrigger enterDelay={0} />);

        hoverIcon();
        fireEvent.mouseOver(screen.getByRole('button'));
        fireEvent.mouseOver(screen.getByRole('tooltip'));

        expect(countMouseOver(addSpy)).to.equal(1);
      });

      it('removes it on mouse leave', () => {
        // The tooltip hasn't opened yet, so only the leave handler can remove it.
        render(<HoverSwapTrigger enterDelay={100} />);

        fireEvent.mouseOver(screen.getByRole('button'));
        fireEvent.mouseLeave(screen.getByRole('button'));
        clock.tick(0);

        expectBalanced();
      });

      it('removes it when unmounted while the open is still pending', () => {
        const { unmount } = render(<HoverSwapTrigger enterDelay={100} />);

        fireEvent.mouseOver(screen.getByRole('button'));
        unmount();

        expectBalanced();
      });

      it('removes it when a controlled parent closes the tooltip', () => {
        const { setProps } = render(
          <Tooltip title="Hello World" open enterDelay={0}>
            <button>trigger</button>
          </Tooltip>,
        );

        fireEvent.mouseOver(screen.getByRole('button'));
        setProps({ open: false });

        expectBalanced();
      });

      it('removes it when the title is cleared', () => {
        const { setProps } = render(<HoverSwapTrigger enterDelay={100} />);

        hoverIcon();
        expect(countMouseOver(addSpy)).to.equal(1);

        setProps({ title: '' });

        expectBalanced();
      });

      it('removes it when disableHoverListener is enabled while hovered', () => {
        const { setProps } = render(
          <Tooltip title="Hello World" enterDelay={100}>
            <button>trigger</button>
          </Tooltip>,
        );

        fireEvent.mouseOver(screen.getByRole('button'));
        setProps({ disableHoverListener: true });

        expectBalanced();
      });

      it('does not add a listener for a touch-opened tooltip', () => {
        render(<HoverSwapTrigger enterDelay={0} />);

        fireEvent.touchStart(screen.getByRole('button'));
        clock.tick(700); // enterTouchDelay
        expectOpen();

        expect(countMouseOver(addSpy)).to.equal(0);
      });
    });
  });

  describe('prop: disableInteractive', () => {
    it('when false should keep the overlay open if the popper element is hovered', () => {
      render(
        <Tooltip
          title="Hello World"
          enterDelay={100}
          leaveDelay={111}
          slotProps={{
            transition: { timeout: 10 },
          }}
        >
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );

      fireEvent.mouseOver(screen.getByRole('button'));
      clock.tick(100);

      expect(screen.getByRole('tooltip')).toBeVisible();

      fireEvent.mouseLeave(screen.getByRole('button'));

      expect(screen.getByRole('tooltip')).toBeVisible();

      fireEvent.mouseOver(screen.getByRole('tooltip'));
      clock.tick(111 + 10);

      expect(screen.getByRole('tooltip')).toBeVisible();
    });

    it('when `true` should not keep the overlay open if the popper element is hovered', () => {
      render(
        <Tooltip
          title="Hello World"
          enterDelay={100}
          leaveDelay={111}
          slotProps={{
            transition: { timeout: 10 },
          }}
        >
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );

      fireEvent.mouseOver(screen.getByRole('button'));
      clock.tick(100);

      expect(screen.getByRole('tooltip')).toBeVisible();

      fireEvent.mouseLeave(screen.getByRole('button'));

      expect(screen.getByRole('tooltip')).toBeVisible();

      fireEvent.mouseOver(screen.getByRole('tooltip'));
      clock.tick(111 + 10);

      expect(screen.getByRole('tooltip')).not.toBeVisible();
    });
  });

  describe('prop: slotProps.popper', () => {
    it('should pass slotProps to Popper Component', () => {
      render(
        <Tooltip title="Hello World" open slotProps={{ popper: { 'data-testid': 'popper' } }}>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.getByTestId('popper')).not.to.equal(null);
    });

    it('should merge popperOptions with arrow modifier', () => {
      const popperRef = React.createRef();
      render(
        <Tooltip
          title="Hello World"
          open
          arrow
          slotProps={{
            popper: {
              popperRef,
              popperOptions: {
                modifiers: [
                  {
                    name: 'arrow',
                    options: {
                      padding: 8,
                    },
                  },
                ],
              },
            },
          }}
        >
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );

      const appliedArrowModifier = popperRef.current.state.orderedModifiers.find(
        (modifier) => modifier.name === 'arrow',
      );

      expect(appliedArrowModifier).not.to.equal(undefined);
      expect(appliedArrowModifier.enabled).to.equal(true);
      expect(appliedArrowModifier.options.padding).to.equal(8);
    });

    it('should merge popperOptions with custom modifier', () => {
      const popperRef = React.createRef();
      render(
        <Tooltip
          title="Hello World"
          open
          arrow
          slotProps={{
            popper: {
              popperRef,
              popperOptions: {
                modifiers: [
                  {
                    name: 'foo',
                    enabled: true,
                    phase: 'main',
                    fn: () => {},
                  },
                ],
              },
            },
          }}
        >
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );

      const appliedComputeStylesModifier = popperRef.current.state.orderedModifiers.find(
        (modifier) => modifier.name === 'foo',
      );

      expect(appliedComputeStylesModifier).not.to.equal(undefined);
    });

    it.skipIf(isJsdom())('uses RTL side offsets when html dir is rtl', async () => {
      const previousDir = document.documentElement.getAttribute('dir');

      document.documentElement.setAttribute('dir', 'rtl');

      try {
        render(
          <div style={{ margin: '5em' }}>
            <Tooltip
              arrow
              open
              placement="right"
              title="Tooltip content"
              slotProps={{
                popper: {
                  ...fixedRightPlacementPopperProps,
                },
              }}
            >
              <button type="submit">Anchor</button>
            </Tooltip>
          </div>,
        );

        await flushEffects();
        expectRtlRightPlacementStyles();
      } finally {
        if (previousDir === null) {
          document.documentElement.removeAttribute('dir');
        } else {
          document.documentElement.setAttribute('dir', previousDir);
        }
      }
    });

    it.skipIf(isJsdom())(
      'uses RTL side offsets when the popper portal container is inside an rtl subtree',
      async () => {
        const previousDir = document.documentElement.getAttribute('dir');

        document.documentElement.removeAttribute('dir');

        function Test() {
          const rtlContainerRef = React.useRef(null);

          return (
            <div data-testid="rtl-root" dir="rtl" ref={rtlContainerRef} style={{ margin: '5em' }}>
              <Tooltip
                arrow
                open
                placement="right"
                title="Tooltip content"
                slotProps={{
                  popper: {
                    container: () => rtlContainerRef.current,
                    ...fixedRightPlacementPopperProps,
                  },
                }}
              >
                <button type="submit">Anchor</button>
              </Tooltip>
            </div>
          );
        }

        try {
          render(<Test />);

          await flushEffects();
          expectRtlRightPlacementStyles();
        } finally {
          if (previousDir !== null) {
            document.documentElement.setAttribute('dir', previousDir);
          }
        }
      },
    );
  });

  describe('prop: slotProps.transition', () => {
    it('should create the Popper instance when onEnter is provided', () => {
      const handleEnter = spy();
      const popperRef = React.createRef();

      render(
        <Tooltip
          title="Hello World"
          open
          slotProps={{ popper: { popperRef }, transition: { onEnter: handleEnter } }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );

      expect(handleEnter.callCount).to.equal(1);
      expect(handleEnter.firstCall.args[0]).to.equal(
        screen.getByRole('tooltip').querySelector(`.${classes.tooltip}`),
      );
      expect(popperRef.current).not.to.equal(null);
    });

    it('should unmount after closing when onExited is provided', () => {
      const handleExited = spy();

      const { setProps } = render(
        <Tooltip
          title="Hello World"
          open
          slotProps={{ transition: { onExited: handleExited, timeout: 0 } }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );

      setProps({ open: false });
      clock.tick(0);

      expect(handleExited.callCount).to.equal(1);
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    it('should keep the Popper lifecycle with the callback form', () => {
      const handleEnter = spy();
      const handleExited = spy();
      const popperRef = React.createRef();

      const { setProps } = render(
        <Tooltip
          title="Hello World"
          open
          slotProps={{
            popper: { popperRef },
            transition: () => ({ onEnter: handleEnter, onExited: handleExited, timeout: 0 }),
          }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );

      expect(handleEnter.callCount).to.equal(1);
      expect(popperRef.current).not.to.equal(null);

      setProps({ open: false });
      clock.tick(0);

      expect(handleExited.callCount).to.equal(1);
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });
  });

  describe('prop forwarding', () => {
    it('should forward props to the child element', () => {
      render(
        <Tooltip title="Hello World" className="foo">
          <h1 className="bar">H1</h1>
        </Tooltip>,
      );

      expect(screen.getByText('H1')).to.have.class('foo');
      expect(screen.getByText('H1')).to.have.class('bar');
    });

    it('should respect the props priority', () => {
      render(
        <Tooltip title="Hello World" name="tooltip">
          <h1 name="heading">H1</h1>
        </Tooltip>,
      );

      expect(screen.getByText('H1')).to.have.attribute('name', 'heading');
    });
  });

  describe.skipIf(isJsdom())('focus', () => {
    it('ignores base focus', async () => {
      render(
        <Tooltip enterDelay={0} title="Some information">
          <button />
        </Tooltip>,
      );
      simulatePointerDevice();

      expect(screen.queryByRole('tooltip')).to.equal(null);

      await act(async () => {
        screen.getByRole('button').focus();
      });

      if (programmaticFocusTriggersFocusVisible()) {
        expect(screen.queryByRole('tooltip')).not.to.equal(null);
      } else {
        expect(screen.queryByRole('tooltip')).to.equal(null);
      }
    });

    it('opens on focus-visible', async () => {
      const eventLog = [];
      render(
        <Tooltip enterDelay={0} onOpen={() => eventLog.push('open')} title="Some information">
          <button onFocus={() => eventLog.push('focus')} />
        </Tooltip>,
      );
      simulatePointerDevice();

      expect(screen.queryByRole('tooltip')).to.equal(null);

      await focusVisible(screen.getByRole('button'));

      expect(screen.getByRole('tooltip')).toBeVisible();
      expect(eventLog).to.deep.equal(['focus', 'open']);
    });

    it('closes when the focused child becomes disabled', async () => {
      clock.restore();
      const handleClose = spy();

      function TestCase() {
        const [disabled, setDisabled] = React.useState(false);

        return (
          <AwayFromRealPointer>
            <Tooltip
              enterDelay={0}
              leaveDelay={0}
              onClose={handleClose}
              title="Some information"
              slotProps={{ transition: { timeout: 0 } }}
            >
              <button disabled={disabled} onClick={() => setDisabled(true)}>
                Disable
              </button>
            </Tooltip>
          </AwayFromRealPointer>
        );
      }

      const { user } = render(<TestCase />);

      await user.tab();

      await waitFor(() => {
        expect(screen.getByRole('tooltip')).toBeVisible();
      });

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(screen.queryByRole('tooltip')).to.equal(null);
      });
      expect(handleClose.callCount).to.equal(1);
    });

    it('stays closed when a stray mouseover lands while the disabled trigger is closing', async () => {
      // Deterministic regression test for the flaky "stuck open" tooltip:
      // when the focused trigger becomes disabled the close is scheduled via the React
      // #9142 native-blur workaround, but a layout-shift `mouseover` on the interactive
      // popper used to cancel that pending close and reopen the tooltip. A disabled
      // anchor must never (re)open. `leaveDelay` opens a deterministic window in which to
      // dispatch the stray `mouseover` before the close fires.
      clock.restore();
      const handleClose = spy();

      function TestCase() {
        const [disabled, setDisabled] = React.useState(false);
        return (
          <AwayFromRealPointer>
            <Tooltip
              enterDelay={0}
              leaveDelay={100}
              onClose={handleClose}
              title="Some information"
              slotProps={{ transition: { timeout: 0 } }}
            >
              <button disabled={disabled} onClick={() => setDisabled(true)}>
                Disable
              </button>
            </Tooltip>
          </AwayFromRealPointer>
        );
      }

      const { user } = render(<TestCase />);

      await user.tab();
      await waitFor(() => {
        expect(screen.getByRole('tooltip')).toBeVisible();
      });

      // Disabling the focused trigger schedules the close (leaveDelay window still pending).
      await user.keyboard('{Enter}');

      // A stray `mouseover` reaches the interactive popper before the close fires.
      await user.hover(screen.getByRole('tooltip'));

      // The disabled anchor must still close (and not reopen).
      await waitFor(() => {
        expect(screen.queryByRole('tooltip')).to.equal(null);
      });
      expect(handleClose.callCount).to.equal(1);
    });

    it('closes on blur', async () => {
      const eventLog = [];
      const transitionTimeout = 0;
      render(
        <Tooltip
          enterDelay={0}
          leaveDelay={0}
          onClose={() => eventLog.push('close')}
          open
          title="Some information"
          slotProps={{
            transition: { timeout: transitionTimeout },
          }}
        >
          <button onBlur={() => eventLog.push('blur')} />
        </Tooltip>,
      );
      const button = screen.getByRole('button');

      await act(async () => {
        button.focus();
      });
      await act(async () => {
        button.blur();
      });
      clock.tick(transitionTimeout);

      expect(screen.getByRole('tooltip')).toBeVisible();
      expect(eventLog).to.deep.equal(['blur', 'close']);
    });

    // https://github.com/mui/material-ui/issues/19883
    it('should not prevent event handlers of children', async () => {
      const handleFocus = spy((event) => event.currentTarget);
      // Tooltip should not assume that event handlers of children are attached to the
      // outermost host
      const TextField = React.forwardRef(function TextField(props, ref) {
        const { onFocus, ...other } = props;
        return (
          <div ref={ref} {...other}>
            <input type="text" onFocus={onFocus} />
          </div>
        );
      });
      render(
        <Tooltip open title="test">
          <TextField onFocus={handleFocus} variant="standard" />
        </Tooltip>,
      );
      const input = screen.getByRole('textbox');

      await act(async () => {
        input.focus();
      });

      // return value is event.currentTarget
      expect(handleFocus.callCount).to.equal(1);
      expect(handleFocus.returned(input)).to.equal(true);
    });

    // https://github.com/mui/mui-x/issues/12248
    it('should support event handlers with extra parameters', async () => {
      const handleFocus = spy((event, extra) => extra);
      const handleBlur = spy((event, ...params) => params);

      const TextField = React.forwardRef(function TextField(props, ref) {
        const { onFocus, onBlur, ...other } = props;
        return (
          <div ref={ref} {...other}>
            <input
              type="text"
              onFocus={(event) => onFocus(event, 'focus')}
              onBlur={(event) => onBlur(event, 'blur', 1)}
            />
          </div>
        );
      });
      render(
        <Tooltip open title="test">
          <TextField onFocus={handleFocus} onBlur={handleBlur} variant="standard" />
        </Tooltip>,
      );
      const input = screen.getByRole('textbox');

      await act(async () => {
        input.focus();
      });

      expect(handleFocus.callCount).to.equal(1);
      expect(handleFocus.returnValues[0]).to.equal('focus');

      await act(async () => {
        input.blur();
      });

      expect(handleBlur.callCount).to.equal(1);
      expect(handleBlur.returnValues[0]).to.deep.equal(['blur', 1]);
    });
  });

  describe('warnings', () => {
    it('should warn when switching between uncontrolled to controlled', () => {
      const { setProps } = render(
        <Tooltip title="Hello World">
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );

      expect(() => {
        setProps({ open: true });
      }).toErrorDev(
        'MUI: A component is changing the uncontrolled open state of Tooltip to be controlled.',
      );
    });

    it('should warn when not forwarding props', () => {
      const BrokenButton = React.forwardRef((props, ref) => <button ref={ref}>Hello World</button>);

      expect(() => {
        render(
          <Tooltip title="Hello World">
            <BrokenButton />
          </Tooltip>,
        );
      }).toErrorDev(
        'The `children` component of the Tooltip is not forwarding its props correctly.',
      );
    });

    // React 19 removed prop types support
    it.skipIf(reactMajor >= 19)('should warn when children is a string', function test() {
      expect(() => {
        render(<Tooltip title="Hello World">Hello World</Tooltip>);
      }).toErrorDev('Invalid prop `children` of type `string` supplied');
    });
  });

  it('should use the same Popper.js instance between two renders', () => {
    const popperRef = React.createRef();
    const { forceUpdate } = render(
      <Tooltip
        title="Hello World"
        open
        slotProps={{
          popper: {
            popperRef,
          },
        }}
      >
        <button id="testChild" type="submit">
          Hello World
        </button>
      </Tooltip>,
    );
    const firstPopperInstance = popperRef.current;
    forceUpdate();
    expect(firstPopperInstance).to.equal(popperRef.current);
  });

  describe('prop: followCursor', () => {
    it('should use the position of the mouse', async function test() {
      const x = 50;
      const y = 10;

      render(
        <Tooltip
          title="Hello World"
          placement="bottom-end"
          open
          followCursor
          slotProps={{
            popper: { 'data-testid': 'popper' },
          }}
        >
          <button data-testid="target" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      const tooltipElement = screen.getByTestId('popper');
      const targetElement = screen.getByTestId('target');

      fireEvent.mouseMove(targetElement, {
        clientX: x,
        clientY: y,
      });

      // The `placement` of the Popper changed due to the previous action.
      // Updates to the Popper are scheduled in a microtask (at least in the implementation of `@popperjs/core`) so we need to flush that microtask by awaiting a Promise.
      await act(async () => {
        await Promise.resolve();
      });

      expect(tooltipElement).toBeVisible();

      // Layer acceleration can disable subpixel rendering which causes slightly
      // blurry text on low PPI displays, so we want to use 2D transforms
      // instead
      if ((window.devicePixelRatio || 1) < 2) {
        expect(tooltipElement).to.have.toHaveInlineStyle({
          transform: `translate(${x}px, ${y}px)`,
        });
      } else {
        expect(tooltipElement).to.have.toHaveInlineStyle({
          transform: `translate3d(${x}px, ${y}px, 0px)`,
        });
      }
    });
  });

  describe('prop: slots', () => {
    it('can render a different Popper component', () => {
      function CustomPopper() {
        return <div data-testid="CustomPopper" />;
      }
      render(
        <Tooltip title="Hello World" open slots={{ popper: CustomPopper }}>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.getByTestId('CustomPopper')).toBeVisible();
    });

    it('can render a different Tooltip component', () => {
      const CustomTooltip = React.forwardRef((props, ref) => (
        <div data-testid="CustomTooltip" ref={ref} />
      ));
      render(
        <Tooltip title="Hello World" open slots={{ tooltip: CustomTooltip }}>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.getByTestId('CustomTooltip')).toBeVisible();
    });

    it('can render a different Arrow component', () => {
      const CustomArrow = React.forwardRef((props, ref) => (
        <div data-testid="CustomArrow" ref={ref} />
      ));
      render(
        <Tooltip title="Hello World" open arrow slots={{ arrow: CustomArrow }}>
          <button id="testChild" type="submit">
            Hello World
          </button>
        </Tooltip>,
      );
      expect(screen.getByTestId('CustomArrow')).toBeVisible();
    });
  });

  describe('user-select state', () => {
    let prevWebkitUserSelect;

    beforeEach(() => {
      prevWebkitUserSelect = document.body.style.WebkitUserSelect;
    });

    afterEach(() => {
      document.body.style.WebkitUserSelect = prevWebkitUserSelect;
    });

    it('prevents text-selection during touch-longpress', () => {
      const enterTouchDelay = 700;
      const enterDelay = 100;
      const leaveTouchDelay = 1500;
      const transitionTimeout = 10;
      render(
        <Tooltip
          enterTouchDelay={enterTouchDelay}
          enterDelay={enterDelay}
          leaveTouchDelay={leaveTouchDelay}
          title="Hello World"
          slotProps={{
            transition: { timeout: transitionTimeout },
          }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );
      document.body.style.WebkitUserSelect = 'text';

      fireEvent.touchStart(screen.getByRole('button'));

      expect(document.body.style.WebkitUserSelect).to.equal('none');

      clock.tick(enterTouchDelay + enterDelay);
      expect(document.body.style.WebkitUserSelect).to.equal('text');
    });

    it('ensures text-selection is reset after single press', () => {
      render(
        <Tooltip title="Hello World">
          <button type="submit">Hello World</button>
        </Tooltip>,
      );
      document.body.style.WebkitUserSelect = 'text';

      fireEvent.touchStart(screen.getByRole('button'));
      expect(document.body.style.WebkitUserSelect).to.equal('none');

      fireEvent.touchEnd(screen.getByRole('button'));
      expect(document.body.style.WebkitUserSelect).to.equal('text');
    });

    it('restores user-select when unmounted during longpress', () => {
      const enterTouchDelay = 700;
      const enterDelay = 100;
      const leaveTouchDelay = 1500;
      const transitionTimeout = 10;
      const view = render(
        <Tooltip
          enterTouchDelay={enterTouchDelay}
          enterDelay={enterDelay}
          leaveTouchDelay={leaveTouchDelay}
          title="Hello World"
          slotProps={{
            transition: { timeout: transitionTimeout },
          }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );

      document.body.style.WebkitUserSelect = 'text';
      // Let updates flush before unmounting
      fireEvent.touchStart(screen.getByRole('button'));
      view.unmount();

      expect(document.body.style.WebkitUserSelect).to.equal('text');
    });
  });

  describe('className', () => {
    it('should allow className from slotProps.popper', () => {
      render(
        <Tooltip
          title="Hello World"
          open
          slotProps={{
            popper: { 'data-testid': 'popper', className: 'my-class' },
          }}
        >
          <button type="submit">Hello World</button>
        </Tooltip>,
      );

      expect(screen.getByTestId('popper')).to.have.class('my-class');
    });
  });

  it('should apply the popperClose class when closed', () => {
    const { setProps } = render(
      <Tooltip title="Hello World" open={false} slotProps={{ popper: { keepMounted: true } }}>
        <button type="button">Hello World</button>
      </Tooltip>,
    );

    expect(document.querySelector(`.${classes.popper}`)).to.have.class(classes.popperClose);

    setProps({ open: true });

    expect(document.querySelector(`.${classes.popper}`)).not.to.have.class(classes.popperClose);
  });

  describe('WCAG 2.2 conformance', () => {
    const noTransition = { transition: { timeout: 0 } };

    it('1.1.1 Non-text Content: a string title names an icon-only trigger while the tooltip is closed', () => {
      render(
        <Tooltip title="Delete">
          <button type="button">
            <svg aria-hidden="true" />
          </button>
        </Tooltip>,
      );

      expect(screen.queryByRole('tooltip')).to.equal(null);
      expect(screen.getByRole('button', { name: 'Delete' })).toBeVisible();
    });

    describe('1.3.1 Info and Relationships', () => {
      it('gives the open tooltip the tooltip role', () => {
        render(
          <Tooltip open title="Delete">
            <button type="button" />
          </Tooltip>,
        );

        expect(screen.getByRole('tooltip')).to.have.text('Delete');
      });

      it('connects an open describeChild tooltip to its trigger as the description', () => {
        render(
          <Tooltip open describeChild title="Does not add if it already exists.">
            <button type="button">Add</button>
          </Tooltip>,
        );

        expect(screen.getByRole('button', { name: 'Add' })).to.have.attribute(
          'aria-describedby',
          screen.getByRole('tooltip').id,
        );
      });

      it('lets a description that the trigger sets replace an open describeChild tooltip (documented gap)', () => {
        render(
          <React.Fragment>
            <Tooltip open describeChild title="Details">
              <button type="button" aria-describedby="helper">
                Add
              </button>
            </Tooltip>
            <span id="helper">Existing help</span>
          </React.Fragment>,
        );

        // When this fails, the open tooltip is part of the description: update Tooltip/accessibility.md and knownGaps.json.
        expect(screen.getByRole('tooltip')).to.have.text('Details');
        expect(screen.getByRole('button', { name: 'Add' })).toHaveAccessibleDescription(
          'Existing help',
        );
      });

      it('describes the trigger with the two texts when its own description also refers to the tooltip id', () => {
        render(
          <React.Fragment>
            <Tooltip open describeChild id="details" title="Details">
              <button type="button" aria-describedby="helper details">
                Add
              </button>
            </Tooltip>
            <span id="helper">Existing help</span>
          </React.Fragment>,
        );

        expect(screen.getByRole('button', { name: 'Add' })).toHaveAccessibleDescription(
          'Existing help Details',
        );
      });
    });

    it('1.4.3 Contrast (Minimum): the text is at least 4.5:1 on a light and on a dark page', () => {
      render(
        <Tooltip open title="Delete">
          <button type="button" />
        </Tooltip>,
      );

      const tooltip = screen.getByRole('tooltip').querySelector(`.${classes.tooltip}`);
      const { color, backgroundColor } = window.getComputedStyle(tooltip);
      const pages = [
        createTheme().palette.background.default,
        createTheme({ palette: { mode: 'dark' } }).palette.background.default,
      ];
      pages.forEach((page) => {
        // The surface is translucent, so composite it over the page.
        const surface = blend(backgroundColor, 1, page);
        expect(contrastRatio(color, surface)).to.be.at.least(WCAG_MINIMUM_RATIO.normalText);
      });
    });

    describe('1.4.13 Content on Hover or Focus', () => {
      function setupTrigger(props) {
        render(
          <Tooltip title="Delete" enterDelay={0} slotProps={noTransition} {...props}>
            <button type="button" />
          </Tooltip>,
        );
        return screen.getByRole('button');
      }

      it('dismissible: Escape hides the tooltip while the pointer stays on the trigger', () => {
        const trigger = setupTrigger();

        fireEvent.mouseOver(trigger);
        expect(screen.getByRole('tooltip')).toBeVisible();

        fireEvent.keyDown(document.body, { key: 'Escape' });
        clock.tick(0);
        expect(screen.queryByRole('tooltip')).to.equal(null);
      });

      it('hoverable: the tooltip stays open while the pointer is on it', () => {
        const trigger = setupTrigger();

        fireEvent.mouseOver(trigger);
        fireEvent.mouseLeave(trigger);
        fireEvent.mouseOver(screen.getByRole('tooltip'));
        clock.tick(60000);

        expect(screen.getByRole('tooltip')).toBeVisible();
      });

      it('persistent: the tooltip does not time out while the pointer stays on the trigger', () => {
        const trigger = setupTrigger();

        fireEvent.mouseOver(trigger);
        clock.tick(60000);

        expect(screen.getByRole('tooltip')).toBeVisible();
      });

      ['disableInteractive', 'followCursor'].forEach((prop) => {
        it(`is not hoverable with ${prop} (documented gap)`, () => {
          const trigger = setupTrigger({ [prop]: true });

          fireEvent.mouseOver(trigger);
          fireEvent.mouseLeave(trigger);
          fireEvent.mouseOver(screen.getByRole('tooltip'));
          // The first tick runs the leave timer, and the second one ends the transition.
          clock.tick(0);
          clock.tick(0);

          // When this fails, the tooltip is hoverable: update Tooltip/accessibility.md and knownGaps.json.
          expect(screen.queryByRole('tooltip')).to.equal(null);
        });
      });

      // The keyboard focus needs `:focus-visible`, so this test runs only in a browser.
      // When this fails, the tooltip stays while its trigger has keyboard focus:
      // update Tooltip/accessibility.md and knownGaps.json.
      it.skipIf(isJsdom())(
        'is not persistent for keyboard focus when the pointer crosses the trigger (documented gap)',
        async () => {
          clock.restore();
          const { user } = render(
            <AwayFromRealPointer>
              <Tooltip title="Delete" enterDelay={0} slotProps={noTransition}>
                <button type="button" />
              </Tooltip>
            </AwayFromRealPointer>,
          );

          await user.tab();
          await waitFor(() => {
            expect(screen.getByRole('tooltip')).toBeVisible();
          });
          const trigger = screen.getByRole('button', { name: 'Delete' });

          fireEvent.mouseOver(trigger);
          fireEvent.mouseLeave(trigger);

          await waitFor(() => {
            expect(screen.queryByRole('tooltip')).to.equal(null);
          });
          expect(trigger).toHaveFocus();
        },
      );

      it('Escape closes a Dialog that contains the trigger, and does not reach the tooltip (documented gap)', () => {
        const handleDialogClose = spy();
        render(
          <Dialog open onClose={handleDialogClose}>
            <Tooltip title="Delete" enterDelay={0} slotProps={noTransition}>
              <button type="button" />
            </Tooltip>
          </Dialog>,
        );
        const trigger = screen.getByRole('button');
        act(() => {
          trigger.focus();
        });

        fireEvent.mouseOver(trigger);
        expect(screen.getByRole('tooltip')).toBeVisible();

        fireEvent.keyDown(trigger, { key: 'Escape' });
        clock.tick(0);

        // The Modal handles Escape and stops the event, so the tooltip cannot hide on its own.
        // When this fails, update Tooltip/accessibility.md and knownGaps.json.
        expect(handleDialogClose.callCount).to.equal(1);
        expect(handleDialogClose.firstCall.args[1]).to.equal('escapeKeyDown');
        expect(screen.getByRole('tooltip')).toBeVisible();
      });
    });

    describe.skipIf(isJsdom())('2.1.1 Keyboard', () => {
      it('shows the tooltip on keyboard focus, and hides it when the focus leaves', async () => {
        clock.restore();
        const { user } = render(
          <AwayFromRealPointer>
            <Tooltip title="Delete" enterDelay={0} slotProps={noTransition}>
              <button type="button" />
            </Tooltip>
            <button type="button">After</button>
          </AwayFromRealPointer>,
        );

        await user.tab();
        await waitFor(() => {
          expect(screen.getByRole('tooltip')).toBeVisible();
        });

        await user.tab();
        await waitFor(() => {
          expect(screen.queryByRole('tooltip')).to.equal(null);
        });
      });

      it('hides the tooltip on Escape and keeps the focus on the trigger', async () => {
        clock.restore();
        const { user } = render(
          <AwayFromRealPointer>
            <Tooltip title="Delete" enterDelay={0} slotProps={noTransition}>
              <button type="button" />
            </Tooltip>
          </AwayFromRealPointer>,
        );

        await user.tab();
        await waitFor(() => {
          expect(screen.getByRole('tooltip')).toBeVisible();
        });

        await user.keyboard('{Escape}');
        await waitFor(() => {
          expect(screen.queryByRole('tooltip')).to.equal(null);
        });
        expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
      });

      it('does not show the tooltip of a disabled button in a wrapper on keyboard focus (documented gap)', async () => {
        clock.restore();
        const { user } = render(
          <AwayFromRealPointer>
            <Tooltip describeChild title="You don't have permission to do this" enterDelay={0}>
              <span>
                <button type="button" disabled>
                  Publish
                </button>
              </span>
            </Tooltip>
            <button type="button">After</button>
          </AwayFromRealPointer>,
        );

        await user.tab();

        // When this fails, keyboard users can reach the tooltip: update Tooltip/accessibility.md and knownGaps.json.
        expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
        expect(screen.queryByRole('tooltip')).to.equal(null);
      });
    });

    it.skipIf(isJsdom())(
      '2.1.2 No Keyboard Trap, 2.4.3 Focus Order: an open tooltip adds no tab stop and does not hold the focus',
      async () => {
        clock.restore();
        const { user } = render(
          <AwayFromRealPointer>
            <button type="button">Before</button>
            <Tooltip title="Delete" enterDelay={0} slotProps={noTransition}>
              <button type="button" />
            </Tooltip>
            <button type="button">After</button>
          </AwayFromRealPointer>,
        );

        await user.tab();
        await user.tab();
        expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
        await waitFor(() => {
          expect(screen.getByRole('tooltip')).toBeVisible();
        });

        await user.tab();
        expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
        await waitFor(() => {
          expect(screen.getByRole('tooltip')).toBeVisible();
        });

        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
      },
    );

    it('2.5.2 Pointer Cancellation: a short touch shows no tooltip, and the release hides an open tooltip', () => {
      const enterTouchDelay = 700;
      const enterDelay = 100;
      const leaveTouchDelay = 1500;
      render(
        <Tooltip title="Delete" slotProps={noTransition}>
          <button type="button" />
        </Tooltip>,
      );
      const trigger = screen.getByRole('button');

      fireEvent.touchStart(trigger);
      fireEvent.touchEnd(trigger);
      clock.tick(enterTouchDelay + enterDelay);
      expect(screen.queryByRole('tooltip')).to.equal(null);
      clock.tick(leaveTouchDelay);

      fireEvent.touchStart(trigger);
      clock.tick(enterTouchDelay + enterDelay);
      expect(screen.getByRole('tooltip')).toBeVisible();

      fireEvent.touchEnd(trigger);
      clock.tick(leaveTouchDelay);
      clock.tick(0);
      expect(screen.queryByRole('tooltip')).to.equal(null);
    });

    describe('2.5.3 Label in Name', () => {
      it('keeps the visible text as the name with describeChild', () => {
        render(
          <Tooltip describeChild title="Does not add if it already exists.">
            <button type="button">Add</button>
          </Tooltip>,
        );

        expect(screen.getByRole('button', { name: 'Add' })).toBeVisible();
      });

      it('replaces the visible text with a string title without describeChild', () => {
        render(
          <Tooltip title="Add a row">
            <button type="button">Add</button>
          </Tooltip>,
        );

        // The author must keep the visible text in the title.
        expect(screen.getByRole('button', { name: 'Add a row' })).toBeVisible();
      });
    });

    it.skipIf(isJsdom())(
      '3.2.1 On Focus: keyboard focus shows the tooltip, but does not move the focus or activate the trigger',
      async () => {
        clock.restore();
        const handleClick = spy();
        const { user } = render(
          <AwayFromRealPointer>
            <Tooltip title="Delete" enterDelay={0} slotProps={noTransition}>
              <button type="button" onClick={handleClick} />
            </Tooltip>
          </AwayFromRealPointer>,
        );

        await user.tab();
        await waitFor(() => {
          expect(screen.getByRole('tooltip')).toBeVisible();
        });

        expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
        expect(handleClick.callCount).to.equal(0);
      },
    );

    describe('4.1.2 Name, Role, Value', () => {
      it('keeps the role of the trigger and names it with a string title', () => {
        render(
          <Tooltip title="Delete">
            <button type="button" />
          </Tooltip>,
        );

        expect(screen.getByRole('button', { name: 'Delete' })).toBeVisible();
      });

      it('lets a name that the trigger sets replace the title', () => {
        render(
          <Tooltip title="Delete">
            <button type="button" aria-label="Delete row" />
          </Tooltip>,
        );

        expect(screen.getByRole('button', { name: 'Delete row' })).toBeVisible();
      });

      it('names the trigger with a title that is not a string only while the tooltip is open (documented gap)', () => {
        const { setProps } = render(
          <Tooltip open={false} title={<em>Archive</em>}>
            <button type="button" />
          </Tooltip>,
        );

        // When this fails, the closed trigger has a name: update Tooltip/accessibility.md and knownGaps.json.
        expect(screen.getByRole('button')).not.to.have.attribute('aria-label');
        expect(screen.getByRole('button')).not.to.have.attribute('aria-labelledby');

        setProps({ open: true });
        expect(screen.getByRole('button', { name: 'Archive' })).toBeVisible();
      });

      it('changes the name that the trigger sets while a title that is not a string is open (documented gap)', () => {
        const { setProps } = render(
          <Tooltip open={false} title={<em>Archive</em>}>
            <button type="button" aria-label="Archive row" />
          </Tooltip>,
        );

        expect(screen.getByRole('button')).toHaveAccessibleName('Archive row');

        setProps({ open: true });
        // When this fails, the name is stable: update Tooltip/accessibility.md and knownGaps.json.
        expect(screen.getByRole('button')).toHaveAccessibleName('Archive');
      });

      it('keeps the name that the trigger sets while a describeChild title that is not a string is open', () => {
        const { setProps } = render(
          <Tooltip open={false} describeChild title={<em>Archive</em>}>
            <button type="button" aria-label="Archive row" />
          </Tooltip>,
        );

        expect(screen.getByRole('button')).toHaveAccessibleName('Archive row');

        setProps({ open: true });
        expect(screen.getByRole('button')).toHaveAccessibleName('Archive row');
        expect(screen.getByRole('button')).toHaveAccessibleDescription('Archive');
      });

      it('describes a closed describeChild trigger with the native title', () => {
        render(
          <Tooltip describeChild title="Does not add if it already exists.">
            <button type="button">Add</button>
          </Tooltip>,
        );

        expect(screen.getByRole('button', { name: 'Add' })).to.have.attribute(
          'title',
          'Does not add if it already exists.',
        );
      });

      it('gives a closed describeChild trigger no description when the title is not a string (documented gap)', () => {
        render(
          <Tooltip describeChild title={<em>Does not add if it already exists.</em>}>
            <button type="button">Add</button>
          </Tooltip>,
        );

        // When this fails, the closed trigger has a description: update Tooltip/accessibility.md and knownGaps.json.
        expect(screen.getByRole('button', { name: 'Add' })).not.to.have.attribute('title');
        expect(screen.getByRole('button', { name: 'Add' })).not.to.have.attribute(
          'aria-describedby',
        );
      });
    });
  });
});
