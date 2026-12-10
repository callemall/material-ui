import * as React from 'react';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AppBar from '@mui/material/AppBar';
import SnackbarContent from '@mui/material/SnackbarContent';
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

declare module '@mui/material/SnackbarContent' {
  interface SnackbarContentPropsVariantOverrides {
    snackbarContentOnly: true;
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
    MuiSnackbarContent: {
      variants: [{ props: { variant: 'snackbarContentOnly' }, style: { borderWidth: 2 } }],
    },
  },
});

<Card variant="cardOnly" />;
<Card variant="paperShared" />;
// @ts-expect-error a Card-only variant must not reach Paper
<Paper variant="cardOnly" />;

<Accordion variant="accordionOnly">
  <AccordionSummary>Content</AccordionSummary>
</Accordion>;
<Accordion variant="paperShared">
  <AccordionSummary>Content</AccordionSummary>
</Accordion>;
// @ts-expect-error an Accordion-only variant must not reach Paper
<Paper variant="accordionOnly" />;
// @ts-expect-error an Accordion-only variant must not reach Card
<Card variant="accordionOnly" />;

<AppBar variant="appBarOnly" />;
<AppBar variant="paperShared" />;
// @ts-expect-error an AppBar-only variant must not reach Paper
<Paper variant="appBarOnly" />;

<SnackbarContent variant="snackbarContentOnly" />;
<SnackbarContent variant="paperShared" />;
// @ts-expect-error a SnackbarContent-only variant must not reach Paper
<Paper variant="snackbarContentOnly" />;
