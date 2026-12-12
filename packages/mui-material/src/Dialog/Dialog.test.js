import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { spy } from 'sinon';
import { act, createRenderer, fireEvent, screen, isJsdom, within } from '@mui/internal-test-utils';
import Modal from '@mui/material/Modal';
import Dialog, { dialogClasses as classes } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Fade from '@mui/material/Fade';
import describeConformance from '../../test/describeConformance';
import { blend, contrastRatio, WCAG_MINIMUM_RATIO } from '../../test/contrast';

/**
 * more comprehensive simulation of a user click (mousedown + click)
 * @param {HTMLElement} element
 */
function userClick(element) {
  fireEvent.mouseDown(element);
  fireEvent.mouseUp(element);
  act(() => {
    element.click();
  });
}

/**
 * @param {typeof import('@mui/internal-test-utils').screen}
 */
function findBackdrop() {
  return screen.getByRole('dialog').parentElement;
}

function clickBackdrop() {
  userClick(findBackdrop());
}

const CustomFade = React.forwardRef(function CustomFade(props, ref) {
  return <Fade {...props} ref={ref} data-testid="custom" />;
});

describe('<Dialog />', () => {
  const { clock, render } = createRenderer({ clock: 'fake' });

  describeConformance(
    <Dialog open disablePortal>
      foo
    </Dialog>,
    () => ({
      classes,
      inheritComponent: Modal,
      muiName: 'MuiDialog',
      render,
      testVariantProps: { variant: 'foo' },
      testDeepOverrides: { slotName: 'paper', slotClassName: classes.paper },
      refInstanceof: window.HTMLDivElement,
      slots: {
        transition: {
          expectedClassName: classes.transition,
          testWithComponent: CustomFade,
          testWithElement: null,
        },
        root: {
          expectedClassName: classes.root,
          testWithElement: null,
        },
        backdrop: {
          expectedClassName: classes.backdrop,
          testWithElement: null,
        },
        container: {
          expectedClassName: classes.container,
          testWithElement: null,
          testWithComponent: CustomFade,
        },
        paper: {
          expectedClassName: classes.paper,
          testWithElement: null,
        },
      },
      skip: ['componentProp', 'themeVariants'],
    }),
  );

  it('should work correctly when using css selectors for scroll="body"', () => {
    render(
      <Dialog open scroll="body">
        foo
      </Dialog>,
    );

    expect(document.querySelector(`.${classes.scrollBody} > .${classes.paper}`)).not.to.equal(null);
  });

  it('should work correctly when using css selectors for scroll="paper"', () => {
    render(
      <Dialog open scroll="paper">
        foo
      </Dialog>,
    );

    expect(document.querySelector(`.${classes.scrollPaper} > .${classes.paper}`)).not.to.equal(
      null,
    );
  });

  it('should render with slots.transition', () => {
    const Transition = React.forwardRef(() => <div data-testid="Transition" tabIndex={-1} />);

    render(
      <Dialog open slots={{ transition: Transition }}>
        foo
      </Dialog>,
    );

    expect(screen.getAllByTestId('Transition')).to.have.lengthOf(1);
  });

  it('calls onClose when pressing Esc and removes the content after the specified duration', () => {
    const onClose = spy();
    function TestCase() {
      const [open, close] = React.useReducer(() => false, true);
      const handleClose = (...args) => {
        close();
        onClose(...args);
      };

      return (
        <Dialog open={open} transitionDuration={100} onClose={handleClose}>
          foo
        </Dialog>
      );
    }
    render(<TestCase />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).not.to.equal(null);

    act(() => {
      dialog.click();
    });

    // keyDown not targeted at anything specific
    // eslint-disable-next-line mui/disallow-active-element-as-key-event-target
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(onClose.calledOnce).to.equal(true);

    clock.tick(100);

    expect(screen.queryByRole('dialog')).to.equal(null);
  });

  it('should focus the Paper element (role="dialog") on open', () => {
    render(
      <Dialog open transitionDuration={0}>
        <p>Hello World</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveFocus();
    expect(dialog.tagName).to.equal('DIV');
    expect(dialog).to.have.attribute('tabindex', '-1');
    if (!isJsdom()) {
      expect(dialog).toHaveComputedStyle({ outlineWidth: '0px' });
    }
  });

  it('should focus the Paper element (role="alertdialog") on open', () => {
    render(
      <Dialog open transitionDuration={0} role="alertdialog">
        <p>Hello World</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveFocus();
    expect(dialog).to.have.attribute('tabindex', '-1');
  });

  it('should focus a custom PaperComponent on open', () => {
    render(
      <Dialog open transitionDuration={0} PaperComponent="span">
        <p>Hello World</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveFocus();
    expect(dialog.tagName).to.equal('SPAN');
    expect(dialog).to.have.attribute('tabindex', '-1');
  });

  it('should respect slotProps.paper.tabIndex while still focusing the Paper', () => {
    render(
      <Dialog open transitionDuration={0} slotProps={{ paper: { tabIndex: 0 } }}>
        <p>Hello World</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveFocus();
    expect(dialog).to.have.attribute('tabindex', '0');
  });

  // https://github.com/mui/material-ui/issues/33004
  it('should keep focus on an autoFocus input when the focus trap effect re-runs', () => {
    function Test() {
      const [open, setOpen] = React.useState(false);
      return (
        <React.Fragment>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Dialog open={open}>
            <input autoFocus data-testid="auto-focus" />
          </Dialog>
        </React.Fragment>
      );
    }
    render(<Test />);

    const opener = screen.getByRole('button', { name: 'Open' });
    act(() => {
      opener.focus();
    });
    fireEvent.click(opener);

    expect(screen.getByTestId('auto-focus')).toHaveFocus();
  });

  it('should not close until the IME is cancelled', () => {
    const onClose = spy();

    render(
      <Dialog open transitionDuration={0} onClose={onClose}>
        <input type="text" autoFocus />
      </Dialog>,
    );

    const textbox = screen.getByRole('textbox');

    // Actual Behavior when "あ" (Japanese) is entered and press the Esc for IME cancellation.
    fireEvent.change(textbox, { target: { value: 'あ' } });
    fireEvent.keyDown(textbox, { key: 'Escape', keyCode: 229 });
    expect(onClose.callCount).to.equal(0);

    fireEvent.keyDown(textbox, { key: 'Escape' });
    expect(onClose.callCount).to.equal(1);
  });

  it('can ignore backdrop click and Esc keydown', () => {
    function DialogWithBackdropClickDisabled(props) {
      const { onClose, ...other } = props;
      function handleClose(event, reason) {
        if (!['backdropClick', 'escapeKeyDown'].includes(reason)) {
          onClose(event, reason);
        }
      }

      return <Dialog onClose={handleClose} {...other} />;
    }
    const onClose = spy();
    render(
      <DialogWithBackdropClickDisabled open onClose={onClose} transitionDuration={0}>
        foo
      </DialogWithBackdropClickDisabled>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).not.to.equal(null);

    act(() => {
      dialog.click();
    });
    // keyDown is not targeted at anything specific.
    // eslint-disable-next-line mui/disallow-active-element-as-key-event-target
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });

    expect(onClose.callCount).to.equal(0);

    clickBackdrop();
    expect(onClose.callCount).to.equal(0);
  });

  describe('backdrop', () => {
    it('does have `role` `none`', () => {
      render(<Dialog open>foo</Dialog>);

      expect(findBackdrop()).to.have.attribute('role', 'none');
    });

    it('calls onClose when clicked', () => {
      const onClose = spy();
      render(
        <Dialog onClose={onClose} open>
          foo
        </Dialog>,
      );

      clickBackdrop();
      expect(onClose.callCount).to.equal(1);
    });

    it('should not close if the target changes between the mousedown and the click', () => {
      render(
        <Dialog open>
          <h2>my dialog</h2>
        </Dialog>,
      );

      fireEvent.mouseDown(screen.getByRole('heading'));
      clickBackdrop();
      expect(screen.getByRole('dialog')).not.to.equal(null);
    });
  });

  describe('prop: classes', () => {
    it('should add the class on the Paper element', () => {
      render(
        <Dialog
          open
          classes={{ paper: 'my-paperclass' }}
          slotProps={{ paper: { 'data-testid': 'paper' } }}
        >
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).to.have.class('my-paperclass');
    });
  });

  describe('prop: maxWidth', () => {
    it('should use the right className', () => {
      render(
        <Dialog open maxWidth="xs" slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).to.have.class(classes.paperWidthXs);
    });

    it('should use the right className when maxWidth={false}', () => {
      render(
        <Dialog open maxWidth={false} slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );
      expect(screen.getByTestId('paper')).to.have.class(classes.paperWidthFalse);
    });

    it.skipIf(isJsdom())('should apply the correct max-width styles when maxWidth={false}', () => {
      render(
        <Dialog open maxWidth={false} slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).toHaveComputedStyle({
        maxWidth: 'calc(100% - 64px)',
      });
    });
  });

  describe('prop: fullWidth', () => {
    it('should set `fullWidth` class if specified', () => {
      render(
        <Dialog open fullWidth slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).to.have.class(classes.paperFullWidth);
    });

    it('should not set `fullWidth` class if not specified', () => {
      render(
        <Dialog open slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).not.to.have.class(classes.paperFullWidth);
    });
  });

  describe('prop: fullScreen', () => {
    it('can render fullScreen if true', () => {
      render(
        <Dialog open fullScreen slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).to.have.class(classes.paperFullScreen);
    });

    it('does not render fullScreen by default', () => {
      render(
        <Dialog open slotProps={{ paper: { 'data-testid': 'paper' } }}>
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).not.to.have.class(classes.paperFullScreen);
    });

    it.skipIf(isJsdom())('scrolls if overflown on the Y axis', function test() {
      const ITEM_HEIGHT = 100;
      const ITEM_COUNT = 10;

      render(
        <Dialog
          open
          fullScreen
          slotProps={{ paper: { 'data-testid': 'paper', sx: { height: ITEM_HEIGHT } } }}
        >
          {Array.from(Array(ITEM_COUNT).keys()).map((item) => (
            <div key={item} style={{ flexShrink: 0, height: ITEM_HEIGHT }}>
              {item}
            </div>
          ))}
        </Dialog>,
      );

      const paperElement = screen.getByTestId('paper');
      expect(paperElement.scrollTop).to.equal(0);
      expect(paperElement.clientHeight).to.equal(ITEM_HEIGHT);
      expect(paperElement.scrollHeight).to.equal(ITEM_HEIGHT * ITEM_COUNT);
      fireEvent.scroll(paperElement, { target: { scrollTop: ITEM_HEIGHT } });
      expect(paperElement.scrollTop).to.equal(ITEM_HEIGHT);
    });
  });

  describe('prop: slotProps.paper.className', () => {
    it('should merge the className', () => {
      render(
        <Dialog
          open
          slotProps={{ paper: { className: 'custom-paper-class', 'data-testid': 'paper' } }}
        >
          foo
        </Dialog>,
      );

      expect(screen.getByTestId('paper')).to.have.class(classes.paper);
      expect(screen.getByTestId('paper')).to.have.class('custom-paper-class');
    });
  });

  describe('a11y', () => {
    it('can be labelled by another element', () => {
      render(
        <Dialog open aria-labelledby="dialog-title">
          <h1 id="dialog-title">Choose either one</h1>
          <div>Actually you cant</div>
        </Dialog>,
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).to.have.attr('aria-labelledby', 'dialog-title');
      const label = document.getElementById(dialog.getAttribute('aria-labelledby'));
      expect(label).to.have.text('Choose either one');
    });

    it('should be described by another element', () => {
      render(
        <Dialog open aria-describedby="dialog-description">
          <h1>Choose either one</h1>
          <div id="dialog-description">Actually no</div>
        </Dialog>,
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).to.have.attr('aria-describedby', 'dialog-description');
    });

    it('should add the aria-modal="true" by default', function test() {
      render(<Dialog open />);

      const dialog = screen.getByRole('dialog');
      expect(dialog).to.have.attr('aria-modal', 'true');
    });

    it('should render the custom aria-modal prop if provided', function test() {
      render(<Dialog aria-modal="false" open />);

      const dialog = screen.getByRole('dialog');
      expect(dialog).to.have.attr('aria-modal', 'false');
    });

    it('should override the role if provided', function test() {
      render(<Dialog role="alertdialog" open />);

      expect(screen.getByRole('alertdialog')).not.to.equal(null);
    });
  });

  describe('prop: transitionDuration', () => {
    it.skipIf(isJsdom())('should render the default theme values by default', function test() {
      const theme = createTheme();
      const enteringScreenDurationInSeconds = theme.transitions.duration.enteringScreen / 1000;
      render(<Dialog open />);

      const container = document.querySelector(`.${classes.container}`);
      expect(container).toHaveComputedStyle({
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
          <Dialog open />
        </ThemeProvider>,
      );

      const container = document.querySelector(`.${classes.container}`);
      expect(container).toHaveComputedStyle({ transitionDuration: '0.001s' });
    });

    it.skipIf(isJsdom())('should render the values provided via prop', function test() {
      render(<Dialog open transitionDuration={{ enter: 1 }} />);

      const container = document.querySelector(`.${classes.container}`);
      expect(container).toHaveComputedStyle({
        transitionDuration: '0.001s',
      });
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
          <Dialog
            open
            transitionDuration={250}
            slotProps={{ transition: { onEntered: handleEntered } }}
          >
            content
          </Dialog>
        </ThemeProvider>,
      );

      expect(handleEntered.callCount).to.equal(0);
      clock.tick(0);
      expect(handleEntered.callCount).to.equal(1);
      expect(screen.getByRole('dialog')).not.to.equal(null);
    });
  });

  // Evidence for `Dialog/accessibility.md`. The tests for the focus trap, for the focus
  // restore, and for the hidden page behind the Dialog are in `Modal.test.js`.
  describe('WCAG 2.2 conformance', () => {
    function TestDialog(props) {
      return (
        <Dialog open transitionDuration={0} aria-describedby="test-dialog-description" {...props}>
          <DialogTitle>Delete the project?</DialogTitle>
          <DialogContent>
            <DialogContentText id="test-dialog-description">
              You cannot restore a deleted project.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <button type="button">Cancel</button>
            <button type="button">Delete</button>
          </DialogActions>
        </Dialog>
      );
    }

    describe('1.3.1 Info and Relationships', () => {
      it('renders the DialogTitle as a level 2 heading in the dialog', () => {
        render(<TestDialog />);

        expect(
          within(screen.getByRole('dialog')).getByRole('heading', {
            level: 2,
            name: 'Delete the project?',
          }),
        ).not.to.equal(null);
      });

      it('takes its description from the element that aria-describedby refers to', () => {
        render(<TestDialog />);

        expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
          'You cannot restore a deleted project.',
        );
      });
    });

    // jsdom does not resolve the inherited text color and the `--Paper-overlay` variable.
    describe.skipIf(isJsdom())('1.4.3 Contrast (Minimum)', () => {
      // The color that the paper paints: its `background-color` under the dark-mode overlay.
      function paperSurface(paper) {
        const { backgroundColor, backgroundImage } = window.getComputedStyle(paper);
        const overlay = backgroundImage.match(/rgba?\([^)]+\)/);
        return overlay === null ? backgroundColor : blend(overlay[0], 1, backgroundColor);
      }

      ['light', 'dark'].forEach((mode) => {
        it(`the title and the content text are at least 4.5:1 on the paper in ${mode} mode`, () => {
          render(
            <ThemeProvider theme={createTheme({ palette: { mode } })}>
              <TestDialog />
            </ThemeProvider>,
          );
          const dialog = screen.getByRole('dialog');
          const surface = paperSurface(dialog);
          const title = within(dialog).getByRole('heading');
          const text = within(dialog).getByText('You cannot restore a deleted project.');

          expect(contrastRatio(window.getComputedStyle(title).color, surface)).to.be.at.least(
            WCAG_MINIMUM_RATIO.normalText,
          );
          expect(contrastRatio(window.getComputedStyle(text).color, surface)).to.be.at.least(
            WCAG_MINIMUM_RATIO.normalText,
          );
        });
      });
    });

    it('2.4.3 Focus Order: moves the focus to the dialog on open, and back to the trigger after Escape', () => {
      function DialogWithTrigger() {
        const [open, setOpen] = React.useState(false);
        return (
          <React.Fragment>
            <button type="button" onClick={() => setOpen(true)}>
              Open
            </button>
            <TestDialog open={open} onClose={() => setOpen(false)} />
          </React.Fragment>
        );
      }
      render(<DialogWithTrigger />);
      const trigger = screen.getByRole('button', { name: 'Open' });
      act(() => {
        trigger.focus();
      });
      fireEvent.click(trigger);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveFocus();

      fireEvent.keyDown(dialog, { key: 'Escape' });

      expect(trigger).toHaveFocus();
    });

    it('2.5.2 Pointer Cancellation: the backdrop closes the dialog on the click, and a press that starts in the dialog does not close it', () => {
      const handleClose = spy();
      render(<TestDialog onClose={handleClose} />);
      const backdrop = findBackdrop();

      fireEvent.mouseDown(backdrop);
      expect(handleClose.callCount).to.equal(0);
      fireEvent.mouseUp(backdrop);
      act(() => {
        backdrop.click();
      });
      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0][1]).to.equal('backdropClick');

      // The press starts on the title, and the pointer goes up on the backdrop.
      fireEvent.mouseDown(screen.getByRole('heading'));
      fireEvent.mouseUp(backdrop);
      act(() => {
        backdrop.click();
      });
      expect(handleClose.callCount).to.equal(1);
    });

    // When this fails, a release on the dialog cancels a press on the backdrop:
    // update Dialog/accessibility.md and knownGaps.json.
    it('2.5.2 Pointer Cancellation: a press on the backdrop that ends on the dialog closes the dialog (documented gap)', () => {
      const handleClose = spy();
      render(<TestDialog onClose={handleClose} />);
      const backdrop = findBackdrop();

      fireEvent.mouseDown(backdrop);
      fireEvent.mouseUp(screen.getByRole('heading'));
      // The browser sends the click to the common ancestor of the press and the release.
      act(() => {
        backdrop.click();
      });

      expect(handleClose.callCount).to.equal(1);
      expect(handleClose.args[0][1]).to.equal('backdropClick');
    });

    describe('4.1.2 Name, Role, Value', () => {
      it('has the dialog role, aria-modal, and the DialogTitle text as its name', () => {
        render(<TestDialog />);

        const dialog = screen.getByRole('dialog', { name: 'Delete the project?' });
        expect(dialog).to.have.attribute('aria-modal', 'true');
      });

      it('takes the alertdialog role from the role prop', () => {
        render(<TestDialog role="alertdialog" />);

        expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).not.to.equal(null);
      });

      it('takes its name from the element that aria-labelledby refers to', () => {
        render(
          <Dialog open transitionDuration={0} aria-labelledby="custom-label">
            <p id="custom-label">Discard the draft?</p>
          </Dialog>,
        );

        expect(screen.getByRole('dialog')).toHaveAccessibleName('Discard the draft?');
      });

      it('takes its name from aria-label on the paper slot', () => {
        render(
          <Dialog
            open
            transitionDuration={0}
            slotProps={{ paper: { 'aria-label': 'Discard the draft' } }}
          >
            <p>Discard the draft?</p>
          </Dialog>,
        );

        expect(screen.getByRole('dialog')).toHaveAccessibleName('Discard the draft');
      });

      // When this fails, the gap changed: update Dialog/accessibility.md and knownGaps.json.
      it('has no name without a DialogTitle, and aria-label on Dialog goes to the root element (documented gap)', () => {
        render(
          <Dialog open transitionDuration={0} aria-label="Discard the draft">
            <p>Discard the draft?</p>
          </Dialog>,
        );

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveAccessibleName('');
        expect(dialog).not.to.have.attribute('aria-label');
        expect(document.getElementById(dialog.getAttribute('aria-labelledby'))).to.equal(null);
        expect(dialog.closest(`.${classes.root}`)).to.have.attribute(
          'aria-label',
          'Discard the draft',
        );
      });

      // When this fails, the gap changed: update Dialog/accessibility.md and knownGaps.json.
      it('has no name when DialogTitle has its own id and Dialog has no aria-labelledby (documented gap)', () => {
        render(
          <Dialog open transitionDuration={0}>
            <DialogTitle id="custom-title">Discard the draft?</DialogTitle>
          </Dialog>,
        );

        const dialog = screen.getByRole('dialog');
        expect(dialog.getAttribute('aria-labelledby')).not.to.equal('custom-title');
        expect(dialog).toHaveAccessibleName('');
      });
    });
  });
});
