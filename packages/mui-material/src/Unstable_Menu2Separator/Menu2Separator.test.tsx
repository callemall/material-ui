import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import { describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import { StyledEngineProvider } from '@mui/styled-engine';
import Divider from '@mui/material/Divider';
import { createTheme, styled, ThemeProvider } from '@mui/material/styles';
import Menu2 from '@mui/material/Unstable_Menu2';
import type {
  Menu2SeparatorOwnerState,
  Menu2SeparatorProps,
} from '@mui/material/Unstable_Menu2Separator';
import Menu2Separator, {
  menu2SeparatorClasses as classes,
} from '@mui/material/Unstable_Menu2Separator';
import describeConformance from '../../test/describeConformance';

describe('<Menu2Separator />', () => {
  const { render } = createRenderer();

  describeConformance(<Menu2Separator />, () => ({
    classes,
    render: (node) =>
      render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>{node}</Menu2Popup>
        </Menu2>,
      ),
    getRootElement: ({ baseElement }) => baseElement.querySelector(`.${classes.root}`),
    refInstanceof: window.HTMLDivElement,
    skip: ['componentProp'],
    slots: { root: { expectedClassName: classes.root } },
    muiName: 'MuiMenu2Separator',
    testVariantProps: { orientation: 'vertical' },
  }));

  it('merges custom render props, refs, and handlers without private props', async () => {
    const separatorRef = React.createRef<HTMLElement>();
    const renderRef = React.createRef<HTMLSpanElement>();
    const slotRef = React.createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const onRenderClick = vi.fn();
    const onSlotClick = vi.fn();
    let received: string[] = [];
    const CustomRoot = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
      function CustomRoot(props, ref) {
        received = Object.keys(props);
        return <span {...props} ref={ref} />;
      },
    );
    const { container, user, unmount } = render(
      <Menu2Separator
        ref={separatorRef}
        onClick={onClick}
        className="external-separator"
        title="Section boundary"
        slotProps={{ root: { ref: slotRef, onClick: onSlotClick, className: 'slot-separator' } }}
        render={
          <CustomRoot
            ref={renderRef}
            onClick={onRenderClick}
            className="custom-separator"
            data-custom="value"
          />
        }
      />,
    );
    const separator = screen.getByRole('separator');
    expect(separator.tagName).to.equal('SPAN');
    expect(container.firstElementChild).to.equal(separator);
    expect(separator.childElementCount).to.equal(0);
    expect(separatorRef.current).to.equal(separator);
    expect(renderRef.current).to.equal(separator);
    expect(slotRef.current).to.equal(separator);
    expect(separator).to.have.attribute('title', 'Section boundary');
    expect(separator).to.have.attribute('data-custom', 'value');
    [
      classes.root,
      'MuiDivider-root',
      'external-separator',
      'custom-separator',
      'slot-separator',
    ].forEach((className) => expect(separator).to.have.class(className));
    [
      'component',
      'orientation',
      'variant',
      'absolute',
      'flexItem',
      'ownerState',
      'sx',
      'internalRender',
      'internalRenderState',
    ].forEach((prop) => expect(received).not.to.include(prop));
    await user.click(separator);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onRenderClick).toHaveBeenCalledTimes(1);
    expect(onSlotClick).toHaveBeenCalledTimes(1);
    unmount();
    expect(separatorRef.current).to.equal(null);
    expect(renderRef.current).to.equal(null);
    expect(slotRef.current).to.equal(null);
  });

  (['horizontal', 'vertical'] as const).forEach((orientation) => {
    (['default', 'element', 'Divider callback'] as const).forEach((root) => {
      it(`keeps ${orientation} semantics and styles with a ${root} root`, () => {
        const states: object[] = [];
        let renderProp: Menu2SeparatorProps['render'];
        if (root === 'element') {
          renderProp = <span />;
        } else if (root === 'Divider callback') {
          renderProp = (props, state) => {
            states.push(state);
            return <Divider {...props} orientation={state.orientation} />;
          };
        }
        render(<Menu2Separator orientation={orientation} render={renderProp} />);
        const separator = screen.getByRole('separator');
        expect(separator).to.have.attribute('aria-orientation', orientation);
        expect(separator).to.have.attribute('data-orientation', orientation);
        expect(separator).to.have.class('MuiDivider-root');
        const styles = getComputedStyle(separator);
        if (orientation === 'vertical') {
          expect(separator).to.have.class('MuiDivider-vertical');
          expect(styles.borderBottomWidth).to.equal('0px');
          expect(styles.borderRightWidth).not.to.equal('0px');
        } else {
          expect(separator).not.to.have.class('MuiDivider-vertical');
          expect(styles.borderBottomWidth).not.to.equal('0px');
          expect(styles.borderRightWidth).to.equal('0px');
        }
        if (root === 'Divider callback') {
          expect(states.length).to.be.greaterThan(0);
          states.forEach((state) => expect(state).to.deep.equal({ orientation }));
        }
      });
    });
  });

  (['horizontal', 'vertical'] as const).forEach((orientation) => {
    [false, true].forEach((custom) => {
      it(`preserves ${orientation} semantics with a ${custom ? 'custom' : 'host'} root slot without Material styles`, async () => {
        const renderSeparator = vi.fn(() => <span />);
        const separatorRef = React.createRef<HTMLElement>();
        const slotRef = React.createRef<HTMLDivElement>();
        const onClick = vi.fn();
        const onSlotClick = vi.fn();
        let received: string[] = [];
        const CustomSeparator = React.forwardRef<
          HTMLDivElement,
          React.HTMLAttributes<HTMLDivElement> & {
            ownerState?: Menu2SeparatorOwnerState;
            sx?: unknown;
          }
        >(function CustomSeparator({ ownerState, sx, ...props }, ref) {
          received = Object.keys(props);
          return <div {...props} ref={ref} data-root-orientation={ownerState?.orientation} />;
        });
        const theme = createTheme({
          components: {
            MuiDivider: { styleOverrides: { root: { marginLeft: '11px' } } },
            MuiMenu2Separator: { styleOverrides: { root: { marginBottom: '13px' } } },
          },
        });
        const { user, unmount } = render(
          <ThemeProvider theme={theme}>
            <Menu2Separator
              ref={separatorRef}
              orientation={orientation}
              absolute
              flexItem
              textAlign="right"
              variant="inset"
              onClick={onClick}
              render={renderSeparator}
              slots={{ root: custom ? CustomSeparator : 'div' }}
              slotProps={{
                root: (ownerState) => ({
                  ref: slotRef,
                  onClick: onSlotClick,
                  'data-slot-orientation': ownerState.orientation,
                  'data-slot-variant': ownerState.variant,
                  style: { opacity: 0.7 },
                }),
              }}
              style={{ color: 'red', opacity: 0.4 }}
              sx={{ marginRight: '31px' }}
            >
              Section
            </Menu2Separator>
          </ThemeProvider>,
        );
        const separator = screen.getByRole('separator');
        expect(separatorRef.current).to.equal(separator);
        expect(slotRef.current).to.equal(separator);
        expect(separator).to.have.attribute('aria-orientation', orientation);
        expect(separator).to.have.attribute('data-orientation', orientation);
        expect(separator).to.have.attribute('data-slot-orientation', orientation);
        expect(separator).to.have.attribute('data-slot-variant', 'inset');
        if (custom) {
          expect(separator).to.have.attribute('data-root-orientation', orientation);
        }
        expect(separator).to.have.class(classes.root);
        expect(separator).not.to.have.class('MuiDivider-root');
        expect(separator).to.have.text('Section');
        expect(separator.querySelector('.MuiDivider-wrapper')).to.equal(null);
        expect(separator.style.color).to.equal('red');
        expect(separator.style.opacity).to.equal('0.7');
        const styles = getComputedStyle(separator);
        expect(styles.marginTop).not.to.equal('8px');
        expect(styles.marginLeft).not.to.equal('11px');
        expect(styles.marginBottom).not.to.equal('13px');
        expect(styles.marginRight).not.to.equal('31px');
        expect(renderSeparator).not.toHaveBeenCalled();
        [
          'component',
          'orientation',
          'variant',
          'absolute',
          'flexItem',
          'textAlign',
          'internalRender',
          'internalRenderState',
        ].forEach((prop) => {
          expect(separator).not.to.have.attribute(prop);
          expect(received).not.to.include(prop);
        });
        await user.click(separator);
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onSlotClick).toHaveBeenCalledTimes(1);
        unmount();
        expect(separatorRef.current).to.equal(null);
        expect(slotRef.current).to.equal(null);
      });
    });
  });

  it('keeps theme defaults, variants, and sx with the resolved render orientation', () => {
    const states: object[] = [];
    const theme = createTheme({
      spacing: 10,
      components: {
        MuiMenu2Separator: {
          defaultProps: {
            render: (props, state) => {
              states.push(state);
              return <span {...props} />;
            },
          },
          styleOverrides: { root: { marginLeft: '13px' } },
          variants: [{ props: { title: 'Section' }, style: { marginBottom: '19px' } }],
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2Separator
          title="Section"
          sx={[false, (t) => ({ marginRight: t.spacing(3) })]}
          slotProps={{ root: { sx: { paddingLeft: '23px' } } }}
        />
      </ThemeProvider>,
    );
    const separator = screen.getByRole('separator');
    expect(separator.tagName).to.equal('SPAN');
    expect(separator).to.have.class(classes.root);
    expect(separator).to.have.class('MuiDivider-root');
    const styles = getComputedStyle(separator);
    expect(styles.marginTop).to.equal('10px');
    expect(styles.marginLeft).to.equal('13px');
    expect(styles.marginBottom).to.equal('19px');
    expect(styles.marginRight).to.equal('30px');
    expect(styles.paddingLeft).to.equal('23px');
    expect(states.length).to.be.greaterThan(0);
    states.forEach((state) => expect(state).to.deep.equal({ orientation: 'horizontal' }));
    expect(separator).not.to.have.attribute('ownerState');
    expect(separator).not.to.have.attribute('sx');
  });

  it('applies flexItem to a vertical separator with a custom host root', () => {
    render(<Menu2Separator orientation="vertical" flexItem render={<span />} />);
    const separator = screen.getByRole('separator');
    expect(separator.tagName).to.equal('SPAN');
    expect(separator).to.have.attribute('aria-orientation', 'vertical');
    expect(separator).to.have.class('MuiDivider-vertical');
    expect(separator).to.have.class('MuiDivider-flexItem');
    expect(getComputedStyle(separator).alignSelf).to.equal('stretch');
    expect(getComputedStyle(separator).borderBottomWidth).to.equal('0px');
    expect(getComputedStyle(separator).borderRightWidth).not.to.equal('0px');
    expect(separator).not.to.have.attribute('flexItem');
  });

  it('uses classic visual defaults unless the Menu2 props override them', () => {
    const theme = createTheme({
      spacing: 10,
      components: {
        MuiDivider: {
          defaultProps: { absolute: true, flexItem: true, textAlign: 'right', variant: 'middle' },
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2Separator aria-label="Default" render={<span />}>
          Default
        </Menu2Separator>
        <Menu2Separator
          absolute={false}
          flexItem={false}
          textAlign="left"
          variant="inset"
          aria-label="Override"
          render={<span />}
        >
          Override
        </Menu2Separator>
      </ThemeProvider>,
    );
    const defaultSeparator = screen.getByRole('separator', { name: 'Default' });
    [
      'MuiDivider-absolute',
      'MuiDivider-flexItem',
      'MuiDivider-textAlignRight',
      'MuiDivider-middle',
    ].forEach((className) => expect(defaultSeparator).to.have.class(className));
    expect(getComputedStyle(defaultSeparator).position).to.equal('absolute');
    expect(getComputedStyle(defaultSeparator).alignSelf).to.equal('stretch');
    expect(getComputedStyle(defaultSeparator).marginLeft).to.equal('20px');

    const overrideSeparator = screen.getByRole('separator', { name: 'Override' });
    expect(overrideSeparator).to.have.class('MuiDivider-textAlignLeft');
    expect(overrideSeparator).to.have.class('MuiDivider-inset');
    [
      'MuiDivider-absolute',
      'MuiDivider-flexItem',
      'MuiDivider-textAlignRight',
      'MuiDivider-middle',
    ].forEach((className) => expect(overrideSeparator).not.to.have.class(className));
    expect(getComputedStyle(overrideSeparator).position).not.to.equal('absolute');
    expect(getComputedStyle(overrideSeparator).alignSelf).not.to.equal('stretch');
    expect(getComputedStyle(overrideSeparator).marginLeft).to.equal('52px');
    expect(defaultSeparator).to.have.text('Default');
    expect(overrideSeparator).to.have.text('Override');
    [defaultSeparator, overrideSeparator].forEach((separator) => {
      expect(separator.querySelectorAll('.MuiDivider-wrapper')).to.have.length(1);
    });
  });

  describe.skipIf(isJsdom())('vertical spacing', () => {
    const cases: {
      name: string;
      props?: Menu2SeparatorProps;
      overrides?: { marginTop: number; marginBottom: number };
      expected: { marginTop: string; marginBottom: string };
    }[] = [
      { name: 'default', expected: { marginTop: '10px', marginBottom: '10px' } },
      {
        name: 'sx',
        props: { sx: { mt: 2, mb: 3 } },
        expected: { marginTop: '20px', marginBottom: '30px' },
      },
      {
        name: 'render element with top-level sx',
        props: { render: <Divider />, sx: { mt: 2, mb: 3 } },
        expected: { marginTop: '20px', marginBottom: '30px' },
      },
      {
        name: 'theme overrides',
        overrides: { marginTop: 13, marginBottom: 17 },
        expected: { marginTop: '13px', marginBottom: '17px' },
      },
    ];

    [false, true].forEach((modularCssLayers) => {
      cases.forEach(({ name, props, overrides, expected }) => {
        it(`uses ${name} margins (modularCssLayers: ${modularCssLayers})`, () => {
          const theme = createTheme({
            spacing: 10,
            modularCssLayers,
            components: { MuiMenu2Separator: { styleOverrides: { root: overrides } } },
          });
          render(
            <StyledEngineProvider enableCssLayer={modularCssLayers}>
              <ThemeProvider theme={theme}>
                <Menu2Separator {...props} />
              </ThemeProvider>
            </StyledEngineProvider>,
          );

          expect(screen.getByRole('separator')).toHaveComputedStyle(expected);
        });
      });

      it(`uses top-level sx with a custom Divider (modularCssLayers: ${modularCssLayers})`, () => {
        const CustomRoot = styled(Divider)({ marginTop: 31, marginBottom: 37 });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={createTheme({ modularCssLayers })}>
              <Menu2Separator
                render={<CustomRoot />}
                sx={{ marginTop: '13px', marginBottom: '17px' }}
              />
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        expect(screen.getByRole('separator')).toHaveComputedStyle({
          marginTop: '13px',
          marginBottom: '17px',
        });
      });

      it(`uses the Menu2 inset with a Divider render element (modularCssLayers: ${modularCssLayers})`, () => {
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={createTheme({ modularCssLayers })}>
              <Menu2Separator variant="inset" render={<Divider />} />
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        const separator = screen.getByRole('separator');
        expect(separator).to.have.class('MuiDivider-inset');
        expect(separator).toHaveComputedStyle({ marginLeft: '52px' });
      });

      it(`uses the Menu2 inset for a MuiDivider inset default (modularCssLayers: ${modularCssLayers})`, () => {
        const theme = createTheme({
          modularCssLayers,
          components: { MuiDivider: { defaultProps: { variant: 'inset' } } },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <Menu2Separator />
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        const separator = screen.getByRole('separator');
        expect(separator).to.have.class('MuiDivider-inset');
        expect(separator).toHaveComputedStyle({ marginLeft: '52px' });
      });
    });
  });

  describe.skipIf(isJsdom())('inset spacing', () => {
    const cases: {
      name: string;
      props?: Partial<Menu2SeparatorProps>;
      overrides?: React.CSSProperties;
      expected: string;
    }[] = [
      { name: 'the default', expected: '52px' },
      { name: 'sx', props: { sx: { marginLeft: '40px' } }, expected: '40px' },
      { name: 'theme overrides', overrides: { marginLeft: 44 }, expected: '44px' },
    ];

    [false, true].forEach((modularCssLayers) => {
      cases.forEach(({ name, props, overrides, expected }) => {
        it(`uses ${name} inset (modularCssLayers: ${modularCssLayers})`, () => {
          const theme = createTheme({
            modularCssLayers,
            components: { MuiMenu2Separator: { styleOverrides: { root: overrides } } },
          });
          render(
            <StyledEngineProvider enableCssLayer={modularCssLayers}>
              <ThemeProvider theme={theme}>
                <Menu2Separator variant="inset" {...props} />
              </ThemeProvider>
            </StyledEngineProvider>,
          );

          expect(screen.getByRole('separator')).toHaveComputedStyle({ marginLeft: expected });
        });
      });
    });
  });
});
