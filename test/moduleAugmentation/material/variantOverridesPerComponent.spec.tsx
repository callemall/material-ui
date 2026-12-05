import * as React from 'react';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import { createTheme } from '@mui/material/styles';

declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    paperShared: true;
  }
}

declare module '@mui/material/Card' {
  interface CardPropsVariantOverrides {
    cardOnly: true;
  }
}

createTheme({
  components: {
    MuiCard: {
      variants: [{ props: { variant: 'cardOnly' }, style: { borderWidth: 2 } }],
    },
  },
});

<Card variant="cardOnly" />;
<Card variant="paperShared" />;
<Card variant="outlined" />;
// @ts-expect-error a Card-only variant must not reach Paper
<Paper variant="cardOnly" />;
