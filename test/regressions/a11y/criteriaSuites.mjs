/**
 * The Playwright suites that test WCAG criteria per component. The regression
 * tests register them, and `pnpm a11y:scorecard` reads them as evidence.
 */

/** The criteria each `CSS_LAYOUT_SUITES` entry tests, unless it skips them. */
export const LAYOUT_CRITERIA = ['1.4.10', '1.4.4', '1.4.12'];

export const CSS_LAYOUT_SUITES = [
  { component: 'Accordion', route: '/docs-components-accordion/AccordionUsage' },
  // The same demo renders the summary header, which is rated separately.
  { component: 'AccordionSummary', route: '/docs-components-accordion/AccordionUsage' },
  {
    component: 'Avatar',
    route: '/docs-components-avatars/LetterAvatars',
    // The fixed 40px box scales under page zoom, which decides 1.4.4, but not
    // under text-only resize. The report states the text-only result.
    textOnlyResize: false,
  },
  { component: 'Button', route: '/docs-components-buttons/BasicButtons' },
  { component: 'ButtonGroup', route: '/docs-components-button-group/VariantButtonGroup' },
  { component: 'Checkbox', route: '/docs-components-checkboxes/Checkboxes' },
  { component: 'Chip', route: '/docs-components-chips/ChipsArray' },
  {
    component: 'CircularProgress',
    route: '/docs-components-progress/CircularDeterminate',
    // The spinner renders no text, so the report rates 1.4.4 and 1.4.12 not applicable.
    skipCriteria: ['1.4.4', '1.4.12'],
  },
  // The badge count is the only documented text inside an IconButton.
  { component: 'IconButton', route: '/docs-components-buttons/IconButtonWithBadge' },
  {
    // The docs demos set a fixed 500px width, so the layout suite runs on a fluid fixture.
    component: 'ImageList',
    route: '/a11y-image-list/ImageListA11yOverlayBars',
    // The bar title and subtitle clip their text: a Playwright tripwire and the report
    // record the 1.4.4 gap, so the suite skips it.
    skipCriteria: ['1.4.4'],
  },
  {
    component: 'Fab',
    route: '/docs-components-floating-action-button/FloatingActionButtonExtendedSize',
  },
  {
    // FormGroup has no docs page of its own, so the layout suite runs on its a11y fixture.
    component: 'FormGroup',
    route: '/a11y-checkboxes/FormGroupA11yStates',
    // FormGroup renders no text, so the report rates 1.4.4 and 1.4.12 not applicable.
    skipCriteria: ['1.4.4', '1.4.12'],
  },
  {
    // FormLabel has no docs page of its own, so the layout suite runs on its a11y fixture.
    component: 'FormLabel',
    route: '/a11y-form-label/FormLabelA11yStates',
  },
  {
    // No docs page consumes FormControlLabel, so the layout suite runs on its
    // a11y fixture. The label is text, so all three layout criteria apply.
    component: 'FormControlLabel',
    route: '/a11y-form-control-label/FormControlLabelA11yStates',
  },
  {
    component: 'LinearProgress',
    route: '/docs-components-progress/LinearDeterminate',
    // The bar renders no text, so the report rates 1.4.4 and 1.4.12 not applicable.
    skipCriteria: ['1.4.4', '1.4.12'],
  },
  { component: 'Link', route: '/docs-components-links/Links' },
  { component: 'Radio', route: '/docs-components-radio-buttons/RadioButtonsGroup' },
  { component: 'Switch', route: '/docs-components-switches/BasicSwitches' },
  { component: 'TextField', route: '/docs-components-text-fields/BasicTextFields' },
  { component: 'ToggleButton', route: '/docs-components-toggle-button/ToggleButtons' },
  // The same demo renders the group wrapper, which is rated separately.
  {
    component: 'ToggleButtonGroup',
    route: '/docs-components-toggle-button/ToggleButtons',
    // The group inherits 1.4.4 and 1.4.12 from ToggleButton, which covers them.
    skipCriteria: ['1.4.4', '1.4.12'],
  },
];

/** Each entry tests 2.4.7 Focus Visible on a docs demo. */
export const FOCUS_VISIBLE_TARGETS = [
  {
    component: 'AccordionSummary',
    route: '/docs-components-accordion/AccordionUsage',
    selector: '.MuiAccordionSummary-root',
  },
  {
    component: 'Button',
    route: '/docs-components-buttons/BasicButtons',
    selector: '.MuiButton-root',
  },
  {
    component: 'ButtonGroup',
    route: '/docs-components-button-group/BasicButtonGroup',
    selector: '.MuiButtonGroup-grouped',
  },
  {
    component: 'Checkbox',
    route: '/docs-components-checkboxes/Checkboxes',
    selector: '.MuiCheckbox-root',
  },
  {
    component: 'Chip',
    route: '/docs-components-chips/ClickableChips',
    selector: '.MuiChip-clickable',
  },
  {
    component: 'Fab',
    route: '/docs-components-floating-action-button/FloatingActionButtons',
    selector: '.MuiFab-root',
  },
  {
    component: 'IconButton',
    route: '/docs-components-buttons/IconButtons',
    selector: '.MuiIconButton-root',
  },
  {
    component: 'Link',
    route: '/docs-components-links/Links',
    selector: '.MuiLink-root',
  },
  {
    component: 'Radio',
    route: '/docs-components-radio-buttons/RadioButtonsGroup',
    selector: '.MuiRadio-root',
  },
  {
    component: 'Switch',
    route: '/docs-components-switches/BasicSwitches',
    selector: '.MuiSwitch-root',
  },
  {
    component: 'TextField',
    route: '/docs-components-text-fields/BasicTextFields',
    selector: '.MuiOutlinedInput-root',
  },
  {
    component: 'ToggleButton',
    route: '/docs-components-toggle-button/ToggleButtons',
    selector: '.MuiToggleButton-root',
  },
];

/** The criteria the Playwright suites test for a component. */
export function playwrightCriteria(component) {
  const layout = CSS_LAYOUT_SUITES.find((suite) => suite.component === component);
  return [
    ...(layout
      ? LAYOUT_CRITERIA.filter((number) => !(layout.skipCriteria ?? []).includes(number))
      : []),
    ...(FOCUS_VISIBLE_TARGETS.some((target) => target.component === component) ? ['2.4.7'] : []),
  ];
}
