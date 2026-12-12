import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import CloseIcon from '@mui/icons-material/Close';

// Two open Snackbars: one with a message and two actions, and one with a long message.
// Most docs demos render a closed Snackbar, so axe and the layout suite use this fixture.
// The Snackbar has a fixed position and gives the page no height. The Box makes the
// page as high as the viewport, so that axe does not rate the text as clipped.
// The transitions are off, so that axe reads the final colors.
export default function SnackbarA11yOpen() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Snackbar
        open
        transitionDuration={0}
        message="Note archived"
        action={
          <React.Fragment>
            <Button color="inherit" size="small">
              Undo
            </Button>
            <IconButton size="small" aria-label="Close" color="inherit">
              <CloseIcon fontSize="small" />
            </IconButton>
          </React.Fragment>
        }
      />
      <Snackbar
        open
        transitionDuration={0}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        message="The connection to the server is lost. The app saves your changes on this device and sends them when the connection is back."
      />
    </Box>
  );
}
