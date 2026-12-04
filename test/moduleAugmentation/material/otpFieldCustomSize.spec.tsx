import * as React from 'react';
import { expectType } from '@mui/types';
import OTPField, { otpFieldInputClasses } from '@mui/material/OTPField';
import { createTheme } from '@mui/material/styles';
import type { ComponentsOverrides } from '@mui/material/styles';

declare module '@mui/material/OTPField' {
  interface OTPFieldPropsColorOverrides {
    brand: true;
  }
  interface OTPFieldPropsSizeOverrides {
    compact: true;
  }
}

declare module '@mui/material/styles' {
  interface Palette {
    brand: Palette['primary'];
  }
  interface PaletteOptions {
    brand?: PaletteOptions['primary'];
  }
}

<OTPField color="brand" size="compact" />;
declare const fieldRule: keyof NonNullable<ComponentsOverrides['MuiOTPField']>;
expectType<'root' | 'label' | 'group' | 'formHelperText', typeof fieldRule>(fieldRule);

createTheme({
  palette: { brand: { main: '#2456ad' } },
  components: {
    MuiOTPField: {
      defaultProps: { color: 'brand', size: 'compact' },
      variants: [
        {
          props: { size: 'compact' },
          style: { [`& .${otpFieldInputClasses.root}`]: { width: 32 } },
        },
      ],
    },
    MuiOTPFieldInput: {
      defaultProps: { size: 1 },
    },
    MuiOTPFieldSeparator: {
      variants: [{ props: { orientation: 'horizontal' }, style: { fontWeight: 'bold' } }],
    },
  },
});
