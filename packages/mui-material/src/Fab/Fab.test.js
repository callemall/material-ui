import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import {
  createRenderer,
  screen,
  isJsdom,
  focusVisible,
  simulatePointerDevice,
} from '@mui/internal-test-utils';
import Fab, { fabClasses as classes } from '@mui/material/Fab';
import ButtonBase, { touchRippleClasses } from '@mui/material/ButtonBase';
import Icon from '@mui/material/Icon';
import SvgIcon from '@mui/material/SvgIcon';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';
import * as ripple from '../../test/ripple';
import { contrastRatio, requiredRatio, WCAG_NON_TEXT_RATIO } from '../../test/contrast';
import { FAILING_PALETTE_COLORS, PALETTE_CONTRAST_COLORS } from '../../test/contrastContract';

describe('<Fab />', () => {
  const { render, renderToString } = createRenderer();

  describeConformance(<Fab>Conformance?</Fab>, () => ({
    classes,
    inheritComponent: ButtonBase,
    render,
    muiName: 'MuiFab',
    testVariantProps: { variant: 'extended' },
    testStateOverrides: { prop: 'size', value: 'small', styleKey: 'sizeSmall' },
    refInstanceof: window.HTMLButtonElement,
  }));

  it('should render with the root class but no others', () => {
    render(<Fab>Fab</Fab>);
    const button = screen.getByRole('button');

    expect(button).to.have.class(classes.root);
    expect(button).not.to.have.class(classes.primary);
    expect(button).not.to.have.class(classes.secondary);
    expect(button).not.to.have.class(classes.extended);
    expect(button).not.to.have.class(classes.focusVisible);
    expect(button).not.to.have.class(classes.disabled);
    expect(button).not.to.have.class(classes.colorInherit);
    expect(button).not.to.have.class(classes.fullWidth);
    expect(button).not.to.have.class(classes.sizeSmall);
    expect(button).not.to.have.class(classes.sizeMedium);
  });

  it('should render an extended floating action button', () => {
    render(<Fab variant="extended">Fab</Fab>);
    const button = screen.getByRole('button');

    expect(button).to.have.class(classes.root);
    expect(button).to.have.class(classes.extended);
  });

  it('should render a primary floating action button', () => {
    render(<Fab color="primary">Fab</Fab>);
    const button = screen.getByRole('button');

    expect(button).to.have.class(classes.root);
    expect(button).to.have.class(classes.primary);
    expect(button).not.to.have.class(classes.secondary);
  });

  it('should render a secondary floating action button', () => {
    render(<Fab color="secondary">Fab</Fab>);
    const button = screen.getByRole('button');

    expect(button).to.have.class(classes.root);
    expect(button).not.to.have.class(classes.primary);
    expect(button).to.have.class(classes.secondary);
  });
  ['info', 'error', 'warning', 'success'].forEach((color) => {
    it(`should render a ${color} floating action button`, () => {
      render(<Fab color={color}>Fab</Fab>);
      const button = screen.getByRole('button');

      expect(button).to.have.class(classes.root);
      expect(button).not.to.have.class(classes.primary);
      expect(button).to.have.class(classes[color]);
    });
  });

  it('should render a small floating action button', () => {
    render(<Fab size="small">Fab</Fab>);
    const button = screen.getByRole('button');

    expect(button).to.have.class(classes.root);
    expect(button).to.have.class(classes.sizeSmall);
    expect(button).not.to.have.class(classes.sizeMedium);
  });

  it('should render a medium floating action button', () => {
    render(<Fab size="medium">Fab</Fab>);
    const button = screen.getByRole('button');

    expect(button).to.have.class(classes.root);
    expect(button).not.to.have.class(classes.sizeSmall);
    expect(button).to.have.class(classes.sizeMedium);
  });

  // JSDOM does no layout, so the one-line heights are only measurable in a real
  // browser. The content is 1.75em tall whatever the font family, so these are
  // the minimums rather than anything font-dependent.
  it.skipIf(isJsdom())('keeps the one-line height of each extended size', () => {
    render(
      <React.Fragment>
        <Fab variant="extended" data-testid="large">
          Save
        </Fab>
        <Fab variant="extended" size="medium" data-testid="medium">
          Save
        </Fab>
        <Fab variant="extended" size="small" data-testid="small">
          Save
        </Fab>
      </React.Fragment>,
    );

    expect(screen.getByTestId('large').getBoundingClientRect().height).to.equal(48);
    expect(screen.getByTestId('medium').getBoundingClientRect().height).to.equal(40);
    expect(screen.getByTestId('small').getBoundingClientRect().height).to.equal(34);
  });

  it.skipIf(isJsdom())('does not stretch to fill a flex parent', () => {
    render(
      <div style={{ display: 'flex', height: 160 }}>
        <Fab variant="extended">Save</Fab>
      </div>,
    );

    expect(screen.getByRole('button').getBoundingClientRect().height).to.equal(48);
  });

  // JSDOM does no layout, so the overflow this guards against is only visible
  // in a real browser.
  it.skipIf(isJsdom())('keeps a wrapping label inside the extended button', () => {
    render(
      <div style={{ width: 120 }}>
        <Fab variant="extended">
          <span data-testid="label">Create new deployment</span>
        </Fab>
      </div>,
    );

    const fab = screen.getByRole('button').getBoundingClientRect();
    const label = screen.getByTestId('label').getBoundingClientRect();

    // The button grew past its one-line height, so the label wrapped.
    expect(fab.height).to.be.greaterThan(48);
    expect(label.top).to.be.at.least(fab.top);
    expect(label.bottom).to.be.at.most(fab.bottom);
  });

  it('should have a ripple', async () => {
    const { container } = render(<Fab>Fab</Fab>);
    await ripple.startTouch(screen.getByRole('button'));
    expect(container.querySelector(`.${touchRippleClasses.root}`)).not.to.equal(null);
  });

  it('should pass disableRipple to ButtonBase', async () => {
    const { container } = render(<Fab disableRipple>Fab</Fab>);
    await ripple.startTouch(screen.getByRole('button'));
    expect(container.querySelector(`.${touchRippleClasses.root}`)).to.equal(null);
  });

  // JSDOM doesn't support :focus-visible
  it.skipIf(isJsdom())('should have a focusRipple', async function test() {
    render(
      <Fab
        TouchRippleProps={{
          classes: { ripplePulsate: 'pulsate-focus-visible' },
        }}
      >
        Fab
      </Fab>,
    );

    const button = screen.getByRole('button');

    await ripple.startFocus(button);

    expect(button.querySelector('.pulsate-focus-visible')).not.to.equal(null);
  });

  it('should pass disableFocusRipple to ButtonBase', async () => {
    render(
      <Fab
        TouchRippleProps={{
          classes: { ripplePulsate: 'pulsate-focus-visible' },
        }}
        disableFocusRipple
      >
        Fab
      </Fab>,
    );

    const button = screen.getByRole('button');

    await ripple.startFocus(button);

    expect(button.querySelector('.pulsate-focus-visible')).to.equal(null);
  });

  it('should pass disabled class to ButtonBase', () => {
    const disabledClassName = 'testDisabledClassName';
    const { container } = render(<Fab disabled classes={{ disabled: disabledClassName }} />);

    expect(container.querySelector('button')).to.have.class(disabledClassName);
  });

  it('does not pass classes.root to ButtonBase classes', () => {
    render(<Fab classes={{ root: 'my-root-class' }}>Fab</Fab>);
    const button = screen.getByRole('button');
    const classList = button.className.split(' ');
    expect(classList.filter((c) => c === 'my-root-class')).to.have.length(1);
  });

  it('should render Icon children with right classes', () => {
    const childClassName = 'child-woof';
    const iconChild = <Icon data-testid="icon" className={childClassName} />;
    render(<Fab>{iconChild}</Fab>);
    const renderedIconChild = screen.getByTestId('icon');

    expect(renderedIconChild).not.to.equal(null);
    expect(renderedIconChild).to.have.class(childClassName);
  });

  describe('prop: nativeButton', () => {
    it('forwards nativeButton={false} to ButtonBase with a custom component', () => {
      const CustomSpan = React.forwardRef((props, ref) => <span ref={ref} {...props} />);
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <Fab component={CustomSpan} nativeButton={false}>
          Fab
        </Fab>,
      );

      const fab = screen.getByRole('button');
      expect(fab).to.have.tagName('SPAN');
      expect(fab).not.to.have.attribute('type');

      // Proves nativeButton={false} was forwarded — without it, ButtonBase
      // would warn about a non-button host with nativeButton omitted.
      expect(errorSpy.mock.calls.length).to.equal(0);
      errorSpy.mockRestore();
    });
  });

  describe.skipIf(!isJsdom())('server-side', () => {
    it('should server-side render', () => {
      const { container } = renderToString(<Fab>Fab</Fab>);
      expect(container.firstChild).to.have.text('Fab');
    });
  });

  describe('theme.focusVisible', () => {
    // The effective box-shadow is the last matching rule in source order (equal specificity here).
    // Read it from the CSSOM rather than getComputedStyle, which returns a mid-transition value.
    function effectiveBoxShadow(el) {
      let shadow = '';
      for (const sheet of Array.from(document.styleSheets)) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of Array.from(rules)) {
          if (!rule.style || !rule.style.boxShadow || !rule.selectorText) {
            continue;
          }
          const matches = rule.selectorText.split(',').some((selector) => {
            try {
              return el.matches(selector.trim());
            } catch {
              return false;
            }
          });
          if (matches) {
            shadow = rule.style.boxShadow;
          }
        }
      }
      return shadow;
    }

    it.skipIf(isJsdom())('a user box-shadow wins over the focus elevation', () => {
      render(
        <ThemeProvider
          theme={createTheme({
            focusVisible: { boxShadow: '0 0 0 4px rgb(255, 0, 0)' },
            components: { MuiButtonBase: { defaultProps: { disableRipple: true } } },
          })}
        >
          <Fab>Fab</Fab>
        </ThemeProvider>,
      );
      const fab = screen.getByRole('button');
      simulatePointerDevice();
      focusVisible(fab);
      expect(fab).to.have.class(classes.focusVisible);
      expect(effectiveBoxShadow(fab)).to.contain('rgb(255, 0, 0)');
    });
  });

  describe('WCAG 2.2 conformance', () => {
    const icon = (
      <SvgIcon data-testid="icon">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z" />
      </SvgIcon>
    );

    /**
     * Renders one Fab for each palette color. Returns the computed style of each Fab
     * and the exact ratio of its foreground against its fill.
     */
    function renderPaletteFabs(props, children) {
      render(
        <React.Fragment>
          {PALETTE_CONTRAST_COLORS.map((color) => (
            <Fab key={color} color={color} aria-label={color} {...props}>
              {children ?? color}
            </Fab>
          ))}
        </React.Fragment>,
      );
      return PALETTE_CONTRAST_COLORS.map((color) => {
        const style = window.getComputedStyle(screen.getByRole('button', { name: color }));
        return { color, style, ratio: contrastRatio(style.color, style.backgroundColor) };
      });
    }

    it('1.1.1 Non-text Content: names an icon-only Fab from its aria-label', () => {
      render(<Fab aria-label="Add">{icon}</Fab>);

      expect(screen.getByRole('button')).toHaveAccessibleName('Add');
    });

    it('1.4.3 Contrast (Minimum): only the documented palette colors fall short of the required ratio', () => {
      // `requiredRatio` picks 4.5:1 or 3:1 from the rendered font size and weight.
      const failing = renderPaletteFabs({ variant: 'extended' })
        .filter(({ ratio, style }) => ratio < requiredRatio(style))
        .map(({ color }) => color);

      // The extended label is `contrastText` on `main`, like a contained Button. The
      // contract lists colors that fail in either direction; both agree while
      // `contrastText` and `background.paper` are both white.
      expect(failing).to.deep.equal([...FAILING_PALETTE_COLORS]);
    });

    // jsdom does not resolve `currentColor` in the computed `fill` of the svg.
    it.skipIf(isJsdom())(
      '1.4.11 Non-text Contrast: the icon reaches 3:1 against the fill in each palette color at rest',
      () => {
        renderPaletteFabs({}, icon);

        // Measure the painted svg, so an icon that stops using `currentColor` fails.
        screen.getAllByTestId('icon').forEach((svg) => {
          const fab = svg.closest('button');
          const { fill } = window.getComputedStyle(svg);
          const { backgroundColor } = window.getComputedStyle(fab);
          expect(contrastRatio(fill, backgroundColor)).to.be.at.least(
            WCAG_NON_TEXT_RATIO,
            fab.getAttribute('aria-label'),
          );
        });
      },
    );

    it('2.1.1 Keyboard: Enter and Space activate the Fab', async () => {
      const handleClick = vi.fn();
      const { user } = render(
        <Fab aria-label="Add" onClick={handleClick}>
          {icon}
        </Fab>,
      );

      await user.tab();
      await user.keyboard('{Enter}');
      expect(handleClick).toHaveBeenCalledTimes(1);

      await user.keyboard(' ');
      expect(handleClick).toHaveBeenCalledTimes(2);
    });

    it('2.1.2 No Keyboard Trap: keyboard focus can enter and leave the Fab', async () => {
      const { user } = render(
        <React.Fragment>
          <button type="button">Before</button>
          <Fab aria-label="Middle">{icon}</Fab>
          <button type="button">After</button>
        </React.Fragment>,
      );

      await user.tab();
      expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('button', { name: 'Middle' })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Middle' })).toHaveFocus();

      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
    });

    describe('2.4.3 Focus Order', () => {
      it('is a single tab stop in natural DOM order with no positive tabIndex', () => {
        render(<Fab aria-label="Add">{icon}</Fab>);

        expect(screen.getByRole('button')).to.have.property('tabIndex', 0);
      });

      it('removes a disabled Fab from the tab order', async () => {
        const { user } = render(
          <React.Fragment>
            <button type="button">Before</button>
            <Fab aria-label="Skipped" disabled>
              {icon}
            </Fab>
            <button type="button">After</button>
          </React.Fragment>,
        );

        await user.tab();
        expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();

        await user.tab();
        expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
      });
    });

    it('2.5.2 Pointer Cancellation: activates on click, but not when released off the target', async () => {
      const handleClick = vi.fn();
      const { user } = render(
        <React.Fragment>
          <Fab aria-label="Add" onClick={handleClick}>
            {icon}
          </Fab>
          <div data-testid="outside" />
        </React.Fragment>,
      );
      const fab = screen.getByRole('button', { name: 'Add' });

      // Press on the Fab, move away, then release: nothing runs.
      await user.pointer([
        { keys: '[MouseLeft>]', target: fab },
        { target: screen.getByTestId('outside') },
        { keys: '[/MouseLeft]' },
      ]);
      expect(handleClick).toHaveBeenCalledTimes(0);

      await user.click(fab);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('2.5.3 Label in Name: an extended Fab takes its name from the visible text', () => {
      render(
        <Fab variant="extended">
          {icon}
          Navigate
        </Fab>,
      );

      expect(screen.getByRole('button')).toHaveAccessibleName('Navigate');
    });

    it('3.2.1 On Focus: moving keyboard focus to the Fab does not activate it', async () => {
      const handleClick = vi.fn();
      const { user } = render(
        <Fab aria-label="Add" onClick={handleClick}>
          {icon}
        </Fab>,
      );

      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
      expect(handleClick).toHaveBeenCalledTimes(0);
    });

    it('3.2.2 On Input: a toggle activated with Enter changes aria-pressed and keeps focus', async () => {
      function ToggleFab() {
        const [pressed, setPressed] = React.useState(false);
        return (
          <Fab
            aria-label="Favorite"
            aria-pressed={pressed}
            onClick={() => setPressed((previous) => !previous)}
          >
            {icon}
          </Fab>
        );
      }
      const { user } = render(<ToggleFab />);
      const fab = screen.getByRole('button', { name: 'Favorite' });

      await user.tab();
      expect(fab).to.have.attribute('aria-pressed', 'false');

      await user.keyboard('{Enter}');
      expect(fab).to.have.attribute('aria-pressed', 'true');
      expect(fab).toHaveFocus();

      await user.keyboard('{Enter}');
      expect(fab).to.have.attribute('aria-pressed', 'false');
      expect(fab).toHaveFocus();
    });

    describe('4.1.2 Name, Role, Value', () => {
      it('renders a native button with the correct role and name', () => {
        render(<Fab aria-label="Add">{icon}</Fab>);

        expect(screen.getByRole('button', { name: 'Add' })).to.have.tagName('button');
      });

      it('exposes the link role when rendered as an anchor', () => {
        render(
          <Fab href="/compose" aria-label="Compose">
            {icon}
          </Fab>,
        );

        expect(screen.getByRole('link', { name: 'Compose' })).to.have.tagName('a');
      });

      it('reflects the disabled state', () => {
        render(
          <Fab aria-label="Add" disabled>
            {icon}
          </Fab>,
        );

        expect(screen.getByRole('button', { name: 'Add' })).to.have.property('disabled', true);
      });

      it('exposes the pressed state of a toggle Fab', () => {
        render(
          <Fab aria-label="Favorite" aria-pressed>
            {icon}
          </Fab>,
        );

        expect(screen.getByRole('button', { name: 'Favorite', pressed: true })).not.to.equal(null);
      });
    });
  });
});
