import accordionSummaryClasses from '../AccordionSummary/accordionSummaryClasses';
import autocompleteClasses from '../Autocomplete/autocompleteClasses';
import checkboxClasses from '../Checkbox/checkboxClasses';
import filledInputClasses from '../FilledInput/filledInputClasses';
import formControlLabelClasses from '../FormControlLabel/formControlLabelClasses';
import formHelperTextClasses from '../FormHelperText/formHelperTextClasses';
import formLabelClasses from '../FormLabel/formLabelClasses';
import inputClasses from '../Input/inputClasses';
import listItemButtonClasses from '../ListItemButton/listItemButtonClasses';
import menuItemClasses from '../MenuItem/menuItemClasses';
import nativeSelectClasses from '../NativeSelect/nativeSelectClasses';
import outlinedInputClasses from '../OutlinedInput/outlinedInputClasses';
import radioClasses from '../Radio/radioClasses';
import sliderClasses from '../Slider/sliderClasses';
import toggleButtonClasses from '../ToggleButton/toggleButtonClasses';
import type { Theme } from './createTheme';
import type { ComponentNameToClassKey, ComponentsOverrides } from './overrides';

export interface HighContrastTokens {
  /**
   * Color for disabled elements.
   * @default 'GrayText'
   */
  disabled?: string | undefined;
  /**
   * Color for error states.
   * @default 'ActiveText'
   */
  error?: string | undefined;
  /**
   * Background color for selected items.
   * @default 'SelectedItem'
   */
  selectedBackground?: string | undefined;
  /**
   * Text color on selected items.
   * @default 'SelectedItemText'
   */
  selectedText?: string | undefined;
  /**
   * Background color for active/toggled controls.
   * @default 'Highlight'
   */
  activeBackground?: string | undefined;
  /**
   * Text color on active/toggled controls.
   * @default 'HighlightText'
   */
  activeText?: string | undefined;
  /**
   * Border color for interactive controls.
   * @default 'ButtonBorder'
   */
  buttonBorder?: string | undefined;
  /**
   * Text/icon color on buttons.
   * @default 'ButtonText'
   */
  buttonText?: string | undefined;
  /**
   * Background color for the page/canvas.
   * @default 'Canvas'
   */
  canvas?: string | undefined;
}

const HCM = '@media (forced-colors: active)';

/**
 * Enhances a theme with styles for Windows High Contrast Mode (forced-colors).
 *
 * Accepts a fully-created theme, merges in HCM component overrides using arrays
 * so that Emotion emits each entry as a separate CSS rule and the browser
 * cascade (rather than JS object merging) resolves specificity.
 *
 * @param themeInput - The theme to enhance.
 * @param tokens - Override any of the default system color tokens.
 * @returns The enhanced theme (same type as the input).
 *
 * @example
 * // Use defaults
 * const theme = enhanceHighContrast(createTheme({ palette: { ... } }));
 *
 * @example
 * // Override specific tokens
 * const theme = enhanceHighContrast(createTheme(), { disabled: 'ButtonText' });
 */
export default function enhanceHighContrast<
  T extends { components?: Theme['components'] | undefined },
>(themeInput: T, tokens?: HighContrastTokens): T {
  // System color keywords used in forced-colors mode.
  const disabled = tokens?.disabled ?? 'GrayText';
  const error = tokens?.error ?? 'ActiveText';
  const selectedBackground = tokens?.selectedBackground ?? 'SelectedItem';
  const selectedText = tokens?.selectedText ?? 'SelectedItemText';
  const activeBackground = tokens?.activeBackground ?? 'Highlight';
  const activeText = tokens?.activeText ?? 'HighlightText';
  const buttonBorder = tokens?.buttonBorder ?? 'ButtonBorder';
  const buttonText = tokens?.buttonText ?? 'ButtonText';
  const canvas = tokens?.canvas ?? 'Canvas';

  const theme = { ...themeInput };
  const components = { ...theme.components };

  function addStyles<Name extends keyof ComponentNameToClassKey>(
    name: Name,
    overrides: NonNullable<ComponentsOverrides<Theme>[Name]>,
  ) {
    const component = theme.components?.[name];
    const previous: Record<string, unknown> | undefined = component?.styleOverrides;
    const styleOverrides = { ...previous };
    for (const [slot, rule] of Object.entries(overrides)) {
      styleOverrides[slot] = [previous?.[slot], rule];
    }
    components[name] = { ...component, styleOverrides };
  }

  addStyles('MuiAccordionSummary', {
    root: {
      [`&.${accordionSummaryClasses.disabled}`]: {
        [HCM]: {
          opacity: 1,
        },
      },
    },
  });

  addStyles('MuiAutocomplete', {
    listbox: {
      [`& .${autocompleteClasses.option}`]: {
        '&[aria-disabled="true"]': {
          [HCM]: {
            color: disabled,
            opacity: 1,
          },
        },
        [`&.${autocompleteClasses.focused}, &.${autocompleteClasses.focusVisible}`]: {
          [HCM]: {
            forcedColorAdjust: 'none',
            color: activeText,
            backgroundColor: activeBackground,
          },
        },
        '&[aria-selected="true"]': {
          [HCM]: {
            forcedColorAdjust: 'none',
            color: selectedText,
            backgroundColor: selectedBackground,
          },
          [`&.${autocompleteClasses.focused}`]: {
            [HCM]: {
              color: activeText,
              backgroundColor: activeBackground,
            },
          },
        },
      },
    },
  });

  addStyles('MuiCheckbox', {
    root: {
      [`&.${checkboxClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiFilledInput', {
    root: {
      [`&.${filledInputClasses.error}`]: {
        '&::before, &::after': {
          [HCM]: {
            borderBottomColor: error,
          },
        },
      },
      [`&.${filledInputClasses.disabled}:before`]: {
        [HCM]: {
          borderBottomStyle: 'solid',
          borderBottomColor: disabled,
        },
      },
      [`&.${filledInputClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiFormControlLabel', {
    root: {
      [`& .${formControlLabelClasses.label}.${formControlLabelClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiFormHelperText', {
    root: {
      [`&.${formHelperTextClasses.error}`]: {
        [HCM]: {
          color: error,
        },
      },
      [`&.${formHelperTextClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiFormLabel', {
    root: {
      [`&.${formLabelClasses.error}`]: {
        [HCM]: {
          color: error,
        },
      },
      [`&.${formLabelClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiInput', {
    root: {
      [`&.${inputClasses.error}`]: {
        '&::before, &::after': {
          [HCM]: {
            borderBottomColor: error,
          },
        },
      },
      [`&.${inputClasses.disabled}:before`]: {
        [HCM]: {
          borderBottomStyle: 'solid',
          borderBottomColor: disabled,
        },
      },
      [`&.${inputClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiLinearProgress', {
    root: {
      [HCM]: {
        forcedColorAdjust: 'none',
        outline: `1px solid ${buttonBorder}`,
        backgroundColor: canvas,
      },
    },
    bar: {
      [HCM]: {
        backgroundColor: buttonText,
      },
    },
    bar2: {
      variants: [
        {
          props: { variant: 'buffer' },
          style: {
            [HCM]: {
              backgroundColor: disabled,
            },
          },
        },
      ],
    },
  });

  addStyles('MuiInputBase', {
    input: {
      [HCM]: {
        '&::placeholder': {
          opacity: 1,
        },
      },
    },
  });

  addStyles('MuiMenuItem', {
    root: {
      [`&.${menuItemClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
          opacity: 1,
        },
      },
      [`&.${menuItemClasses.focusVisible}, &:hover`]: {
        [HCM]: {
          forcedColorAdjust: 'none',
          color: activeText,
          backgroundColor: activeBackground,
          outline: 'none',
        },
      },
      [`&.${menuItemClasses.selected}`]: {
        [HCM]: {
          forcedColorAdjust: 'none',
          color: selectedText,
          backgroundColor: selectedBackground,
        },
      },
      [`&.${menuItemClasses.selected}.${menuItemClasses.focusVisible}, &.${menuItemClasses.selected}:hover`]:
        {
          [HCM]: {
            color: activeText,
            backgroundColor: activeBackground,
          },
        },
    },
  });

  addStyles('MuiListItemIcon', {
    root: {
      [HCM]: {
        color: 'inherit',
      },
    },
  });

  addStyles('MuiListItemButton', {
    root: {
      [`&.${listItemButtonClasses.focusVisible}, &:hover`]: {
        [HCM]: {
          forcedColorAdjust: 'none',
          color: activeText,
          backgroundColor: activeBackground,
        },
      },
      [`&.${listItemButtonClasses.selected}`]: {
        [HCM]: {
          forcedColorAdjust: 'none',
          color: selectedText,
          backgroundColor: selectedBackground,
        },
      },
      [`&.${listItemButtonClasses.selected}.${listItemButtonClasses.focusVisible}, &.${listItemButtonClasses.selected}:hover`]:
        {
          [HCM]: {
            color: activeText,
            backgroundColor: activeBackground,
          },
        },
    },
  });

  addStyles('MuiNativeSelect', {
    icon: {
      [`&.${nativeSelectClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiOutlinedInput', {
    root: {
      [`&.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]: {
        [HCM]: {
          borderColor: error,
        },
      },
      [`&.${outlinedInputClasses.disabled} .${outlinedInputClasses.notchedOutline}`]: {
        [HCM]: {
          borderColor: disabled,
        },
      },
      [`&.${outlinedInputClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  addStyles('MuiRadio', {
    root: {
      [`&.${radioClasses.disabled}`]: {
        [HCM]: {
          color: disabled,
        },
      },
    },
  });

  const disabledBorder = ({ ownerState }: { ownerState: { disabled?: boolean | undefined } }) => ({
    ...(ownerState.disabled && {
      [HCM]: {
        borderColor: disabled,
      },
    }),
  });

  addStyles('MuiSlider', {
    // track doesn't receive the disabled class — use ownerState
    track: disabledBorder,
    // thumb receives the disabled class directly
    thumb: {
      [`&.${sliderClasses.disabled}`]: {
        [HCM]: {
          borderColor: disabled,
        },
      },
    },
  });

  addStyles('MuiSwitch', {
    // track and thumb don't receive the disabled class — use ownerState
    track: disabledBorder,
    thumb: disabledBorder,
  });

  addStyles('MuiButtonBase', {
    root: {
      // Restore the focus outline in HCM since the ripple is not visible.
      // Also handle components where the focusable element is a hidden inner input (Checkbox, Radio, Switch).
      [HCM]: {
        '&:focus-visible, &:focus-within:has(input:focus-visible)': {
          outline: `5px auto ${activeBackground}`,
        },
      },
    },
  });

  addStyles('MuiTooltip', {
    tooltip: {
      [HCM]: {
        border: `1px solid ${buttonText}`,
      },
    },
  });

  addStyles('MuiToggleButton', {
    root: {
      [`&.${toggleButtonClasses.selected}`]: {
        [HCM]: {
          forcedColorAdjust: 'none',
          color: activeText,
          backgroundColor: activeBackground,
          borderColor: activeBackground,
        },
        '&:hover': {
          [HCM]: {
            backgroundColor: activeBackground,
            borderColor: buttonBorder,
          },
        },
      },
    },
  });

  theme.components = components;
  return theme;
}
