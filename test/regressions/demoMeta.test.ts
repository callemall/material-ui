import { describe, it, expect } from 'vitest';
import { A11Y_RULES, SCREENSHOT_RULES, getConfig, getMinReactMajor, parseRoute } from './demoMeta';

describe('parseRoute', () => {
  it('parses an a11y fixture route into its a11y/fixtures path, suite as slug', () => {
    expect(parseRoute('/a11y-buttons/ButtonA11yNonNative')).to.deep.equal({
      path: 'test/regressions/a11y/fixtures/buttons/ButtonA11yNonNative',
      slug: 'buttons',
      demo: 'ButtonA11yNonNative',
    });
  });

  it('parses an experimental-api docs route into its experimental-api path', () => {
    expect(parseRoute('/docs-experimental-api-enhance-density/TouchTargetDemo')).to.deep.equal({
      path: 'docs/data/material/experimental-api/enhance-density/TouchTargetDemo',
      slug: 'enhance-density',
      demo: 'TouchTargetDemo',
    });
  });

  it('returns null for a screenshot-only regression fixture route', () => {
    expect(parseRoute('/regression-Rating/FocusVisibleRating')).to.equal(null);
  });

  it('parses a docs-components route into path/slug/demo', () => {
    expect(parseRoute('/docs-components-buttons/BasicButtons')).to.deep.equal({
      path: 'docs/data/material/components/buttons/BasicButtons',
      slug: 'buttons',
      demo: 'BasicButtons',
    });
  });

  it('parses a getting-started template route into its docs/data path', () => {
    expect(
      parseRoute('/docs-getting-started-templates-crud-dashboard/CrudDashboard'),
    ).to.deep.equal({
      path: 'docs/data/material/getting-started/templates/crud-dashboard/CrudDashboard',
      slug: 'crud-dashboard',
      demo: 'CrudDashboard',
    });
  });

  it('parses a docs-product route into the matching product*/ docs/src path', () => {
    expect(parseRoute('/docs-product-material/MaterialHero')).to.deep.equal({
      path: 'docs/src/components/productMaterial/MaterialHero',
      slug: 'material',
      demo: 'MaterialHero',
    });
    expect(parseRoute('/docs-product-x/XGridFullDemo')).to.deep.equal({
      path: 'docs/src/components/productX/XGridFullDemo',
      slug: 'x',
      demo: 'XGridFullDemo',
    });
  });
});

describe('getConfig', () => {
  it('returns undefined when no rule matches', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/accordion/BasicAccordion'),
    ).to.equal(undefined);
  });

  it('returns a screenshot opt-out rule for an excluded demo', () => {
    expect(
      getConfig(SCREENSHOT_RULES, 'docs/data/material/components/autocomplete/Asynchronous'),
    ).to.deep.include({ enabled: false });
  });

  it('returns the a11y rule for a brace-glob enrolment', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/buttons/BasicButtons'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/buttons/ButtonA11yNonNative'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('allows a known Button color-contrast fixture to record failures without asserting them', () => {
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/buttons/ButtonA11yColorMatrix'),
    ).to.deep.include({
      enabled: true,
      assertions: 'all',
      skipAssertions: ['color-contrast'],
    });
  });

  it('asserts image-alt on the Avatar a11y fixture', () => {
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/avatars/AvatarA11yImage'),
    ).to.deep.include({ enabled: true, assertions: 'all', skipAssertions: ['color-contrast'] });
  });

  it('keeps the a11y fixture tree screenshot-off, except explicit re-enrolments', () => {
    expect(
      getConfig(SCREENSHOT_RULES, 'test/regressions/a11y/fixtures/buttons/ButtonA11yColorMatrix'),
    ).to.deep.include({ enabled: false });
    expect(
      getConfig(SCREENSHOT_RULES, 'test/regressions/a11y/fixtures/buttons/ButtonA11yTextSpacing'),
    ).to.deep.include({ enabled: true });
  });

  it('asserts every rule on the enrolled Toggle Button demos', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/toggle-button/ToggleButtons'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/toggle-button/ToggleButtonA11ySemanticStates',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('allows a known Toggle Button color-contrast fixture to record failures without asserting them', () => {
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/toggle-button/ToggleButtonA11yColorMatrix',
      ),
    ).to.deep.include({
      enabled: true,
      assertions: 'all',
      skipAssertions: ['color-contrast'],
    });
  });

  it('records the wide ButtonGroup fixture at 320 px, without axe', () => {
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/button-group/ButtonGroupA11yWideGroup'),
    ).to.equal(undefined);
    expect(
      getConfig(
        SCREENSHOT_RULES,
        'test/regressions/a11y/fixtures/button-group/ButtonGroupA11yWideGroup',
      ),
    ).to.deep.include({ enabled: true, viewportWidth: 320 });
  });

  it('asserts every rule on the enrolled ButtonGroup demos and fixture', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/button-group/SplitButton'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/button-group/ButtonGroupA11ySemanticStates',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('asserts every rule on the enrolled Fab demos and fixtures', () => {
    expect(
      getConfig(
        A11Y_RULES,
        'docs/data/material/components/floating-action-button/FloatingActionButtons',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/floating-action-button/FabA11ySemanticStates',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/floating-action-button/FabA11yColorMatrix',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all', skipAssertions: ['color-contrast'] });
  });

  it('records the Fab long-label fixture and keeps its screenshot', () => {
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/floating-action-button/FabA11yLongLabel',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all', skipAssertions: ['color-contrast'] });
    expect(
      getConfig(
        SCREENSHOT_RULES,
        'test/regressions/a11y/fixtures/floating-action-button/FabA11yLongLabel',
      ),
    ).to.deep.include({ enabled: true });
  });

  it('leaves the FloatingActionButtonZoom demo unenrolled', () => {
    expect(
      getConfig(
        A11Y_RULES,
        'docs/data/material/components/floating-action-button/FloatingActionButtonZoom',
      ),
    ).to.equal(undefined);
  });

  it('returns undefined for a demo outside a brace-glob enrolment', () => {
    // The buttons enrolments cover Button and IconButton, not ButtonBase.
    expect(getConfig(A11Y_RULES, 'docs/data/material/components/buttons/DisabledButtons')).to.equal(
      undefined,
    );
    expect(getConfig(A11Y_RULES, 'docs/data/material/components/buttons/ButtonBaseDemo')).to.equal(
      undefined,
    );
  });

  it('asserts every rule on the enrolled IconButton demos and fixtures', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/buttons/IconButtons'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/buttons/LoadingIconButton'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/buttons/IconButtonA11ySemanticStates'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('asserts every rule on the enrolled Link demos and records the text-block gaps', () => {
    expect(getConfig(A11Y_RULES, 'docs/data/material/components/links/ButtonLink')).to.deep.equal({
      test: 'docs/data/material/components/links/{Links,UnderlineLink,ButtonLink}',
      enabled: true,
      assertions: 'all',
    });
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/links/LinkA11yInTextBlock'),
    ).to.deep.include({ skipAssertions: ['color-contrast', 'link-in-text-block'] });
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/links/LinkA11yInTextBlockDark'),
    ).to.deep.include({ skipAssertions: ['link-in-text-block'] });
  });

  it('returns the radio a11y rule for a brace-glob enrolment', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/radio-buttons/RadioButtonsGroup'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/radio-buttons/UseRadioGroup'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('asserts every rule on the Chip demos and records only the documented contrast gaps', () => {
    expect(getConfig(A11Y_RULES, 'docs/data/material/components/chips/BasicChips')).to.deep.include(
      {
        enabled: true,
        assertions: 'all',
      },
    );
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/chips/BasicChips'),
    ).not.to.have.property('skipAssertions');
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/chips/AvatarChips'),
    ).not.to.have.property('skipAssertions');
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/chips/ChipA11ySemanticStates'),
    ).not.to.have.property('skipAssertions');
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/chips/ChipA11yKnownGaps'),
    ).to.deep.include({ skipAssertions: ['color-contrast'] });
    expect(getConfig(A11Y_RULES, 'docs/data/material/components/chips/ChipsPlayground')).to.equal(
      undefined,
    );
  });
  it('asserts every rule on the ImageList demos and records only the overlay contrast', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/image-list/WovenImageList'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/image-list/WovenImageList'),
    ).not.to.have.property('skipAssertions');
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/image-list/StandardImageList'),
    ).to.deep.include({ skipAssertions: ['scrollable-region-focusable'] });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/image-list/TitlebarImageList'),
    ).to.deep.include({ skipAssertions: ['color-contrast'] });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/image-list/ImageListA11ySemanticStates',
      ),
    ).not.to.have.property('skipAssertions');
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/image-list/ImageListA11yOverlayBars'),
    ).to.deep.include({ skipAssertions: ['color-contrast'] });
    expect(
      getConfig(SCREENSHOT_RULES, 'docs/data/material/components/image-list/StandardImageList'),
    ).to.deep.include({ enabled: false });
  });

  it('asserts every rule on the FormGroup fixture', () => {
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/checkboxes/FormGroupA11yStates'),
    ).to.deep.equal({
      test: 'test/regressions/a11y/fixtures/checkboxes/FormGroupA11yStates',
      enabled: true,
      assertions: 'all',
    });
  });

  it('asserts every rule on the FormLabel fixtures and records the focused-color gap', () => {
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/form-label/FormLabelA11yStates'),
    ).to.deep.equal({
      test: 'test/regressions/a11y/fixtures/form-label/{FormLabelA11yStates,FormLabelA11yColorMatrixDark}',
      enabled: true,
      assertions: 'all',
    });
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/form-label/FormLabelA11yColorMatrix'),
    ).to.deep.include({ skipAssertions: ['color-contrast'] });
  });

  it('returns undefined for a radio demo outside the enrolment', () => {
    // The radio-buttons enrolment omits FormControlLabelPlacement.
    expect(
      getConfig(
        A11Y_RULES,
        'docs/data/material/components/radio-buttons/FormControlLabelPlacement',
      ),
    ).to.equal(undefined);
  });

  it('leaves the StandaloneToggleButton demo unenrolled', () => {
    // StandaloneToggleButton is a docs demo that is not enrolled for axe assertions.
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/toggle-button/StandaloneToggleButton'),
    ).to.equal(undefined);
  });

  it('asserts every rule on the FormControlLabel a11y fixture', () => {
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/form-control-label/FormControlLabelA11yStates',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('returns the a11y rule with assertions:all for the progress brace-glob enrolment', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/progress/LinearDeterminate'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/progress/CircularIndeterminate'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/progress/LinearProgressA11yColorMatrix',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(
        A11Y_RULES,
        'test/regressions/a11y/fixtures/progress/CircularProgressA11yColorMatrix',
      ),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/progress/CircularWithValueLabel'),
    ).to.deep.include({
      enabled: true,
      assertions: 'all',
      skipAssertions: ['color-contrast'],
    });
  });

  it('returns undefined for a mixed progress demo outside the enrolment', () => {
    // CustomizedProgressBars and CircularIntegration render more than one component.
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/progress/CustomizedProgressBars'),
    ).to.equal(undefined);
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/progress/CircularIntegration'),
    ).to.equal(undefined);
  });

  it('opts the LinearProgress a11y fixtures out of screenshots', () => {
    expect(
      getConfig(
        SCREENSHOT_RULES,
        'test/regressions/a11y/fixtures/progress/LinearProgressA11ySemanticStates',
      ),
    ).to.deep.include({ enabled: false });
  });

  it('asserts every rule on the enrolled Switch demos', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/switches/BasicSwitches'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/switches/CustomizedSwitches'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('leaves the FormControlLabelPosition Switch demo unenrolled', () => {
    // Excluded for its `aria-label` on a role-less FormGroup div (aria-prohibited-attr).
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/switches/FormControlLabelPosition'),
    ).to.equal(undefined);
  });

  it('enrols a text-fields demo with assertions:all and color-contrast recorded-not-asserted', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/text-fields/FormPropsTextFields'),
    ).to.deep.include({ enabled: true, assertions: 'all', skipAssertions: ['color-contrast'] });
  });

  it('returns undefined for a text-fields demo outside the enrolment (select)', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/text-fields/SelectTextFields'),
    ).to.equal(undefined);
  });

  it('honours last-match-wins when multiple rules apply', () => {
    const rules = [
      { test: 'docs/data/material/components/foo/*', enabled: true },
      { test: 'docs/data/material/components/foo/Bar', enabled: false },
    ];
    expect(getConfig(rules, 'docs/data/material/components/foo/Bar')).to.deep.equal({
      test: 'docs/data/material/components/foo/Bar',
      enabled: false,
    });
    expect(getConfig(rules, 'docs/data/material/components/foo/Baz')).to.deep.equal({
      test: 'docs/data/material/components/foo/*',
      enabled: true,
    });
  });
});

describe('getConfig (accordion a11y)', () => {
  it('enrols the accordion demos and fixtures for all-rule assertions', () => {
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/accordion/AccordionUsage'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
    expect(
      getConfig(A11Y_RULES, 'test/regressions/a11y/fixtures/accordion/AccordionA11yNonNative'),
    ).to.deep.include({ enabled: true, assertions: 'all' });
  });

  it('records but does not assert color-contrast on the accordion cluster', () => {
    // The divider `::before` makes axe unable to resolve the summary background.
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/accordion/CustomizedAccordions'),
    ).to.deep.include({
      enabled: true,
      assertions: 'all',
      skipAssertions: ['color-contrast'],
    });
  });

  it('returns undefined for an accordion demo outside the brace-glob enrolment', () => {
    // The accordion enrolment lists specific demos; it is not slug-wide.
    expect(
      getConfig(A11Y_RULES, 'docs/data/material/components/accordion/SomeUnenrolledDemo'),
    ).to.equal(undefined);
  });
});

describe('getMinReactMajor', () => {
  it('marks the crud-dashboard template as needing React 19', () => {
    expect(
      getMinReactMajor('/docs-getting-started-templates-crud-dashboard/CrudDashboard'),
    ).to.equal(19);
  });

  it('matches a11y fixture and regression fixture routes by their source path', () => {
    expect(getMinReactMajor('/a11y-accordion/AccordionA11yNonNative')).to.equal(18);
    expect(getMinReactMajor('/regression-AppSearch/SearchModal')).to.equal(18);
  });

  it('marks the enhance-density demos that call React.useId as needing React 18', () => {
    expect(getMinReactMajor('/docs-experimental-api-enhance-density/AllComponentsDemo')).to.equal(
      18,
    );
    expect(getMinReactMajor('/docs-experimental-api-enhance-density/EnhanceDensityDemo')).to.equal(
      18,
    );
    expect(getMinReactMajor('/docs-experimental-api-enhance-density/TouchTargetDemo')).to.equal(18);
    expect(getMinReactMajor('/docs-experimental-api-enhance-density/DensityRecipesDemo')).to.equal(
      0,
    );
  });

  it('leaves routes without a rule unconstrained', () => {
    expect(getMinReactMajor('/docs-components-autocomplete/Asynchronous')).to.equal(0);
    expect(getMinReactMajor('/regression-Rating/FocusVisibleRating')).to.equal(0);
  });
});

describe('rule data sanity', () => {
  it('rule arrays are non-empty (catches accidental import regression)', () => {
    expect(SCREENSHOT_RULES.length).to.be.greaterThan(0);
    expect(A11Y_RULES.length).to.be.greaterThan(0);
  });
});
