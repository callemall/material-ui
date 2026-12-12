import deepmerge from '@mui/utils/deepmerge';
import { darken, getContrastRatio, lighten } from '@mui/system/colorManipulator';
import common from '../colors/common';
import grey from '../colors/grey';
import purple from '../colors/purple';
import red from '../colors/red';
import orange from '../colors/orange';
import blue from '../colors/blue';
import lightBlue from '../colors/lightBlue';
import green from '../colors/green';

function getLight() {
  return {
    // The colors used to style the text.
    text: {
      // The most important text.
      primary: 'rgba(0, 0, 0, 0.87)',
      // Secondary text.
      secondary: 'rgba(0, 0, 0, 0.6)',
      // Disabled text have even lower visual prominence.
      disabled: 'rgba(0, 0, 0, 0.38)',
    },
    // The color used to divide different elements.
    divider: 'rgba(0, 0, 0, 0.12)',
    // The background colors used to style the surfaces.
    // Consistency between these values is important.
    background: {
      paper: common.white,
      default: common.white,
    },
    // The colors used to style the action elements.
    action: {
      // The color of an active action like an icon button.
      active: 'rgba(0, 0, 0, 0.54)',
      // The color of an hovered action.
      hover: 'rgba(0, 0, 0, 0.04)',
      hoverOpacity: 0.04,
      // The color of a selected action.
      selected: 'rgba(0, 0, 0, 0.08)',
      selectedOpacity: 0.08,
      // The color of a disabled action.
      disabled: 'rgba(0, 0, 0, 0.26)',
      // The background color of a disabled action.
      disabledBackground: 'rgba(0, 0, 0, 0.12)',
      disabledOpacity: 0.38,
      focus: 'rgba(0, 0, 0, 0.12)',
      focusOpacity: 0.12,
      activatedOpacity: 0.12,
    },
  };
}

export const light = getLight();

function getDark() {
  return {
    text: {
      primary: common.white,
      secondary: 'rgba(255, 255, 255, 0.7)',
      disabled: 'rgba(255, 255, 255, 0.5)',
      icon: 'rgba(255, 255, 255, 0.5)',
    },
    divider: 'rgba(255, 255, 255, 0.12)',
    background: {
      paper: '#121212',
      default: '#121212',
    },
    action: {
      active: common.white,
      hover: 'rgba(255, 255, 255, 0.08)',
      hoverOpacity: 0.08,
      selected: 'rgba(255, 255, 255, 0.16)',
      selectedOpacity: 0.16,
      disabled: 'rgba(255, 255, 255, 0.3)',
      disabledBackground: 'rgba(255, 255, 255, 0.12)',
      disabledOpacity: 0.38,
      focus: 'rgba(255, 255, 255, 0.12)',
      focusOpacity: 0.12,
      activatedOpacity: 0.24,
    },
  };
}

export const dark = getDark();

function addLightOrDark(intent, direction, shade, tonalOffset, colorSpace) {
  const tonalOffsetLight = tonalOffset.light || tonalOffset;
  const tonalOffsetDark = tonalOffset.dark || tonalOffset * 1.5;

  if (intent[direction]) {
    return;
  }
  if (intent.hasOwnProperty(shade)) {
    intent[direction] = intent[shade];
    return;
  }

  const isLight = direction === 'light';
  const offset = isLight ? tonalOffsetLight : tonalOffsetDark;
  if (colorSpace) {
    const target = isLight ? '#fff' : '#000';
    intent[direction] =
      `color-mix(in ${colorSpace}, ${intent.main}, ${target} ${(offset * 100).toFixed(0)}%)`;
  } else {
    intent[direction] = isLight ? lighten(intent.main, offset) : darken(intent.main, offset);
  }
}

function paletteColor(main, lightShade, darkShade) {
  return { main, light: lightShade, dark: darkShade };
}

// Use the same name as the experimental CSS `contrast-color` function.
export function contrastColor(background) {
  return `oklch(from ${background} var(--__l) 0 h / var(--__a))`;
}

export default function createPalette(palette) {
  const {
    mode = 'light',
    contrastThreshold = 3,
    tonalOffset = 0.2,
    colorSpace,
    ...other
  } = palette;

  const isDark = mode === 'dark';
  const primary =
    palette.primary ||
    (isDark
      ? paletteColor(blue[200], blue[50], blue[400])
      : paletteColor(blue[700], blue[400], blue[800]));
  const secondary =
    palette.secondary ||
    (isDark
      ? paletteColor(purple[200], purple[50], purple[400])
      : paletteColor(purple[500], purple[300], purple[700]));
  const error =
    palette.error ||
    (isDark
      ? paletteColor(red[500], red[300], red[700])
      : paletteColor(red[700], red[400], red[800]));
  const info =
    palette.info ||
    (isDark
      ? paletteColor(lightBlue[400], lightBlue[300], lightBlue[700])
      : paletteColor(lightBlue[700], lightBlue[500], lightBlue[900]));
  const success =
    palette.success ||
    (isDark
      ? paletteColor(green[400], green[300], green[700])
      : paletteColor(green[800], green[500], green[900]));
  // #ed6c02 is the closest shade to orange[800] that passes 3:1 contrast.
  const warning =
    palette.warning ||
    (isDark
      ? paletteColor(orange[400], orange[300], orange[700])
      : paletteColor('#ed6c02', orange[500], orange[900]));

  // Use the same logic as
  // Bootstrap: https://github.com/twbs/bootstrap/blob/1d6e3710dd447de1a200f29e8fa521f8a0908f70/scss/_functions.scss#L59
  // and material-components-web https://github.com/material-components/material-components-web/blob/ac46b8863c4dab9fc22c4c662dc6bd1b65dd652f/packages/mdc-theme/_functions.scss#L54
  function getContrastText(background) {
    if (colorSpace) {
      return contrastColor(background);
    }
    const contrastText =
      getContrastRatio(background, dark.text.primary) >= contrastThreshold
        ? dark.text.primary
        : light.text.primary;

    if (process.env.NODE_ENV !== 'production') {
      const contrast = getContrastRatio(background, contrastText);
      if (contrast < 3) {
        console.error(
          [
            `MUI: The contrast ratio of ${contrast}:1 for ${contrastText} on ${background}`,
            'falls below the WCAG recommended absolute minimum contrast ratio of 3:1.',
            'https://www.w3.org/TR/2008/REC-WCAG20-20081211/#visual-audio-contrast-contrast',
          ].join('\n'),
        );
      }
    }

    return contrastText;
  }

  const augmentColor = ({ color, name, mainShade = 500, lightShade = 300, darkShade = 700 }) => {
    color = { ...color };
    if (!color.main && color[mainShade]) {
      color.main = color[mainShade];
    }

    if (!color.hasOwnProperty('main')) {
      throw /* minify-error */ new Error(
        `MUI: The color${name ? ` (${name})` : ''} provided to augmentColor(color) is invalid.\n` +
          `The color object needs to have a \`main\` property or a \`${mainShade}\` property.`,
      );
    }

    if (typeof color.main !== 'string') {
      throw /* minify-error */ new Error(
        `MUI: The color${name ? ` (${name})` : ''} provided to augmentColor(color) is invalid.\n` +
          `\`color.main\` should be a string, but \`${JSON.stringify(color.main)}\` was provided instead.\n` +
          '\n' +
          'Did you intend to use one of the following approaches?\n' +
          '\n' +
          'import { green } from "@mui/material/colors";\n' +
          '\n' +
          'const theme1 = createTheme({ palette: {\n' +
          '  primary: green,\n' +
          '} });\n' +
          '\n' +
          'const theme2 = createTheme({ palette: {\n' +
          '  primary: { main: green[500] },\n' +
          '} });',
      );
    }

    addLightOrDark(color, 'light', lightShade, tonalOffset, colorSpace);
    addLightOrDark(color, 'dark', darkShade, tonalOffset, colorSpace);
    if (!color.contrastText) {
      color.contrastText = getContrastText(color.main);
    }

    return color;
  };

  let modeHydrated;
  if (mode === 'light') {
    modeHydrated = getLight();
  } else if (isDark) {
    modeHydrated = getDark();
  }

  if (process.env.NODE_ENV !== 'production') {
    if (!modeHydrated) {
      console.error(`MUI: The palette mode \`${mode}\` is not supported.`);
    }
  }

  const paletteOutput = deepmerge(
    {
      // A collection of common colors.
      common: { ...common }, // prevent mutable object.
      // The palette mode, can be light or dark.
      mode,
      // The colors used to represent primary interface elements for a user.
      primary: augmentColor({ color: primary, name: 'primary' }),
      // The colors used to represent secondary interface elements for a user.
      secondary: augmentColor({
        color: secondary,
        name: 'secondary',
        mainShade: 'A400',
        lightShade: 'A200',
        darkShade: 'A700',
      }),
      // The colors used to represent interface elements that the user should be made aware of.
      error: augmentColor({ color: error, name: 'error' }),
      // The colors used to represent potentially dangerous actions or important messages.
      warning: augmentColor({ color: warning, name: 'warning' }),
      // The colors used to present information to the user that is neutral and not necessarily important.
      info: augmentColor({ color: info, name: 'info' }),
      // The colors used to indicate the successful completion of an action that user triggered.
      success: augmentColor({ color: success, name: 'success' }),
      // The grey colors.
      grey,
      // Used by `getContrastText()`: the minimum contrast ratio at which white text is used.
      contrastThreshold,
      // Takes a background color and returns white text if it reaches `contrastThreshold`,
      // dark text otherwise. The two are not compared. Uses `contrastColor()` when `colorSpace` is set.
      getContrastText,
      // Generate a rich color object.
      augmentColor,
      // Used by the functions below to shift a color's luminance by approximately
      // two indexes within its tonal palette.
      // E.g., shift from Red 500 to Red 300 or Red 700.
      tonalOffset,
      // The light and dark mode object.
      ...modeHydrated,
    },
    other,
  );

  return paletteOutput;
}
