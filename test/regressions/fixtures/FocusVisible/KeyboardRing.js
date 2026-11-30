import * as React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Fab from '@mui/material/Fab';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';

// The other FocusVisible fixtures pin the `Mui-focusVisible` class for the
// static screenshots. This one keeps the natural tab order instead:
// `registerFocusVisibleSuites` tabs to each control and diffs screenshots.
// The theme pins the defaults (ring on, ripple off), so the outline ring is
// the only thing that can change pixels on focus.
//
// Every control here must appear in `FOCUS_RING_TARGETS`: the suite derives
// its tab budget from that list, so an extra tab stop would break it.
const theme = createTheme({
  focusVisible: true,
  components: { MuiButtonBase: { defaultProps: { disableRipple: true } } },
});

export default function KeyboardRing() {
  return (
    <ThemeProvider theme={theme}>
      <Stack spacing={3} sx={{ p: 3, maxWidth: 360, alignItems: 'flex-start' }}>
        <Accordion sx={{ alignSelf: 'stretch' }}>
          <AccordionSummary>Accordion</AccordionSummary>
          <AccordionDetails>Details</AccordionDetails>
        </Accordion>
        <Button>Text</Button>
        <Button variant="outlined">Outlined</Button>
        {/* `disableElevation` removes the `shadows[6]` a contained button gains
            on focus. Without it the diff passes even with the ring off. */}
        <Button variant="contained" disableElevation>
          Contained
        </Button>
        <Fab aria-label="Add" color="primary">
          <AddIcon />
        </Fab>
        <Checkbox />
        <Chip label="Chip" onClick={() => {}} />
        <IconButton aria-label="Delete">
          <DeleteIcon />
        </IconButton>
        <Radio />
        <Switch />
        <ToggleButton value="bold">Toggle</ToggleButton>
      </Stack>
    </ThemeProvider>
  );
}
