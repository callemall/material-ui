import { describe, it, expect } from 'vitest';
import * as React from 'react';
import clsx from 'clsx';
import { spy } from 'sinon';
import { act, createRenderer, fireEvent, screen, isJsdom, within } from '@mui/internal-test-utils';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Snackbar, { snackbarClasses as classes } from '@mui/material/Snackbar';
import { snackbarContentClasses } from '@mui/material/SnackbarContent';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';
import { contrastRatio, WCAG_MINIMUM_RATIO } from '../../test/contrast';

describe('<Snackbar />', () => {
  const { clock, render: clientRender } = createRenderer({ clock: 'fake' });
  /**
   * @type  {typeof plainRender extends (...args: infer T) => any ? T : never} args
   *
   * @remarks
   * This is for all intents and purposes the same as our client render method.
   * `plainRender` is already wrapped in act().
   * However, React has a bug that flushes effects in a portal synchronously.
   * We have to defer the effect manually like `useEffect` would so we have to flush the effect manually instead of relying on `act()`.
   * React bug: https://github.com/react/react/issues/20074
   */
  function render(...args) {
    // eslint-disable-next-line testing-library/render-result-naming-convention
    const result = clientRender(...args);
    clock.tick(0);
    return result;
  }

  const CustomContent = React.forwardRef(function CustomContent(
    { className, ownerState, ...props },
    ref,
  ) {
    return (
      <div
        className={clsx(snackbarContentClasses.root, className)}
        data-testid="custom"
        ref={ref}
        {...props}
      />
    );
  });

  describeConformance(<Snackbar open message="message" />, () => ({
    classes,
    inheritComponent: 'div',
    render,
    refInstanceof: window.HTMLDivElement,
    muiName: 'MuiSnackbar',
    skip: ['componentProp', 'themeVariants'],
    slots: {
      root: {
        expectedClassName: classes.root,
      },
      content: {
        expectedClassName: snackbarContentClasses.root,
        testWithComponent: CustomContent,
        testWithElement: CustomContent,
      },
      transition: {
        testWithElement: null,
      },
      // skip `clickAwayListener` because it does not have any element.
    },
  }));

  describe('prop: onClose', () => {
    it('should be call when clicking away', () => {
      const handleClose = spy();
      render(<Snackbar open onClose={handleClose} message="message" />);

      const event = new window.Event('click', { bubbles: true, cancelable: true });
      document.body.dispatchEvent(event);

      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0]).to.deep.equal([event, 'clickaway']);
    });

    it('should be called when pressing Escape', () => {
      const handleClose = spy();
      render(<Snackbar open onClose={handleClose} message="message" />);

      expect(fireEvent.keyDown(document.body, { key: 'Escape' })).to.equal(true);
      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0][1]).to.deep.equal('escapeKeyDown');
    });

    it('can limit which Snackbars are closed when pressing Escape', () => {
      const handleCloseA = spy((event) => event.preventDefault());
      const handleCloseB = spy();
      render(
        <React.Fragment>
          <Snackbar open onClose={handleCloseA} message="messageA" />
          <Snackbar open onClose={handleCloseB} message="messageB" />
        </React.Fragment>,
      );

      fireEvent.keyDown(document.body, { key: 'Escape' });

      expect(handleCloseA.callCount).to.equal(1);
      expect(handleCloseB.callCount).to.equal(0);
    });
  });

  describe('Consecutive messages', () => {
    it('should support synchronous onExited callback', () => {
      const messageCount = 2;

      const onClose = spy();
      const onExited = spy();
      const duration = 250;

      let setSnackbarOpen;
      function Test() {
        const [open, setOpen] = React.useState(false);
        // TODO: uncomment once we enable eslint-plugin-react-compiler // eslint-disable-next-line react-compiler/react-compiler
        setSnackbarOpen = setOpen;

        function handleClose() {
          setOpen(false);
          onClose();
        }

        function handleExited() {
          onExited();
          if (onExited.callCount < messageCount) {
            setOpen(true);
          }
        }

        return (
          <Snackbar
            open={open}
            onClose={handleClose}
            slotProps={{ transition: { onExited: handleExited } }}
            message="message"
            autoHideDuration={duration}
            transitionDuration={duration / 2}
          />
        );
      }
      render(
        <Test
          onClose={onClose}
          onExited={onExited}
          message="message"
          autoHideDuration={duration}
          transitionDuration={duration / 2}
        />,
      );

      expect(onClose.callCount).to.equal(0);
      expect(onExited.callCount).to.equal(0);

      act(() => {
        setSnackbarOpen(true);
      });
      clock.tick(duration);

      expect(onClose.callCount).to.equal(1);
      expect(onExited.callCount).to.equal(0);

      clock.tick(duration / 2);

      expect(onClose.callCount).to.equal(1);
      expect(onExited.callCount).to.equal(1);

      clock.tick(duration);

      expect(onClose.callCount).to.equal(messageCount);
      expect(onExited.callCount).to.equal(1);

      clock.tick(duration / 2);

      expect(onClose.callCount).to.equal(messageCount);
      expect(onExited.callCount).to.equal(messageCount);
    });
  });

  describe('reduced motion', () => {
    it('still opens through transition slot props when reduced motion is always', () => {
      const handleEnter = spy();
      const theme = createTheme({
        motion: {
          reducedMotion: 'always',
        },
      });

      function Test(props) {
        return (
          <ThemeProvider theme={theme}>
            <Snackbar
              message="message"
              slotProps={{ transition: { onEnter: handleEnter } }}
              {...props}
            />
          </ThemeProvider>
        );
      }

      const { setProps } = render(<Test open={false} />);

      setProps({ open: true });

      expect(handleEnter.callCount).to.be.greaterThan(0);
      expect(screen.getByText('message')).not.to.equal(null);
    });
  });

  describe('prop: autoHideDuration', () => {
    it('should call onClose when the timer is done', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;
      const { setProps } = render(
        <Snackbar
          open={false}
          onClose={handleClose}
          message="message"
          autoHideDuration={autoHideDuration}
        />,
      );

      setProps({ open: true });

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration);

      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
    });

    it('calls onClose at timeout even if the prop changes', () => {
      const handleClose1 = spy();
      const handleClose2 = spy();
      const autoHideDuration = 2e3;
      const { setProps } = render(
        <Snackbar
          open={false}
          onClose={handleClose1}
          message="message"
          autoHideDuration={autoHideDuration}
        />,
      );

      setProps({ open: true });
      clock.tick(autoHideDuration / 2);
      setProps({ open: true, onClose: handleClose2 });
      clock.tick(autoHideDuration / 2);

      expect(handleClose1.callCount).to.equal(0);
      expect(handleClose2.callCount).to.equal(1);
    });

    it('should not call onClose when the autoHideDuration is reset', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;
      const { setProps } = render(
        <Snackbar
          open={false}
          onClose={handleClose}
          message="message"
          autoHideDuration={autoHideDuration}
        />,
      );

      setProps({ open: true });

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration / 2);
      setProps({ autoHideDuration: undefined });
      clock.tick(autoHideDuration / 2);

      expect(handleClose.callCount).to.equal(0);
    });

    it('should not call onClose if autoHideDuration is undefined', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;
      render(
        <Snackbar open onClose={handleClose} message="message" autoHideDuration={undefined} />,
      );

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration);

      expect(handleClose.callCount).to.equal(0);
    });

    it('should not call onClose if autoHideDuration is null', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;

      render(<Snackbar open onClose={handleClose} message="message" autoHideDuration={null} />);

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration);

      expect(handleClose.callCount).to.equal(0);
    });

    it('should not call onClose when closed', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;

      const { setProps } = render(
        <Snackbar
          open
          onClose={handleClose}
          message="message"
          autoHideDuration={autoHideDuration}
        />,
      );

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration / 2);
      setProps({ open: false });
      clock.tick(autoHideDuration / 2);

      expect(handleClose.callCount).to.equal(0);
    });
  });

  [
    {
      type: 'mouse',
      enter: (container) => fireEvent.mouseEnter(container.querySelector('button')),
      leave: (container) => fireEvent.mouseLeave(container.querySelector('button')),
    },
    {
      type: 'keyboard',
      enter: (container) => act(() => container.querySelector('button').focus()),
      leave: (container) => act(() => container.querySelector('button').blur()),
    },
  ].forEach((userInteraction) => {
    describe(`interacting with ${userInteraction.type}`, () => {
      it('should be able to interrupt the timer', () => {
        const handleMouseEnter = spy();
        const handleMouseLeave = spy();
        const handleBlur = spy();
        const handleFocus = spy();
        const handleClose = spy();
        const autoHideDuration = 2e3;

        const { container } = render(
          <Snackbar
            action={<button>undo</button>}
            open
            onBlur={handleBlur}
            onFocus={handleFocus}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClose={handleClose}
            message="message"
            autoHideDuration={autoHideDuration}
          />,
        );

        expect(handleClose.callCount).to.equal(0);

        clock.tick(autoHideDuration / 2);
        userInteraction.enter(container.querySelector('div'));

        if (userInteraction.type === 'keyboard') {
          expect(handleFocus.callCount).to.equal(1);
        } else {
          expect(handleMouseEnter.callCount).to.equal(1);
        }

        clock.tick(autoHideDuration / 2);
        userInteraction.leave(container.querySelector('div'));

        if (userInteraction.type === 'keyboard') {
          expect(handleBlur.callCount).to.equal(1);
        } else {
          expect(handleMouseLeave.callCount).to.equal(1);
        }
        expect(handleClose.callCount).to.equal(0);

        clock.tick(2e3);

        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
      });

      it('should not call onClose with not timeout after user interaction', () => {
        const handleClose = spy();
        const autoHideDuration = 2e3;
        const resumeHideDuration = 3e3;

        const { container } = render(
          <Snackbar
            action={<button>undo</button>}
            open
            onClose={handleClose}
            message="message"
            autoHideDuration={autoHideDuration}
            resumeHideDuration={resumeHideDuration}
          />,
        );

        expect(handleClose.callCount).to.equal(0);

        clock.tick(autoHideDuration / 2);
        userInteraction.enter(container.querySelector('div'));
        clock.tick(autoHideDuration / 2);
        userInteraction.leave(container.querySelector('div'));

        expect(handleClose.callCount).to.equal(0);

        clock.tick(2e3);

        expect(handleClose.callCount).to.equal(0);
      });

      it('should call onClose when timer done after user interaction', () => {
        const handleClose = spy();
        const autoHideDuration = 2e3;
        const resumeHideDuration = 3e3;

        const { container } = render(
          <Snackbar
            action={<button>undo</button>}
            open
            onClose={handleClose}
            message="message"
            autoHideDuration={autoHideDuration}
            resumeHideDuration={resumeHideDuration}
          />,
        );

        expect(handleClose.callCount).to.equal(0);

        clock.tick(autoHideDuration / 2);
        userInteraction.enter(container.querySelector('div'));
        clock.tick(autoHideDuration / 2);
        userInteraction.leave(container.querySelector('div'));

        expect(handleClose.callCount).to.equal(0);

        clock.tick(resumeHideDuration);

        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
      });

      it('should call onClose immediately after user interaction when 0', () => {
        const handleClose = spy();
        const autoHideDuration = 6e3;
        const resumeHideDuration = 0;
        const { setProps, container } = render(
          <Snackbar
            action={<button>undo</button>}
            open
            onClose={handleClose}
            message="message"
            autoHideDuration={autoHideDuration}
            resumeHideDuration={resumeHideDuration}
          />,
        );

        setProps({ open: true });

        expect(handleClose.callCount).to.equal(0);

        userInteraction.enter(container.querySelector('div'));
        clock.tick(100);
        userInteraction.leave(container.querySelector('div'));
        clock.tick(resumeHideDuration);

        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
      });
    });
  });

  describe('prop: disableWindowBlurListener', () => {
    it('should pause auto hide when not disabled and window lost focus', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;
      render(
        <Snackbar
          open
          onClose={handleClose}
          message="message"
          autoHideDuration={autoHideDuration}
          disableWindowBlurListener={false}
        />,
      );

      act(() => {
        const bEvent = new window.Event('blur', {
          bubbles: false,
          cancelable: false,
        });
        window.dispatchEvent(bEvent);
      });

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration);

      expect(handleClose.callCount).to.equal(0);

      act(() => {
        const fEvent = new window.Event('focus', {
          bubbles: false,
          cancelable: false,
        });
        window.dispatchEvent(fEvent);
      });

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration);

      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
    });

    it('should not pause auto hide when disabled and window lost focus', () => {
      const handleClose = spy();
      const autoHideDuration = 2e3;
      render(
        <Snackbar
          open
          onClose={handleClose}
          message="message"
          autoHideDuration={autoHideDuration}
          disableWindowBlurListener
        />,
      );

      act(() => {
        const event = new window.Event('blur', { bubbles: false, cancelable: false });
        window.dispatchEvent(event);
      });

      expect(handleClose.callCount).to.equal(0);

      clock.tick(autoHideDuration);

      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
    });
  });

  describe('prop: open', () => {
    it('should not render anything when closed', () => {
      const { container } = render(<Snackbar open={false} message="Hello, World!" />);
      expect(container).to.have.text('');
    });

    it('should be able show it after mounted', () => {
      const { container, setProps } = render(<Snackbar open={false} message="Hello, World!" />);
      expect(container).to.have.text('');
      setProps({ open: true });
      expect(container).to.have.text('Hello, World!');
    });
  });

  describe('prop: children', () => {
    it('should render the children', () => {
      const nodeRef = React.createRef();
      const children = <div ref={nodeRef} />;
      const { container } = render(<Snackbar open>{children}</Snackbar>);
      expect(container).to.contain(nodeRef.current);
    });
  });

  describe('prop: slots.transition', () => {
    it('should use a Grow by default', () => {
      const childRef = React.createRef();
      render(
        <Snackbar open message="message">
          <div ref={childRef} />
        </Snackbar>,
      );
      expect(childRef.current.style.transform).to.contain('scale');
    });

    it('accepts a different component that handles the transition', () => {
      const transitionRef = React.createRef();
      function Transition() {
        return <div className="cloned-element-class" ref={transitionRef} />;
      }
      const { container } = render(<Snackbar open slots={{ transition: Transition }} />);
      expect(container).to.contain(transitionRef.current);
    });
  });

  describe('prop: transitionDuration', () => {
    it.skipIf(isJsdom())('should render the default theme values by default', function test() {
      const theme = createTheme();
      const enteringScreenDurationInSeconds = theme.transitions.duration.enteringScreen / 1000;

      render(
        <Snackbar open message="Hello, World!">
          <div data-testid="child">Foo</div>
        </Snackbar>,
      );

      const child = screen.getByTestId('child');
      expect(child).toHaveComputedStyle({
        transitionDuration: `${enteringScreenDurationInSeconds}s, 0.15s`,
      });
    });

    it.skipIf(isJsdom())('should render the custom theme values', function test() {
      const theme = createTheme({
        transitions: {
          duration: {
            enteringScreen: 1,
          },
        },
      });

      render(
        <ThemeProvider theme={theme}>
          <Snackbar open message="Hello, World!">
            <div data-testid="child">Foo</div>
          </Snackbar>
        </ThemeProvider>,
      );

      const child = screen.getByTestId('child');
      expect(child).toHaveComputedStyle({ transitionDuration: '0.001s, 0.001s' });
    });

    it.skipIf(isJsdom())('should render the values provided via prop', function test() {
      render(
        <Snackbar open message="Hello, World!" transitionDuration={1}>
          <div data-testid="child">Foo</div>
        </Snackbar>,
      );

      const child = screen.getByTestId('child');
      expect(child).toHaveComputedStyle({ transitionDuration: '0.001s, 0.001s' });
    });
  });

  it('should skip default clickAway behavior when defaultMuiPrevented is true', () => {
    const handleClose = spy();
    render(
      <Snackbar
        open
        onClose={handleClose}
        message="message"
        slotProps={{
          clickAwayListener: {
            onClickAway: (event) => {
              event.defaultMuiPrevented = true;
            },
          },
        }}
      />,
    );

    const event = new window.Event('click', { bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);

    expect(handleClose.callCount).to.equal(0);
  });

  describe('WCAG 2.2 conformance', () => {
    const AUTO_HIDE_DURATION = 6000;
    const dispatchWindowEvent = (type) => {
      act(() => {
        window.dispatchEvent(new window.Event(type, { bubbles: false, cancelable: false }));
      });
    };

    it('1.3.1 Info and Relationships: the message and the action are in one alert', () => {
      render(
        <Snackbar open message="Note archived" action={<button type="button">Undo</button>} />,
      );

      const alert = screen.getByRole('alert');
      expect(within(alert).getByText('Note archived')).not.to.equal(null);
      expect(within(alert).getByRole('button', { name: 'Undo' })).not.to.equal(null);
    });

    describe.skipIf(isJsdom())('1.4.3 Contrast (Minimum)', () => {
      ['light', 'dark'].forEach((mode) => {
        it(`the message and an action that inherits its color are at least 4.5:1 in ${mode} mode`, () => {
          render(
            <ThemeProvider theme={createTheme({ palette: { mode } })}>
              <Snackbar
                open
                message="Note archived"
                action={
                  <Button color="inherit" size="small">
                    Undo
                  </Button>
                }
              />
            </ThemeProvider>,
          );

          const alert = screen.getByRole('alert');
          const { color, backgroundColor } = window.getComputedStyle(alert);
          const actionColor = window.getComputedStyle(screen.getByRole('button')).color;

          expect(contrastRatio(color, backgroundColor)).to.be.at.least(
            WCAG_MINIMUM_RATIO.normalText,
          );
          expect(contrastRatio(actionColor, backgroundColor)).to.be.at.least(
            WCAG_MINIMUM_RATIO.normalText,
          );
        });

        // The surface inverts the page colors, so the `main` colors of the default theme
        // are too dark on it in light mode and too light on it in dark mode.
        // When this fails, update the 1.4.3 notes in Snackbar/accessibility.md.
        it(`an action with the primary or secondary color is below 4.5:1 in ${mode} mode (author color)`, () => {
          const theme = createTheme({ palette: { mode } });
          render(
            <ThemeProvider theme={theme}>
              <Snackbar open message="Note archived" />
            </ThemeProvider>,
          );

          const { backgroundColor } = window.getComputedStyle(screen.getByRole('alert'));
          ['primary', 'secondary'].forEach((color) => {
            expect(contrastRatio(theme.palette[color].main, backgroundColor)).to.be.below(
              WCAG_MINIMUM_RATIO.normalText,
            );
          });
        });
      });
    });

    describe('2.1.1 Keyboard', () => {
      it('Escape closes the Snackbar while the focus is outside it', () => {
        const handleClose = spy();
        render(
          <React.Fragment>
            <button type="button">Outside</button>
            <Snackbar open onClose={handleClose} message="Note archived" />
          </React.Fragment>,
        );
        const outside = screen.getByRole('button', { name: 'Outside' });
        act(() => {
          outside.focus();
        });

        fireEvent.keyDown(outside, { key: 'Escape' });

        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0][1]).to.equal('escapeKeyDown');
        expect(outside).toHaveFocus();
      });

      it('Escape closes the Snackbar while the focus is on its action', () => {
        const handleClose = spy();
        render(
          <Snackbar
            open
            onClose={handleClose}
            message="Note archived"
            action={<button type="button">Undo</button>}
          />,
        );
        const action = screen.getByRole('button', { name: 'Undo' });
        act(() => {
          action.focus();
        });

        fireEvent.keyDown(action, { key: 'Escape' });

        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0][1]).to.equal('escapeKeyDown');
      });
    });

    it('2.1.2 No Keyboard Trap, 2.4.3 Focus Order: the action is a tab stop at the DOM position of the Snackbar', async () => {
      clock.restore();
      // The local `render` advances the fake clock, so use the renderer directly.
      const { user } = clientRender(
        <React.Fragment>
          <button type="button">Before</button>
          <Snackbar open message="Note archived" action={<button type="button">Undo</button>} />
          <button type="button">After</button>
        </React.Fragment>,
      );

      await user.tab();
      expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
    });

    describe('2.2.1 Timing Adjustable', () => {
      function renderTimed(props) {
        const handleClose = spy();
        render(
          <React.Fragment>
            <button type="button">Outside</button>
            <Snackbar
              open
              onClose={handleClose}
              message="Note archived"
              action={<button type="button">Undo</button>}
              autoHideDuration={AUTO_HIDE_DURATION}
              {...props}
            />
          </React.Fragment>,
        );
        return { handleClose, action: screen.getByRole('button', { name: 'Undo' }) };
      }

      it('sets no time limit by default', () => {
        const { handleClose } = renderTimed({ autoHideDuration: undefined });

        clock.tick(60 * 60 * 1000);

        expect(handleClose.callCount).to.equal(0);
      });

      it('stops the timer while the pointer is on the Snackbar', () => {
        const { handleClose, action } = renderTimed();

        fireEvent.mouseEnter(action);
        clock.tick(10 * AUTO_HIDE_DURATION);

        expect(handleClose.callCount).to.equal(0);
      });

      it('stops the timer while the focus is in the Snackbar', () => {
        const { handleClose, action } = renderTimed();

        act(() => {
          action.focus();
        });
        clock.tick(10 * AUTO_HIDE_DURATION);

        expect(handleClose.callCount).to.equal(0);
      });

      it('stops the timer while the window does not have the focus', () => {
        const { handleClose } = renderTimed();

        dispatchWindowEvent('blur');
        clock.tick(10 * AUTO_HIDE_DURATION);

        expect(handleClose.callCount).to.equal(0);
      });

      it('starts a timer of half the duration when the focus leaves the Snackbar', () => {
        const { handleClose, action } = renderTimed();

        act(() => {
          action.focus();
        });
        act(() => {
          action.blur();
        });
        clock.tick(AUTO_HIDE_DURATION / 2 - 1);
        expect(handleClose.callCount).to.equal(0);

        clock.tick(1);
        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
      });

      it('uses resumeHideDuration when the pointer leaves the Snackbar', () => {
        const { handleClose, action } = renderTimed({ resumeHideDuration: 10000 });

        fireEvent.mouseEnter(action);
        fireEvent.mouseLeave(action);
        clock.tick(9999);
        expect(handleClose.callCount).to.equal(0);

        clock.tick(1);
        expect(handleClose.callCount).to.equal(1);
      });

      // When this fails, keyboard users get more time to reach the Snackbar:
      // update Snackbar/accessibility.md and knownGaps.json.
      it('does not stop the timer while a keyboard user moves toward the Snackbar (documented gap)', () => {
        const { handleClose } = renderTimed();
        const outside = screen.getByRole('button', { name: 'Outside' });
        act(() => {
          outside.focus();
        });

        clock.tick(AUTO_HIDE_DURATION / 2);
        fireEvent.keyDown(outside, { key: 'Tab' });
        clock.tick(AUTO_HIDE_DURATION / 2);

        expect(handleClose.callCount).to.equal(1);
        expect(handleClose.args[0]).to.deep.equal([null, 'timeout']);
      });
    });

    describe('2.4.3 Focus Order', () => {
      it('does not move the focus when the Snackbar opens', () => {
        function Test(props) {
          return (
            <React.Fragment>
              <button type="button">Archive</button>
              <Snackbar
                message="Note archived"
                action={<button type="button">Undo</button>}
                {...props}
              />
            </React.Fragment>
          );
        }
        const { setProps } = render(<Test open={false} />);
        const trigger = screen.getByRole('button', { name: 'Archive' });
        act(() => {
          trigger.focus();
        });

        setProps({ open: true });

        expect(screen.getByRole('alert')).not.to.equal(null);
        expect(trigger).toHaveFocus();
      });

      // When this fails, the Snackbar moves the focus to an element when it closes:
      // update Snackbar/accessibility.md and knownGaps.json.
      it('the focus moves to the page body when the focused action closes the Snackbar (documented gap)', () => {
        function Test() {
          const [open, setOpen] = React.useState(true);
          return (
            <React.Fragment>
              <button type="button">Archive</button>
              <Snackbar
                open={open}
                transitionDuration={0}
                message="Note archived"
                action={
                  <button type="button" onClick={() => setOpen(false)}>
                    Undo
                  </button>
                }
              />
            </React.Fragment>
          );
        }
        render(<Test />);
        const action = screen.getByRole('button', { name: 'Undo' });
        act(() => {
          action.focus();
        });

        fireEvent.click(action);
        clock.tick(0);

        expect(screen.queryByRole('alert')).to.equal(null);
        expect(document.body).toHaveFocus();
      });
    });

    it('2.5.2 Pointer Cancellation: a press outside the Snackbar closes it on the release, not on the press', () => {
      const handleClose = spy();
      render(<Snackbar open onClose={handleClose} message="Note archived" />);

      fireEvent.mouseDown(document.body);
      fireEvent.touchStart(document.body);
      expect(handleClose.callCount).to.equal(0);

      fireEvent.click(document.body);
      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0][1]).to.equal('clickaway');
    });

    it('3.2.1 On Focus: focus on the action does not close the Snackbar and stays on the action', () => {
      const handleClose = spy();
      render(
        <Snackbar
          open
          onClose={handleClose}
          message="Note archived"
          action={<button type="button">Undo</button>}
          autoHideDuration={AUTO_HIDE_DURATION}
        />,
      );
      const action = screen.getByRole('button', { name: 'Undo' });

      act(() => {
        action.focus();
      });

      expect(handleClose.callCount).to.equal(0);
      expect(action).toHaveFocus();
      expect(screen.getByRole('alert')).not.to.equal(null);
    });

    describe('4.1.2 Name, Role, Value', () => {
      it('gives the content the alert role, and removes the role of the root', () => {
        const { container } = render(<Snackbar open message="Note archived" />);

        expect(container.querySelector(`.${classes.root}`)).to.have.attribute('role', 'none');
        expect(screen.getByRole('alert')).to.have.class(snackbarContentClasses.root);
      });

      it('accepts another role on the content slot', () => {
        render(<Snackbar open message="Draft saved" slotProps={{ content: { role: 'status' } }} />);

        expect(screen.getByRole('status')).to.have.text('Draft saved');
        expect(screen.queryByRole('alert')).to.equal(null);
      });
    });

    describe('4.1.3 Status Messages', () => {
      it('adds the message in an alert when the Snackbar opens, and does not move the focus', () => {
        function Test(props) {
          return (
            <React.Fragment>
              <button type="button">Archive</button>
              <Snackbar message="Note archived" {...props} />
            </React.Fragment>
          );
        }
        const { setProps } = render(<Test open={false} />);
        const trigger = screen.getByRole('button', { name: 'Archive' });
        act(() => {
          trigger.focus();
        });
        expect(screen.queryByRole('alert')).to.equal(null);

        setProps({ open: true });

        expect(screen.getByRole('alert')).to.have.text('Note archived');
        expect(trigger).toHaveFocus();
      });

      it('an Alert child is the only live region', () => {
        render(
          <Snackbar open>
            <Alert severity="success">The payment is complete.</Alert>
          </Snackbar>,
        );

        expect(screen.getAllByRole('alert')).to.have.length(1);
        expect(screen.getByRole('alert')).to.have.text('The payment is complete.');
      });

      it('adds no role to a custom child, so the author must set one', () => {
        render(
          <Snackbar open>
            <div data-testid="custom-child">Note archived</div>
          </Snackbar>,
        );

        expect(screen.queryByRole('alert')).to.equal(null);
        expect(screen.getByTestId('custom-child')).not.to.have.attribute('role');
      });
    });
  });
});
