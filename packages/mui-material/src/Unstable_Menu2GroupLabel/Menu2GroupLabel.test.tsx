import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import { describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import { StyledEngineProvider } from '@mui/styled-engine';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Group from '@mui/material/Unstable_Menu2Group';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import Menu2RadioItem from '@mui/material/Unstable_Menu2RadioItem';
import Menu2GroupLabel, {
  menu2GroupLabelClasses as classes,
} from '@mui/material/Unstable_Menu2GroupLabel';
import describeConformance from '../../test/describeConformance';

const groupCases = [
  { name: 'Group', Group: Menu2Group, item: <Menu2Item>Profile</Menu2Item> },
  {
    name: 'RadioGroup',
    Group: Menu2RadioGroup,
    item: <Menu2RadioItem value="profile">Profile</Menu2RadioItem>,
  },
];

describe('<Menu2GroupLabel />', () => {
  const { render } = createRenderer();

  describeConformance(<Menu2GroupLabel>Section</Menu2GroupLabel>, () => ({
    classes,
    render: (node) =>
      render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Group>{node}</Menu2Group>
          </Menu2Popup>
        </Menu2>,
      ),
    getRootElement: ({ baseElement }) => baseElement.querySelector(`.${classes.root}`),
    refInstanceof: window.HTMLDivElement,
    skip: ['componentProp'],
    slots: { root: { expectedClassName: classes.root } },
    muiName: 'MuiMenu2GroupLabel',
    testVariantProps: { 'data-variant': 'probe' },
  }));

  it('passes the props to the slotProps.root callback', () => {
    render(
      <Menu2 defaultOpen modal={false}>
        <Menu2Popup anchor={document.body}>
          <Menu2Group>
            <Menu2GroupLabel
              inset
              slotProps={{
                root: (ownerState) => ({ 'data-slot-inset': String(ownerState.inset) }),
              }}
            >
              Account
            </Menu2GroupLabel>
          </Menu2Group>
        </Menu2Popup>
      </Menu2>,
    );
    expect(screen.getByText('Account')).to.have.attribute('data-slot-inset', 'true');
  });

  groupCases.forEach(({ name, Group, item }) => {
    [false, true].forEach((replaceRoot) => {
      [false, true].forEach((callback) => {
        it(`registers the ${name} label id from ${callback ? 'callback' : 'object'} slot props, replacement=${replaceRoot}`, () => {
          const rootProps = { id: 'slot-label' };
          render(
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body}>
                <Group>
                  <Menu2GroupLabel
                    id="top-level-label"
                    slots={replaceRoot ? { root: 'div' } : undefined}
                    slotProps={{ root: callback ? () => rootProps : rootProps }}
                  >
                    Account
                  </Menu2GroupLabel>
                  {item}
                </Group>
              </Menu2Popup>
            </Menu2>,
          );
          const label = screen.getByText('Account');
          const group = screen.getByRole('group', { name: 'Account' });
          expect(label.id).to.equal('slot-label');
          expect(group).to.have.attribute('aria-labelledby', label.id);
          expect(label.parentElement).to.equal(group);
        });
      });
    });

    it(`registers the ${name} label id from a render element`, () => {
      render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Group>
              <Menu2GroupLabel
                id="top-level-label"
                render={<p id="render-label" />}
                slotProps={{ root: { id: 'slot-label' } }}
              >
                Account
              </Menu2GroupLabel>
              {item}
            </Group>
          </Menu2Popup>
        </Menu2>,
      );
      const label = screen.getByText('Account');
      const group = screen.getByRole('group', { name: 'Account' });
      expect(label.id).to.equal('render-label');
      expect(group).to.have.attribute('aria-labelledby', label.id);
    });

    [undefined, 'top-level-label'].forEach((id) => {
      it(`keeps the ${name} label association when the root-slot id is undefined, explicit id=${Boolean(id)}`, () => {
        render(
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body}>
              <Group>
                <Menu2GroupLabel id={id} slotProps={{ root: { id: undefined } }}>
                  Account
                </Menu2GroupLabel>
                {item}
              </Group>
            </Menu2Popup>
          </Menu2>,
        );
        const label = screen.getByText('Account');
        const group = screen.getByRole('group', { name: 'Account' });
        expect(label.id).not.to.equal('');
        if (id) {
          expect(label.id).to.equal(id);
        }
        expect(group).to.have.attribute('aria-labelledby', label.id);
      });
    });
  });

  groupCases.forEach(({ name, Group, item }) => {
    it(`keeps the ${name} label association, refs, and handlers on a custom render element`, async () => {
      const labelRef = React.createRef<HTMLElement>();
      const renderRef = React.createRef<HTMLHeadingElement>();
      const slotRef = React.createRef<HTMLDivElement>();
      const onClick = vi.fn();
      const onRenderClick = vi.fn();
      const onSlotClick = vi.fn();
      let received: string[] = [];
      const CustomLabel = React.forwardRef<
        HTMLHeadingElement,
        React.HTMLAttributes<HTMLHeadingElement>
      >(function CustomLabel(props, ref) {
        received = Object.keys(props);
        return (
          <h3 {...props} ref={ref}>
            {props.children}
          </h3>
        );
      });
      const { user, unmount } = render(
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Group>
              <Menu2GroupLabel
                ref={labelRef}
                onClick={onClick}
                className="external-label"
                title="Account actions"
                slotProps={{
                  root: { ref: slotRef, onClick: onSlotClick, className: 'slot-label' },
                }}
                render={
                  <CustomLabel
                    ref={renderRef}
                    onClick={onRenderClick}
                    className="custom-label"
                    data-custom="value"
                  />
                }
              >
                Account
              </Menu2GroupLabel>
              {item}
            </Group>
          </Menu2Popup>
        </Menu2>,
      );
      const group = screen.getByRole('group', { name: 'Account' });
      const label = screen.getByText('Account');
      expect(label.tagName).to.equal('H3');
      expect(labelRef.current).to.equal(label);
      expect(renderRef.current).to.equal(label);
      expect(slotRef.current).to.equal(label);
      expect(label.parentElement).to.equal(group);
      expect(label.id).not.to.equal('');
      expect(group).to.have.attribute('aria-labelledby', label.id);
      expect(label).to.have.attribute('aria-hidden', 'true');
      expect(label).to.have.attribute('title', 'Account actions');
      expect(label).to.have.attribute('data-custom', 'value');
      [classes.root, 'external-label', 'custom-label', 'slot-label'].forEach((className) =>
        expect(label).to.have.class(className),
      );
      expect(label.className).not.to.include('MuiListSubheader');
      expect(getComputedStyle(label).lineHeight).to.equal('48px');
      expect(getComputedStyle(label).paddingLeft).to.equal('16px');
      expect(getComputedStyle(label).position).not.to.equal('sticky');
      [
        'color',
        'component',
        'disableGutters',
        'inset',
        'ownerState',
        'sx',
        'internalRender',
        'internalRenderState',
      ].forEach((prop) => expect(received).not.to.include(prop));

      await user.click(label);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onRenderClick).toHaveBeenCalledTimes(1);
      expect(onSlotClick).toHaveBeenCalledTimes(1);
      unmount();
      expect(labelRef.current).to.equal(null);
      expect(renderRef.current).to.equal(null);
      expect(slotRef.current).to.equal(null);
    });
  });

  groupCases.forEach(({ name, Group, item }) => {
    it(`keeps the ${name} label association and Material styles with a render callback`, () => {
      const states: object[] = [];
      const theme = createTheme({
        spacing: 10,
        components: {
          MuiMenu2GroupLabel: {
            defaultProps: {
              render: (props, state) => {
                states.push(state);
                return <h3 {...props}>{props.children}</h3>;
              },
            },
            styleOverrides: { root: { paddingTop: '13px' } },
            variants: [{ props: { title: 'Actions' }, style: { paddingBottom: '19px' } }],
          },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <Menu2 defaultOpen modal={false}>
            <Menu2Popup anchor={document.body}>
              <Group>
                <Menu2GroupLabel
                  title="Actions"
                  sx={[false, (t) => ({ paddingRight: t.spacing(3) })]}
                  slotProps={{ root: { sx: { marginLeft: '23px' } } }}
                >
                  Account
                </Menu2GroupLabel>
                {item}
              </Group>
            </Menu2Popup>
          </Menu2>
        </ThemeProvider>,
      );
      const group = screen.getByRole('group', { name: 'Account' });
      const label = screen.getByText('Account');
      expect(label.tagName).to.equal('H3');
      expect(label.id).not.to.equal('');
      expect(group).to.have.attribute('aria-labelledby', label.id);
      expect(label).to.have.attribute('aria-hidden', 'true');
      const styles = getComputedStyle(label);
      expect(label.className).not.to.include('MuiListSubheader');
      expect(styles.lineHeight).to.equal('48px');
      expect(styles.paddingLeft).to.equal('16px');
      expect(styles.position).not.to.equal('sticky');
      expect(styles.paddingTop).to.equal('13px');
      expect(styles.paddingBottom).to.equal('19px');
      expect(styles.paddingRight).to.equal('30px');
      expect(styles.marginLeft).to.equal('23px');
      expect(states.length).to.be.greaterThan(0);
      states.forEach((state) => expect(state).to.deep.equal({}));
      expect(label).not.to.have.attribute('ownerState');
      expect(label).not.to.have.attribute('sx');
    });
  });

  groupCases.forEach(({ name, Group, item }) => {
    [false, true].forEach((custom) => {
      it(`replaces the ${name} label root with a ${custom ? 'custom' : 'host'} slot without Material styles`, async () => {
        const renderLabel = vi.fn(() => <span />);
        const labelRef = React.createRef<HTMLElement>();
        const slotRef = React.createRef<HTMLDivElement>();
        const onClick = vi.fn();
        const onSlotClick = vi.fn();
        let received: string[] = [];
        const CustomLabel = React.forwardRef<
          HTMLDivElement,
          React.HTMLAttributes<HTMLDivElement> & { ownerState?: unknown; sx?: unknown }
        >(function CustomLabel({ ownerState, sx, ...props }, ref) {
          received = Object.keys(props);
          return <div {...props} ref={ref} />;
        });
        const theme = createTheme({
          components: {
            MuiMenu2GroupLabel: { styleOverrides: { root: { paddingBottom: '13px' } } },
          },
        });
        const { user, unmount } = render(
          <ThemeProvider theme={theme}>
            <Menu2 defaultOpen modal={false}>
              <Menu2Popup anchor={document.body}>
                <Group>
                  <Menu2GroupLabel
                    ref={labelRef}
                    color="primary"
                    disableGutters
                    inset
                    onClick={onClick}
                    render={renderLabel}
                    slots={{ root: custom ? CustomLabel : 'div' }}
                    slotProps={{
                      root: {
                        ref: slotRef,
                        onClick: onSlotClick,
                        // The cast passes data-* without a DataAttributesOverrides augmentation.
                        ...({ 'data-label': 'slot' } as object),
                      },
                    }}
                    sx={{ paddingLeft: '31px' }}
                  >
                    Account
                  </Menu2GroupLabel>
                  {item}
                </Group>
              </Menu2Popup>
            </Menu2>
          </ThemeProvider>,
        );
        const group = screen.getByRole('group', { name: 'Account' });
        const label = screen.getByText('Account');
        expect(labelRef.current).to.equal(label);
        expect(slotRef.current).to.equal(label);
        expect(label.parentElement).to.equal(group);
        expect(label.id).not.to.equal('');
        expect(group).to.have.attribute('aria-labelledby', label.id);
        expect(label).to.have.attribute('aria-hidden', 'true');
        expect(label).to.have.attribute('data-label', 'slot');
        expect(label).to.have.class(classes.root);
        const styles = getComputedStyle(label);
        expect(styles.lineHeight).not.to.equal('48px');
        expect(styles.paddingBottom).not.to.equal('13px');
        expect(styles.paddingLeft).not.to.equal('31px');
        expect(renderLabel).not.toHaveBeenCalled();
        [
          'color',
          'component',
          'disableGutters',
          'inset',
          'internalRender',
          'internalRenderState',
        ].forEach((prop) => {
          expect(label).not.to.have.attribute(prop);
          expect(received).not.to.include(prop);
        });
        await user.click(label);
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onSlotClick).toHaveBeenCalledTimes(1);
        unmount();
        expect(labelRef.current).to.equal(null);
        expect(slotRef.current).to.equal(null);
      });
    });
  });

  it('applies top-level visual props to default, element, and callback roots', () => {
    const theme = createTheme({ palette: { primary: { main: 'rgb(1, 2, 3)' } } });
    const renderCases = [
      { name: 'Default', render: undefined },
      { name: 'Element', render: <span /> },
      {
        name: 'Callback',
        render: (props: React.HTMLAttributes<HTMLElement>, state: object) => {
          expect(state).to.deep.equal({});
          expect(props).not.to.have.property('color');
          expect(props).not.to.have.property('disableGutters');
          expect(props).not.to.have.property('inset');
          return <span {...props} />;
        },
      },
    ];
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            {renderCases.map(({ name, render: renderProp }) => (
              <Menu2Group key={name}>
                <Menu2GroupLabel
                  color="primary"
                  disableGutters
                  inset
                  sx={{ paddingRight: '30px', paddingTop: '23px' }}
                  render={renderProp}
                >
                  {name}
                </Menu2GroupLabel>
              </Menu2Group>
            ))}
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );
    renderCases.forEach(({ name }) => {
      const label = screen.getByText(name);
      expect(label.tagName).to.equal(name === 'Default' ? 'DIV' : 'SPAN');
      expect(label.className).not.to.include('MuiListSubheader');
      expect(getComputedStyle(label).position).not.to.equal('sticky');
      expect(getComputedStyle(label).paddingLeft).to.equal('36px');
      expect(getComputedStyle(label).paddingRight).to.equal('30px');
      expect(getComputedStyle(label).paddingTop).to.equal('23px');
      expect(getComputedStyle(label).color).to.equal('rgb(1, 2, 3)');
      ['color', 'disableGutters', 'inset', 'ownerState', 'sx'].forEach((prop) =>
        expect(label).not.to.have.attribute(prop),
      );
      expect(
        label.className.split(/\s+/).filter((className) => className === classes.root),
      ).to.have.length(1);
    });
  });

  it('uses only the color prop for the label color', () => {
    const theme = createTheme({ palette: { primary: { main: 'rgb(1, 2, 3)' } } });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Group>
              <Menu2GroupLabel slotProps={{ root: { color: 'primary' } }}>Object</Menu2GroupLabel>
            </Menu2Group>
            <Menu2Group>
              <Menu2GroupLabel
                color="primary"
                render={<span />}
                slotProps={{ root: () => ({ color: 'inherit' }) }}
              >
                Callback
              </Menu2GroupLabel>
            </Menu2Group>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );
    expect(getComputedStyle(screen.getByText('Object')).color).to.equal('rgba(0, 0, 0, 0.6)');
    expect(getComputedStyle(screen.getByText('Callback')).color).to.equal('rgb(1, 2, 3)');
    ['Object', 'Callback'].forEach((name) =>
      expect(screen.getByText(name)).not.to.have.attribute('color'),
    );
  });

  it('does not apply MuiListSubheader theme defaults, styles, or variants', () => {
    const theme = createTheme({
      components: {
        MuiListSubheader: {
          defaultProps: { color: 'primary', disableGutters: true, inset: true },
          styleOverrides: {
            root: { backgroundColor: 'rgb(9, 8, 7)' },
            colorInherit: { fontStyle: 'italic' },
            gutters: { paddingRight: '7px' },
            inset: { paddingBottom: '5px' },
          },
          variants: [{ props: { inset: true }, style: { paddingTop: '11px' } }],
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Group>
              <Menu2GroupLabel>Default</Menu2GroupLabel>
            </Menu2Group>
            <Menu2Group>
              <Menu2GroupLabel render={<span />}>Element</Menu2GroupLabel>
            </Menu2Group>
            <Menu2Group>
              <Menu2GroupLabel render={(props) => <span {...props} />}>Callback</Menu2GroupLabel>
            </Menu2Group>
            <Menu2Group>
              <Menu2GroupLabel color="inherit" inset>
                Explicit
              </Menu2GroupLabel>
            </Menu2Group>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );
    ['Default', 'Element', 'Callback', 'Explicit'].forEach((name) => {
      const label = screen.getByText(name);
      const styles = getComputedStyle(label);
      expect(label.className).not.to.include('MuiListSubheader');
      expect(styles.backgroundColor).not.to.equal('rgb(9, 8, 7)');
      expect(styles.paddingRight).to.equal('16px');
      expect(styles.paddingTop).not.to.equal('11px');
      expect(styles.paddingBottom).not.to.equal('5px');
      expect(styles.fontStyle).not.to.equal('italic');
      expect(styles.position).not.to.equal('sticky');
    });
    // The ListSubheader defaults do not apply: the labels keep the default color and gutters.
    ['Default', 'Element', 'Callback'].forEach((name) => {
      const styles = getComputedStyle(screen.getByText(name));
      expect(styles.color).to.equal('rgba(0, 0, 0, 0.6)');
      expect(styles.paddingLeft).to.equal('16px');
    });
    expect(getComputedStyle(screen.getByText('Explicit')).paddingLeft).to.equal('52px');
  });

  it('applies MuiMenu2GroupLabel theme defaults, and explicit props override them', () => {
    const theme = createTheme({
      palette: { primary: { main: 'rgb(1, 2, 3)' } },
      components: {
        MuiMenu2GroupLabel: {
          defaultProps: { color: 'primary', disableGutters: true, inset: true },
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Group>
              <Menu2GroupLabel render={<span />}>Theme</Menu2GroupLabel>
            </Menu2Group>
            <Menu2Group>
              <Menu2GroupLabel color="default" disableGutters={false} inset={false}>
                Explicit
              </Menu2GroupLabel>
            </Menu2Group>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );

    const themeLabel = getComputedStyle(screen.getByText('Theme'));
    expect(themeLabel.color).to.equal('rgb(1, 2, 3)');
    expect(themeLabel.paddingLeft).to.equal('36px');
    expect(themeLabel.paddingRight).not.to.equal('16px');

    const explicitLabel = getComputedStyle(screen.getByText('Explicit'));
    expect(explicitLabel.color).to.equal('rgba(0, 0, 0, 0.6)');
    expect(explicitLabel.paddingLeft).to.equal('16px');
    expect(explicitLabel.paddingRight).to.equal('16px');
  });

  it('matches MuiMenu2GroupLabel theme variants on the resolved visual props', () => {
    const theme = createTheme({
      components: {
        MuiMenu2GroupLabel: {
          styleOverrides: { root: { fontStyle: 'italic' } },
          variants: [
            { props: { color: 'default' }, style: { textTransform: 'uppercase' } },
            { props: { color: 'primary' }, style: { backgroundColor: 'rgb(1, 2, 3)' } },
            { props: { disableGutters: false }, style: { paddingRight: '7px' } },
            { props: { disableGutters: true }, style: { marginLeft: '5px' } },
            { props: { inset: false }, style: { marginRight: '3px' } },
            { props: { inset: true }, style: { paddingTop: '11px' } },
          ],
        },
      },
    });
    render(
      <ThemeProvider theme={theme}>
        <Menu2 defaultOpen modal={false}>
          <Menu2Popup anchor={document.body}>
            <Menu2Group>
              <Menu2GroupLabel>Default</Menu2GroupLabel>
            </Menu2Group>
            <Menu2Group>
              <Menu2GroupLabel color="primary" disableGutters inset render={<span />}>
                Visual props
              </Menu2GroupLabel>
            </Menu2Group>
          </Menu2Popup>
        </Menu2>
      </ThemeProvider>,
    );

    // The variants match the default values too, as the gutters key of ListSubheader did.
    const defaultLabel = getComputedStyle(screen.getByText('Default'));
    expect(defaultLabel.fontStyle).to.equal('italic');
    expect(defaultLabel.textTransform).to.equal('uppercase');
    expect(defaultLabel.paddingRight).to.equal('7px');
    expect(defaultLabel.marginRight).to.equal('3px');
    expect(defaultLabel.backgroundColor).not.to.equal('rgb(1, 2, 3)');
    expect(defaultLabel.marginLeft).not.to.equal('5px');
    expect(defaultLabel.paddingTop).not.to.equal('11px');

    const visualLabel = getComputedStyle(screen.getByText('Visual props'));
    expect(visualLabel.fontStyle).to.equal('italic');
    expect(visualLabel.backgroundColor).to.equal('rgb(1, 2, 3)');
    expect(visualLabel.marginLeft).to.equal('5px');
    expect(visualLabel.paddingTop).to.equal('11px');
    expect(visualLabel.textTransform).not.to.equal('uppercase');
    expect(visualLabel.paddingRight).not.to.equal('7px');
    expect(visualLabel.marginRight).not.to.equal('3px');
  });

  describe.skipIf(isJsdom())('styles', () => {
    [false, true].forEach((modularCssLayers) => {
      it(`sets the label styles instead of inheriting them (modularCssLayers: ${modularCssLayers})`, () => {
        const theme = createTheme({
          modularCssLayers,
          palette: { primary: { main: 'rgb(1, 2, 3)' } },
          typography: { fontFamily: 'Courier', fontWeightMedium: 600 },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body}>
                  <Menu2Group render={<ul />}>
                    <Menu2GroupLabel render={<li />}>Default</Menu2GroupLabel>
                  </Menu2Group>
                  <Menu2Group>
                    <Menu2GroupLabel color="primary">Primary</Menu2GroupLabel>
                  </Menu2Group>
                  <Menu2Group style={{ color: 'rgb(4, 5, 6)' }}>
                    <Menu2GroupLabel color="inherit">Inherit</Menu2GroupLabel>
                  </Menu2Group>
                  <Menu2Group>
                    <Menu2GroupLabel disableGutters>Flush</Menu2GroupLabel>
                  </Menu2Group>
                  <Menu2Group>
                    <Menu2GroupLabel render={<p />}>Paragraph</Menu2GroupLabel>
                  </Menu2Group>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        // Without the label styles, the `li` inherits the list style of the `ul` and the popup color.
        expect(screen.getByText('Default')).toHaveComputedStyle({
          boxSizing: 'border-box',
          lineHeight: '48px',
          listStyleType: 'none',
          color: 'rgba(0, 0, 0, 0.6)',
          fontFamily: 'Courier',
          fontWeight: '600',
          fontSize: '14px',
          paddingLeft: '16px',
          paddingRight: '16px',
        });
        expect(screen.getByText('Primary')).toHaveComputedStyle({ color: 'rgb(1, 2, 3)' });
        expect(screen.getByText('Inherit')).toHaveComputedStyle({ color: 'rgb(4, 5, 6)' });
        expect(screen.getByText('Flush')).toHaveComputedStyle({
          paddingLeft: '0px',
          paddingRight: '0px',
        });
        // A `p` from `render` drops its browser margins.
        expect(screen.getByText('Paragraph')).toHaveComputedStyle({
          marginTop: '0px',
          marginBottom: '0px',
        });
      });
    });
  });

  describe.skipIf(isJsdom())('inset', () => {
    function textLeft(element: HTMLElement) {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      range.selectNodeContents(walker.nextNode()!);
      return range.getBoundingClientRect().left;
    }

    [false, true].forEach((modularCssLayers) => {
      it(`aligns with inset item labels (modularCssLayers: ${modularCssLayers})`, () => {
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={createTheme({ modularCssLayers })}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body}>
                  <Menu2Group>
                    <Menu2GroupLabel inset>Label</Menu2GroupLabel>
                    <Menu2Item inset>Item</Menu2Item>
                  </Menu2Group>
                  <Menu2Group>
                    <Menu2GroupLabel inset disableGutters>
                      Flush label
                    </Menu2GroupLabel>
                    <Menu2Item inset disableGutters>
                      Flush item
                    </Menu2Item>
                  </Menu2Group>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        expect(screen.getByText('Label')).toHaveComputedStyle({ paddingLeft: '52px' });
        expect(screen.getByText('Flush label')).toHaveComputedStyle({ paddingLeft: '36px' });
        expect(textLeft(screen.getByText('Label'))).to.equal(
          textLeft(screen.getByRole('menuitem', { name: 'Item' })),
        );
        expect(textLeft(screen.getByText('Flush label'))).to.equal(
          textLeft(screen.getByRole('menuitem', { name: 'Flush item' })),
        );
      });

      it(`aligns a MuiMenu2GroupLabel inset default with inset item labels (modularCssLayers: ${modularCssLayers})`, () => {
        const theme = createTheme({
          modularCssLayers,
          components: { MuiMenu2GroupLabel: { defaultProps: { inset: true } } },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body}>
                  <Menu2Group>
                    <Menu2GroupLabel>Label</Menu2GroupLabel>
                    <Menu2Item inset>Item</Menu2Item>
                  </Menu2Group>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        expect(screen.getByText('Label')).toHaveComputedStyle({ paddingLeft: '52px' });
        expect(textLeft(screen.getByText('Label'))).to.equal(
          textLeft(screen.getByRole('menuitem', { name: 'Item' })),
        );
      });

      it(`lets sx and theme overrides replace the inset (modularCssLayers: ${modularCssLayers})`, () => {
        const theme = createTheme({
          modularCssLayers,
          components: { MuiMenu2GroupLabel: { styleOverrides: { root: { paddingLeft: 44 } } } },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <Menu2 defaultOpen modal={false}>
                <Menu2Popup anchor={document.body}>
                  <Menu2Group>
                    <Menu2GroupLabel inset>Theme</Menu2GroupLabel>
                  </Menu2Group>
                  <Menu2Group>
                    <Menu2GroupLabel inset sx={{ paddingLeft: '40px' }}>
                      Sx
                    </Menu2GroupLabel>
                  </Menu2Group>
                </Menu2Popup>
              </Menu2>
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        expect(screen.getByText('Theme')).toHaveComputedStyle({ paddingLeft: '44px' });
        expect(screen.getByText('Sx')).toHaveComputedStyle({ paddingLeft: '40px' });
      });
    });
  });
});
