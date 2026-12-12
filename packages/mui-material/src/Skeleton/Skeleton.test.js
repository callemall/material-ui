import { describe, it, expect } from 'vitest';
import { createRenderer, isJsdom, screen, within } from '@mui/internal-test-utils';
import Skeleton, { skeletonClasses as classes } from '@mui/material/Skeleton';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';

describe('<Skeleton />', () => {
  const { render } = createRenderer();

  describeConformance(<Skeleton />, () => ({
    classes,
    inheritComponent: 'span',
    render,
    refInstanceof: window.HTMLSpanElement,
    muiName: 'MuiSkeleton',
    testVariantProps: { variant: 'circular', animation: 'wave' },
  }));

  it('should render', () => {
    const { container } = render(<Skeleton />);

    expect(container.firstChild).to.have.class(classes.root);
  });

  it.skipIf(isJsdom())('disables pulse animation when reduced motion is always', () => {
    const theme = createTheme({
      motion: {
        reducedMotion: 'always',
      },
    });
    const { container } = render(
      <ThemeProvider theme={theme}>
        <Skeleton animation="pulse" />
      </ThemeProvider>,
    );

    expect(window.getComputedStyle(container.firstChild).animationName).to.equal('none');
  });

  it.skipIf(isJsdom())('disables wave animation when reduced motion is always', () => {
    const theme = createTheme({
      motion: {
        reducedMotion: 'always',
      },
    });
    const { container } = render(
      <ThemeProvider theme={theme}>
        <Skeleton animation="wave" />
      </ThemeProvider>,
    );

    const wave = window.getComputedStyle(container.firstChild, '::after');

    expect(wave.animationName).to.equal('none');
    expect(wave.display).to.equal('none');
  });

  it('should get withChildren class when passed children', () => {
    const { container } = render(
      <Skeleton>
        <span />
      </Skeleton>,
    );

    expect(container.firstChild).to.have.class(classes.withChildren);
  });

  it('should get fitContent class when passed children and no width', () => {
    const { container: containerWithoutWidth } = render(
      <Skeleton>
        <span />
      </Skeleton>,
    );

    expect(containerWithoutWidth.firstChild).to.have.class(classes.fitContent);

    const { container: containerWithWidth } = render(
      <Skeleton width="100">
        <span />
      </Skeleton>,
    );

    expect(containerWithWidth.firstChild).not.to.have.class(classes.fitContent);
  });

  it('should get heightAuto class when passed children and no height', () => {
    const { container: containerWithoutHeight } = render(
      <Skeleton>
        <span />
      </Skeleton>,
    );

    expect(containerWithoutHeight.firstChild).to.have.class(classes.heightAuto);

    const { container: containerWithHeight } = render(
      <Skeleton height="100">
        <span />
      </Skeleton>,
    );

    expect(containerWithHeight.firstChild).not.to.have.class(classes.heightAuto);
  });

  // Deterministic checks for the WCAG success criteria the report rates as
  // automatable. See packages/mui-material/src/Skeleton/accessibility.md.
  describe('WCAG 2.2 conformance', () => {
    describe('1.3.1 Info and Relationships', () => {
      it('adds no role or ARIA attribute of its own', () => {
        const { container } = render(<Skeleton />);
        const root = container.firstChild;

        expect(root).not.to.have.attribute('role');
        expect(root.getAttributeNames().filter((name) => name.startsWith('aria-'))).to.deep.equal(
          [],
        );
      });

      it.skipIf(isJsdom())(
        'exposes nothing for the placeholders, then the content once it replaces them',
        () => {
          function Profile({ loading }) {
            return (
              <section aria-label="Profile" aria-busy={loading}>
                {loading ? <Skeleton data-testid="placeholder" width={120} /> : <h2>Ted</h2>}
              </section>
            );
          }

          const { setProps } = render(<Profile loading />);

          const busyRegion = screen.getByRole('region', { name: 'Profile', busy: true });
          expect(screen.getByTestId('placeholder')).not.to.equal(null);
          expect(within(busyRegion).queryAllByRole('heading')).to.have.length(0);

          setProps({ loading: false });

          const loadedRegion = screen.getByRole('region', { name: 'Profile', busy: false });
          expect(screen.queryByTestId('placeholder')).to.equal(null);
          expect(within(loadedRegion).getByRole('heading', { name: 'Ted' })).not.to.equal(null);
        },
      );

      it.skipIf(isJsdom())('hides wrapped children from assistive technology', () => {
        render(
          <Skeleton data-testid="skeleton">
            <button type="button">Wrapped</button>
          </Skeleton>,
        );

        expect(window.getComputedStyle(screen.getByText('Wrapped')).visibility).to.equal('hidden');
        expect(screen.queryByRole('button', { name: 'Wrapped' })).to.equal(null);
      });
    });
  });
});
