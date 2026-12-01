import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { spy } from 'sinon';
import {
  createRenderer,
  act,
  fireEvent,
  screen,
  flushEffects,
  isJsdom,
  reactMajor,
} from '@mui/internal-test-utils';
import Icon from '@mui/material/Icon';
import SpeedDial, { speedDialClasses as classes } from '@mui/material/SpeedDial';
import SpeedDialAction, { speedDialActionClasses } from '@mui/material/SpeedDialAction';
import { tooltipClasses } from '@mui/material/Tooltip';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';

describe('<SpeedDial />', () => {
  const { clock, render, renderToString } = createRenderer({ clock: 'fake' });

  const icon = <Icon>font_icon</Icon>;
  function FakeAction() {
    return <div />;
  }
  const defaultProps = {
    open: true,
    icon,
    ariaLabel: 'mySpeedDial',
  };

  describeConformance(<SpeedDial {...defaultProps} />, () => ({
    classes,
    inheritComponent: 'div',
    render,
    refInstanceof: window.HTMLDivElement,
    muiName: 'MuiSpeedDial',
    testVariantProps: { direction: 'right' },
    slots: { transition: { testWithElement: null }, root: { expectedClassName: classes.root } },
    skip: [
      'componentProp', // react-transition-group issue
    ],
  }));

  it('should render a Fade transition', () => {
    const { container } = render(
      <SpeedDial {...defaultProps}>
        <FakeAction />
      </SpeedDial>,
    );

    expect(container.firstChild.tagName).to.equal('DIV');
  });

  it('should render a Fab', () => {
    render(
      <SpeedDial {...defaultProps}>
        <FakeAction />
      </SpeedDial>,
    );

    expect(screen.getByRole('button', { expanded: true })).not.to.equal(null);
  });

  it('should render with a null child', () => {
    render(
      <SpeedDial {...defaultProps}>
        <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'One' } }} />
        {null}
        <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'Three' } }} />
      </SpeedDial>,
    );

    expect(screen.getByRole('menu').children).to.have.lengthOf(2);
    expect(screen.getAllByRole('menuitem')).to.have.lengthOf(2);
  });

  it('should preserve object refs passed to action fab slots', () => {
    const actionRef = React.createRef();

    render(
      <SpeedDial {...defaultProps}>
        <SpeedDialAction
          icon={icon}
          slotProps={{ fab: { ref: actionRef }, tooltip: { title: 'Action' } }}
        />
      </SpeedDial>,
    );

    expect(actionRef.current).to.equal(screen.getByRole('menuitem'));
  });

  it('should apply function-form action fab slot props with the ownerState of the action', () => {
    const actionRef = React.createRef();

    render(
      <SpeedDial {...defaultProps}>
        <SpeedDialAction
          icon={icon}
          slotProps={{
            fab: (ownerState) => ({
              ref: actionRef,
              'data-open': ownerState.open,
              'data-tooltip-placement': ownerState.tooltipPlacement,
            }),
            tooltip: { title: 'Action' },
          }}
        />
      </SpeedDial>,
    );

    const action = screen.getByRole('menuitem');
    expect(action).to.have.attribute('data-open', 'true');
    expect(action).to.have.attribute('data-tooltip-placement', 'left');
    expect(actionRef.current).to.equal(action);
  });

  it('should navigate with arrow keys to actions with function-form fab slot props', async () => {
    clock.restore();
    const actionRefs = [React.createRef(), React.createRef()];

    const { user } = render(
      <SpeedDial {...defaultProps}>
        {actionRefs.map((actionRef, index) => (
          <SpeedDialAction
            key={index}
            icon={icon}
            slotProps={{ fab: () => ({ ref: actionRef }), tooltip: { title: `action${index}` } }}
          />
        ))}
      </SpeedDial>,
    );

    const fab = screen.getByRole('button');
    await act(async () => {
      fab.focus();
    });

    await user.keyboard('{ArrowUp}');
    expect(actionRefs[0].current).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(actionRefs[1].current).toHaveFocus();

    await flushEffects();
  });

  it('should pass the open prop to its children', () => {
    const actionClasses = { fabClosed: 'is-closed' };

    render(
      <SpeedDial {...defaultProps}>
        <SpeedDialAction
          classes={actionClasses}
          icon={icon}
          slotProps={{ tooltip: { title: 'SpeedDialAction1' } }}
        />
        <SpeedDialAction
          classes={actionClasses}
          icon={icon}
          slotProps={{ tooltip: { title: 'SpeedDialAction2' } }}
        />
      </SpeedDial>,
    );

    const actions = screen.getAllByRole('menuitem');
    expect(actions).to.have.lengthOf(2);
    expect(actions.map((element) => element.className)).not.to.contain('is-closed');
  });

  it('should reset the state of the tooltip when the speed dial is closed while it is open', () => {
    render(
      <SpeedDial icon={icon} ariaLabel="mySpeedDial">
        <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'SpeedDialAction1' } }} />
        <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'SpeedDialAction2' } }} />
      </SpeedDial>,
    );

    const fab = screen.getByRole('button');
    const actions = screen.getAllByRole('menuitem');

    fireEvent.mouseEnter(fab);
    clock.runAll();
    expect(fab).to.have.attribute('aria-expanded', 'true');

    fireEvent.mouseOver(actions[0]);
    clock.runAll();
    expect(screen.queryByRole('tooltip')).not.to.equal(null);

    fireEvent.mouseLeave(actions[0]);
    clock.runAll();
    expect(fab).to.have.attribute('aria-expanded', 'false');

    fireEvent.mouseEnter(fab);
    clock.runAll();
    expect(screen.queryByRole('tooltip')).to.equal(null);
    expect(fab).to.have.attribute('aria-expanded', 'true');
  });

  describe('prop: onKeyDown', () => {
    it('should be called when a key is pressed', async () => {
      const handleKeyDown = spy();

      render(
        <SpeedDial {...defaultProps} onKeyDown={handleKeyDown}>
          <FakeAction />
        </SpeedDial>,
      );

      const buttonWrapper = screen.getByRole('button', { expanded: true });

      fireEvent.keyDown(document.body, { key: 'TAB' });

      await act(async () => {
        buttonWrapper.focus();
      });

      fireEvent.keyDown(buttonWrapper, { key: ' ' });

      expect(handleKeyDown.callCount).to.equal(1);
      expect(handleKeyDown.args[0][0]).to.have.property('key', ' ');

      await flushEffects();
    });
  });

  describe('prop: direction', () => {
    [
      ['up', 'directionUp'],
      ['down', 'directionDown'],
      ['left', 'directionLeft'],
      ['right', 'directionRight'],
    ].forEach(([direction, className]) => {
      it(`should place actions in the correct position when direction=${direction}`, () => {
        render(
          <SpeedDial {...defaultProps} direction={direction.toLowerCase()}>
            <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'action1' } }} />
            <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'action2' } }} />
          </SpeedDial>,
        );

        expect(screen.getByRole('none')).to.have.class(classes[className]);
      });
    });

    [
      ['up', 'tooltipPlacementLeft'],
      ['down', 'tooltipPlacementLeft'],
      ['left', 'tooltipPlacementTop'],
      ['right', 'tooltipPlacementTop'],
    ].forEach(([direction, className]) => {
      it(`should place the tooltip in the correct position when direction=${direction}`, () => {
        render(
          <SpeedDial {...defaultProps} open direction={direction.toLowerCase()}>
            <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'action1' } }} />
            <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'action2' } }} />
          </SpeedDial>,
        );

        const actions = screen.getAllByRole('menuitem');
        fireEvent.mouseOver(actions[0]);
        clock.runAll();
        expect(screen.getByRole('tooltip').firstChild).to.have.class(tooltipClasses[className]);
      });

      it(`should place the persistent tooltip in the correct position when direction=${direction}`, () => {
        const { container } = render(
          <SpeedDial {...defaultProps} direction={direction}>
            <SpeedDialAction
              icon={icon}
              slotProps={{ tooltip: { open: true, title: 'action1' } }}
            />
          </SpeedDial>,
        );

        expect(container.querySelector(`.${speedDialActionClasses.staticTooltip}`)).to.have.class(
          speedDialActionClasses[className],
        );
      });
    });
  });

  describe('keyboard', () => {
    it('should open the speed dial and move to the first action without closing', async () => {
      const handleOpen = spy();

      render(
        <SpeedDial ariaLabel="mySpeedDial" onOpen={handleOpen}>
          <SpeedDialAction slotProps={{ tooltip: { title: 'action1' } }} />
          <SpeedDialAction slotProps={{ tooltip: { title: 'action2' } }} />
        </SpeedDial>,
      );

      const fab = screen.getByRole('button');
      await act(async () => {
        fab.focus();
      });
      clock.tick();

      expect(handleOpen.callCount).to.equal(1);
      const actions = screen.getAllByRole('menuitem');
      expect(actions.length).to.equal(2);
      fireEvent.keyDown(fab, { key: 'ArrowUp' });
      expect(document.activeElement).to.equal(actions[0]);
      expect(fab).to.have.attribute('aria-expanded', 'true');

      await flushEffects();
    });

    // JSDOM doesn't support :focus-visible
    it.skipIf(isJsdom())(
      '2.1.1 Keyboard, 4.1.2 Name, Role, Value: closes tooltips and returns focus on Escape',
      async function test() {
        const handleOpen = spy();

        render(
          <SpeedDial ariaLabel="mySpeedDial" onOpen={handleOpen}>
            <SpeedDialAction slotProps={{ tooltip: { title: 'action1' } }} />
            <SpeedDialAction slotProps={{ tooltip: { title: 'action2' } }} />
          </SpeedDial>,
        );

        const fab = screen.getByRole('button');
        const actions = screen.getAllByRole('menuitem');

        await act(async () => {
          fab.focus();
        });
        clock.runAll();

        expect(fab).to.have.attribute('aria-expanded', 'true');

        fireEvent.keyDown(fab, { key: 'ArrowUp' });
        clock.runAll();
        expect(screen.queryByRole('tooltip')).not.to.equal(null);

        fireEvent.keyDown(actions[0], { key: 'Escape' });

        clock.runAll();

        expect(screen.queryByRole('tooltip')).to.equal(null);
        expect(fab).to.have.attribute('aria-expanded', 'false');
        expect(fab).toHaveFocus();

        clock.runAll();

        expect(screen.queryByRole('tooltip')).to.equal(null);
        expect(fab).to.have.attribute('aria-expanded', 'false');
        expect(fab).toHaveFocus();

        await flushEffects();
      },
    );
  });

  describe('2.1.1 Keyboard: dial focus', () => {
    let actionButtons;
    let fabButton;

    function NoTransition(props) {
      const { children, in: inProp } = props;

      if (!inProp) {
        return null;
      }
      return children;
    }

    const renderSpeedDial = async (direction = 'up', actionCount = 4) => {
      actionButtons = [];
      fabButton = undefined;

      render(
        <SpeedDial
          ariaLabel={`${direction}-actions-${actionCount}`}
          FabProps={{
            ref: (element) => {
              fabButton = element;
            },
          }}
          open
          direction={direction}
          slots={{ transition: NoTransition }}
        >
          {Array.from({ length: actionCount }, (_, index) => (
            <SpeedDialAction
              key={index}
              slotProps={{
                fab: {
                  ref: (element) => {
                    actionButtons[index] = element;
                  },
                },
                tooltip: { title: `action${index}` },
              }}
              icon={icon}
            />
          ))}
        </SpeedDial>,
      );
      await act(async () => {
        fabButton.focus();
      });

      return screen;
    };

    /**
     *
     * @param actionIndex
     * @returns the button of the nth SpeedDialAction or the Fab if -1
     */
    const getActionButton = (actionIndex) => {
      if (actionIndex === -1) {
        return fabButton;
      }
      return actionButtons[actionIndex];
    };
    /**
     * @returns true if the button of the nth action is focused
     */
    const isActionFocused = (index) => {
      const expectedFocusedElement = index === -1 ? fabButton : actionButtons[index];
      return expectedFocusedElement === document.activeElement;
    };

    it('displays the actions on focus gain', async () => {
      await renderSpeedDial();
      expect(screen.getAllByRole('menuitem')).to.have.lengthOf(4);
      expect(fabButton).to.have.attribute('aria-expanded', 'true');
    });

    it('considers arrow keys with the same initial orientation', async () => {
      await renderSpeedDial();
      fireEvent.keyDown(fabButton, { key: 'left' });
      expect(isActionFocused(0)).to.equal(true);
      fireEvent.keyDown(getActionButton(0), { key: 'up' });
      expect(isActionFocused(0)).to.equal(true);
      fireEvent.keyDown(getActionButton(0), { key: 'left' });
      expect(isActionFocused(1)).to.equal(true);
      fireEvent.keyDown(getActionButton(1), { key: 'right' });
      expect(isActionFocused(0)).to.equal(true);

      await flushEffects();
    });

    describe('actions navigation', () => {
      /**
       * tests a combination of arrow keys on a focused SpeedDial
       */
      const itTestCombination = (dialDirection, keys, expected) => {
        it(`start dir ${dialDirection} with keys ${keys.join(',')}`, async () => {
          const [firstKey, ...combination] = keys;
          const [firstFocusedAction, ...foci] = expected;

          await renderSpeedDial(dialDirection);

          fireEvent.keyDown(fabButton, { key: firstKey });
          expect(isActionFocused(firstFocusedAction)).to.equal(
            true,
            `focused action initial ${firstKey} should be ${firstFocusedAction}`,
          );

          for (let i = 0; i < combination.length; i += 1) {
            const arrowKey = combination[i];
            const previousFocusedAction = foci[i - 1] || firstFocusedAction;
            const expectedFocusedAction = foci[i];
            const combinationUntilNot = [firstKey, ...combination.slice(0, i + 1)];

            fireEvent.keyDown(getActionButton(previousFocusedAction), {
              key: arrowKey,
            });
            expect(isActionFocused(expectedFocusedAction)).to.equal(
              true,
              `focused action after ${combinationUntilNot.join(
                ',',
              )} should be ${expectedFocusedAction}`,
            );
          }

          await flushEffects();
        });
      };

      describe('considers the first arrow key press as forward navigation', () => {
        itTestCombination('up', ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown'], [0, 1, 2, 1]);
        itTestCombination('up', ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'], [0, 1, 2, 1]);

        itTestCombination(
          'right',
          ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft'],
          [0, 1, 2, 1],
        );
        itTestCombination(
          'right',
          ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'],
          [0, 1, 2, 1],
        );

        itTestCombination('down', ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'], [0, 1, 2, 1]);
        itTestCombination('down', ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown'], [0, 1, 2, 1]);

        itTestCombination(
          'left',
          ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'],
          [0, 1, 2, 1],
        );
        itTestCombination(
          'left',
          ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft'],
          [0, 1, 2, 1],
        );
      });

      describe('ignores array keys orthogonal to the direction', () => {
        itTestCombination('up', ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowUp'], [0, 0, 0, 1]);
        itTestCombination(
          'right',
          ['ArrowRight', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
          [0, 0, 0, 1],
        );
        itTestCombination(
          'down',
          ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowDown'],
          [0, 0, 0, 1],
        );
        itTestCombination('left', ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft'], [0, 0, 0, 1]);
      });

      describe('does not wrap around', () => {
        itTestCombination('up', ['ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowUp'], [0, -1, -1, 0]);
        itTestCombination(
          'right',
          ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'],
          [0, -1, -1, 0],
        );
        itTestCombination('down', ['ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowDown'], [0, -1, -1, 0]);
        itTestCombination(
          'left',
          ['ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowLeft'],
          [0, -1, -1, 0],
        );
      });
    });
  });

  describe('dial focus with slotProps.fab', () => {
    it('runs cleanup for a ref returned by a fab slot callback', () => {
      const registeredButtons = new Set();
      const buttonRef = (button) => {
        if (button) {
          registeredButtons.add(button);
          return () => {
            registeredButtons.delete(button);
          };
        }
        return undefined;
      };
      const { unmount } = render(
        <SpeedDial ariaLabel="actions" open>
          <SpeedDialAction slotProps={{ fab: () => ({ ref: buttonRef }) }} />
        </SpeedDial>,
      );

      expect(registeredButtons.has(screen.getByRole('menuitem'))).to.equal(true);

      unmount();

      expect(registeredButtons.size).to.equal(0);
    });

    let actionButtons;
    let fabButton;

    function NoTransition(props) {
      const { children, in: inProp } = props;

      if (!inProp) {
        return null;
      }
      return children;
    }

    const renderSpeedDial = async (direction = 'up', actionCount = 4) => {
      actionButtons = [];
      fabButton = undefined;

      render(
        <SpeedDial
          ariaLabel={`${direction}-actions-${actionCount}`}
          FabProps={{
            ref: (element) => {
              fabButton = element;
            },
          }}
          open
          direction={direction}
          slots={{ transition: NoTransition }}
        >
          {Array.from({ length: actionCount }, (_, index) => (
            <SpeedDialAction
              key={index}
              slotProps={{
                fab: {
                  ref: (element) => {
                    actionButtons[index] = element;
                  },
                },
                tooltip: { title: `action${index}` },
              }}
              icon={icon}
            />
          ))}
        </SpeedDial>,
      );
      await act(async () => {
        fabButton.focus();
      });
    };

    /**
     *
     * @param actionIndex
     * @returns the button of the nth SpeedDialAction or the Fab if -1
     */
    const getActionButton = (actionIndex) => {
      if (actionIndex === -1) {
        return fabButton;
      }
      return actionButtons[actionIndex];
    };
    /**
     * @returns true if the button of the nth action is focused
     */
    const isActionFocused = (index) => {
      const expectedFocusedElement = index === -1 ? fabButton : actionButtons[index];
      return expectedFocusedElement === document.activeElement;
    };

    it('displays the actions on focus gain', async () => {
      await renderSpeedDial();
      expect(screen.getAllByRole('menuitem')).to.have.lengthOf(4);
      expect(fabButton).to.have.attribute('aria-expanded', 'true');
    });

    it('considers arrow keys with the same initial orientation', async () => {
      await renderSpeedDial();
      fireEvent.keyDown(fabButton, { key: 'left' });
      expect(isActionFocused(0)).to.equal(true);
      fireEvent.keyDown(getActionButton(0), { key: 'up' });
      expect(isActionFocused(0)).to.equal(true);
      fireEvent.keyDown(getActionButton(0), { key: 'left' });
      expect(isActionFocused(1)).to.equal(true);
      fireEvent.keyDown(getActionButton(1), { key: 'right' });
      expect(isActionFocused(0)).to.equal(true);

      await flushEffects();
    });

    describe('actions navigation', () => {
      /**
       * tests a combination of arrow keys on a focused SpeedDial
       */
      const itTestCombination = (dialDirection, keys, expected) => {
        it(`start dir ${dialDirection} with keys ${keys.join(',')}`, async () => {
          const [firstKey, ...combination] = keys;
          const [firstFocusedAction, ...foci] = expected;

          await renderSpeedDial(dialDirection);
          fireEvent.keyDown(fabButton, { key: firstKey });
          expect(isActionFocused(firstFocusedAction)).to.equal(
            true,
            `focused action initial ${firstKey} should be ${firstFocusedAction}`,
          );

          for (let i = 0; i < combination.length; i += 1) {
            const arrowKey = combination[i];
            const previousFocusedAction = foci[i - 1] || firstFocusedAction;
            const expectedFocusedAction = foci[i];
            const combinationUntilNot = [firstKey, ...combination.slice(0, i + 1)];
            fireEvent.keyDown(getActionButton(previousFocusedAction), {
              key: arrowKey,
            });
            expect(isActionFocused(expectedFocusedAction)).to.equal(
              true,
              `focused action after ${combinationUntilNot.join(
                ',',
              )} should be ${expectedFocusedAction}`,
            );
          }
          await flushEffects();
        });
      };

      describe('considers the first arrow key press as forward navigation', () => {
        itTestCombination('up', ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown'], [0, 1, 2, 1]);
        itTestCombination('up', ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'], [0, 1, 2, 1]);

        itTestCombination(
          'right',
          ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft'],
          [0, 1, 2, 1],
        );
        itTestCombination(
          'right',
          ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'],
          [0, 1, 2, 1],
        );

        itTestCombination('down', ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'], [0, 1, 2, 1]);
        itTestCombination('down', ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown'], [0, 1, 2, 1]);

        itTestCombination(
          'left',
          ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'],
          [0, 1, 2, 1],
        );
        itTestCombination(
          'left',
          ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft'],
          [0, 1, 2, 1],
        );
      });

      describe('ignores array keys orthogonal to the direction', () => {
        itTestCombination('up', ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowUp'], [0, 0, 0, 1]);
        itTestCombination(
          'right',
          ['ArrowRight', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
          [0, 0, 0, 1],
        );
        itTestCombination(
          'down',
          ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowDown'],
          [0, 0, 0, 1],
        );
        itTestCombination('left', ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft'], [0, 0, 0, 1]);
      });

      describe('does not wrap around', () => {
        itTestCombination('up', ['ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowUp'], [0, -1, -1, 0]);
        itTestCombination(
          'right',
          ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'],
          [0, -1, -1, 0],
        );
        itTestCombination('down', ['ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowDown'], [0, -1, -1, 0]);
        itTestCombination(
          'left',
          ['ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowLeft'],
          [0, -1, -1, 0],
        );
      });
    });
  });

  describe('prop: transitionDuration', () => {
    it.skipIf(isJsdom())('should render the default theme values by default', function test() {
      const theme = createTheme();
      const enteringScreenDurationInSeconds = theme.transitions.duration.enteringScreen / 1000;
      render(<SpeedDial data-testid="speedDial" {...defaultProps} />);

      const child = screen.getByTestId('speedDial').firstChild;
      expect(child).toHaveComputedStyle({
        transitionDuration: `${enteringScreenDurationInSeconds}s`,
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
          <SpeedDial data-testid="speedDial" {...defaultProps} />,
        </ThemeProvider>,
      );

      const child = screen.getByTestId('speedDial').firstChild;
      expect(child).toHaveComputedStyle({ transitionDuration: '0.001s' });
    });

    it.skipIf(isJsdom())('should render the values provided via prop', function test() {
      render(<SpeedDial data-testid="speedDial" {...defaultProps} transitionDuration={1} />);

      const child = screen.getByTestId('speedDial').firstChild;
      expect(child).toHaveComputedStyle({ transitionDuration: '0.001s' });
    });

    it('enters on the next task when reduced motion is always', () => {
      const handleEntered = spy();
      const theme = createTheme({
        motion: {
          reducedMotion: 'always',
        },
      });

      render(
        <ThemeProvider theme={theme}>
          <SpeedDial
            data-testid="speedDial"
            {...defaultProps}
            hidden={false}
            transitionDuration={250}
            slotProps={{ transition: { onEntered: handleEntered } }}
          />
        </ThemeProvider>,
      );

      expect(handleEntered.callCount).to.equal(0);
      clock.tick(0);
      expect(handleEntered.callCount).to.equal(1);
      expect(screen.getByTestId('speedDial')).not.to.equal(null);
    });

    it.skipIf(isJsdom())('disables actions CSS transition when reduced motion is always', () => {
      const theme = createTheme({
        motion: {
          reducedMotion: 'always',
        },
      });

      render(
        <ThemeProvider theme={theme}>
          <SpeedDial data-testid="speedDial" {...defaultProps} open={false}>
            <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'action1' } }} />
          </SpeedDial>
        </ThemeProvider>,
      );

      expect(screen.getByRole('menu')).toHaveComputedStyle({
        transitionDuration: '0s',
        transitionDelay: '0s',
      });
    });
  });

  describe('prop: id', () => {
    const actions = [
      <SpeedDialAction key="1" icon={icon} slotProps={{ tooltip: { title: 'One', open: true } }} />,
      <SpeedDialAction key="2" icon={icon} slotProps={{ tooltip: { title: 'Two', open: true } }} />,
    ];

    function TwoSpeedDials(props) {
      return (
        <React.Fragment>
          <SpeedDial {...defaultProps} ariaLabel="Same label" {...props}>
            {actions}
          </SpeedDial>
          <SpeedDial {...defaultProps} ariaLabel="Same label" {...props}>
            {actions}
          </SpeedDial>
        </React.Fragment>
      );
    }

    function getIds(container) {
      return Array.from(container.querySelectorAll('[id]')).map((element) => element.id);
    }

    it('does not produce duplicate ids for speed dials with the same ariaLabel', () => {
      const { container } = render(<TwoSpeedDials />);

      const ids = getIds(container);
      expect(ids.length).to.be.greaterThan(0);
      expect(new Set(ids).size).to.equal(ids.length);
    });

    it('resolves aria-controls and aria-labelledby inside its own menu', () => {
      const { container } = render(<TwoSpeedDials />);

      const fabs = screen.getAllByRole('button', { expanded: true });
      const menus = screen.getAllByRole('menu');
      expect(fabs).to.have.lengthOf(2);
      expect(menus).to.have.lengthOf(2);

      fabs.forEach((fab, index) => {
        const controlsId = fab.getAttribute('aria-controls');
        expect(container.querySelectorAll(`[id="${controlsId}"]`)).to.have.lengthOf(1);
        expect(menus[index]).to.have.attribute('id', controlsId);

        const items = menus[index].querySelectorAll('[aria-labelledby]');
        expect(items).to.have.lengthOf(2);
        items.forEach((item) => {
          const labelId = item.getAttribute('aria-labelledby');
          expect(container.querySelectorAll(`[id="${labelId}"]`)).to.have.lengthOf(1);
          expect(menus[index].querySelectorAll(`[id="${labelId}"]`)).to.have.lengthOf(1);
        });
      });
    });

    it('uses the id prop as the base of the generated ids', () => {
      const { container } = render(
        <SpeedDial {...defaultProps} id="custom">
          {actions}
        </SpeedDial>,
      );

      expect(container.firstChild).to.have.attribute('id', 'custom');
      expect(screen.getByRole('button', { expanded: true })).to.have.attribute(
        'aria-controls',
        'custom-actions',
      );
      expect(screen.getByRole('menu')).to.have.attribute('id', 'custom-actions');
      expect(container.querySelector('#custom-action-0')).not.to.equal(null);
      expect(container.querySelector('#custom-action-1')).not.to.equal(null);
      expect(container.querySelector('#custom-action-0-label')).not.to.equal(null);
      expect(container.querySelector('#custom-action-1-label')).not.to.equal(null);
    });

    it('does not derive the ids from ariaLabel', () => {
      const { container } = render(
        <SpeedDial {...defaultProps} ariaLabel="derivedFromLabel">
          {actions}
        </SpeedDial>,
      );

      getIds(container).forEach((id) => {
        expect(id).not.to.contain('derivedFromLabel');
      });
      expect(screen.getByRole('menu').id).not.to.contain('derivedFromLabel');
    });

    // React 17 has no `React.useId`, so the server cannot render the client ids.
    it.skipIf(reactMajor < 18)(
      'generates the same ids after server-side rendering and hydration',
      () => {
        function App() {
          return <TwoSpeedDials />;
        }

        const { container, hydrate } = renderToString(<App />);
        const serverIds = getIds(container);
        expect(serverIds.length).to.be.greaterThan(0);

        hydrate();

        expect(getIds(container)).to.deep.equal(serverIds);
      },
    );
  });
  it('4.1.2 Name, Role, Value: exposes the trigger state and named actions', () => {
    const { setProps } = render(
      <SpeedDial ariaLabel="Document actions" open={false}>
        <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'Print document' } }} />
      </SpeedDial>,
    );
    const trigger = screen.getByRole('button', { name: 'Document actions' });
    expect(trigger).to.have.attribute('aria-expanded', 'false');
    expect(trigger).to.have.attribute('aria-haspopup', 'true');
    setProps({ open: true });
    clock.runAll();
    expect(trigger).to.have.attribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Print document' })).not.to.equal(null);
    expect(document.getElementById(trigger.getAttribute('aria-controls'))).to.have.attribute(
      'role',
      'menu',
    );
  });

  it.skipIf(isJsdom())(
    '2.5.8 Target Size (Minimum): default actions are at least 24 CSS pixels',
    () => {
      render(
        <ThemeProvider theme={createTheme({ motion: { reducedMotion: 'always' } })}>
          <SpeedDial ariaLabel="Document actions" open icon={icon}>
            <SpeedDialAction icon={icon} slotProps={{ tooltip: { title: 'Print document' } }} />
          </SpeedDial>
        </ThemeProvider>,
      );
      clock.runAll();
      for (const target of [screen.getByRole('button'), ...screen.getAllByRole('menuitem')]) {
        const { width, height } = target.getBoundingClientRect();
        expect(width).to.be.at.least(24);
        expect(height).to.be.at.least(24);
      }
    },
  );
});
