import OTPField from '@mui/material/OTPField';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

const customTheme = (outerTheme: Theme): Theme => ({
  ...outerTheme,
  components: {
    ...outerTheme.components,
    // @focus-start
    MuiOTPField: {
      styleOverrides: {
        root: {
          [`& .${outlinedInputClasses.root}`]: { borderRadius: 16 },
        },
      },
    },
    MuiOTPFieldInput: {
      styleOverrides: { root: { fontWeight: 'bold' } },
    },
    // @focus-end
  },
});

export default function OTPFieldTheme() {
  const outerTheme = useTheme();

  return (
    <ThemeProvider theme={customTheme(outerTheme)}>
      <OTPField label="Unlock code" length={4} defaultValue="0123" />
    </ThemeProvider>
  );
}
