import * as React from 'react';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import Accordion from '@mui/material/Accordion';
import AppBar from '@mui/material/AppBar';
import SnackbarContent from '@mui/material/SnackbarContent';
import Stepper from '@mui/material/Stepper';
import TableCell from '@mui/material/TableCell';
import TablePagination from '@mui/material/TablePagination';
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

declare module '@mui/material/Stepper' {
  interface StepperPropsVariantOverrides {
    stepperOnly: true;
  }
}

declare module '@mui/material/TableCell' {
  interface TableCellPropsVariantOverrides {
    tableCellShared: true;
  }
}

declare module '@mui/material/TablePagination' {
  interface TablePaginationPropsVariantOverrides {
    tablePaginationOnly: true;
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
    MuiStepper: {
      variants: [{ props: { variant: 'stepperOnly' }, style: { borderWidth: 2 } }],
    },
    MuiTablePagination: {
      variants: [{ props: { variant: 'tablePaginationOnly' }, style: { borderWidth: 2 } }],
    },
  },
});

<Card variant="cardOnly" />;
<Card variant="paperShared" />;
// @ts-expect-error a Card-only variant must not reach Paper
<Paper variant="cardOnly" />;

<Accordion variant="accordionOnly">content</Accordion>;
<Accordion variant="paperShared">content</Accordion>;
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

<Stepper variant="stepperOnly" />;
// @ts-expect-error Stepper doesn't render a Paper, so Paper variants are not valid
<Stepper variant="paperShared" />;
// @ts-expect-error Stepper has no built-in variants
<Stepper variant="outlined" />;
// @ts-expect-error a Stepper-only variant must not reach Paper
<Paper variant="stepperOnly" />;

const paginationProps = { count: 100, page: 0, rowsPerPage: 10, onPageChange: () => {} };
<TablePagination {...paginationProps} variant="tablePaginationOnly" />;
// @ts-expect-error TableCell variants are not valid on TablePagination
<TablePagination {...paginationProps} variant="tableCellShared" />;
// @ts-expect-error TablePagination has no built-in variants
<TablePagination {...paginationProps} variant="footer" />;
// @ts-expect-error a TablePagination-only variant must not reach TableCell
<TableCell variant="tablePaginationOnly" />;
