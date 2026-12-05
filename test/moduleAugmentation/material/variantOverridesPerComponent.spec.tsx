import * as React from 'react';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import Accordion from '@mui/material/Accordion';
import AppBar from '@mui/material/AppBar';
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

declare module '@mui/material/Accordion' {
  interface AccordionPropsVariantOverrides {
    accordionOnly: true;
  }
}

declare module '@mui/material/AppBar' {
  interface AppBarPropsVariantOverrides {
    appBarOnly: true;
  }
}

createTheme({
  components: {
    MuiCard: {
      variants: [{ props: { variant: 'cardOnly' }, style: { borderWidth: 2 } }],
    },
    MuiAccordion: {
      variants: [{ props: { variant: 'accordionOnly' }, style: { borderWidth: 2 } }],
    },
    MuiAppBar: {
      variants: [{ props: { variant: 'appBarOnly' }, style: { borderWidth: 2 } }],
    },
  },
});

<Card variant="cardOnly" />;
<Card variant="paperShared" />;
<Card variant="outlined" />;
// @ts-expect-error a Card-only variant must not reach Paper
<Paper variant="cardOnly" />;

<Accordion variant="accordionOnly">content</Accordion>;
<Accordion variant="paperShared">content</Accordion>;
<Accordion variant="outlined">content</Accordion>;
// @ts-expect-error an Accordion-only variant must not reach Paper
<Paper variant="accordionOnly" />;

<AppBar variant="appBarOnly" />;
<AppBar variant="paperShared" />;
<AppBar variant="outlined" />;
// @ts-expect-error an AppBar-only variant must not reach Paper
<Paper variant="appBarOnly" />;
