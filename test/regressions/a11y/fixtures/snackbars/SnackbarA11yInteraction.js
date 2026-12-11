import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import CloseIcon from '@mui/icons-material/Close';

// A Snackbar that a button opens, for the keyboard and pointer tests. The Snackbar is
// the last element, as it is when an app renders it near its root. The "Help" button
// is at the position of the Snackbar, so an open Snackbar covers it.
export default function SnackbarA11yInteraction() {
  const [open, setOpen] = React.useState(false);
  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', gap: 2, alignItems: 'flex-start' }}>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Archive note
      </Button>
      <a href="#first">First link</a>
      <a href="#second">Second link</a>
      <Button size="small" sx={{ position: 'fixed', left: 40, bottom: 30 }}>
        Help
      </Button>
      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        message="Note archived"
        action={
          <React.Fragment>
            <Button color="inherit" size="small" onClick={handleClose}>
              Undo
            </Button>
            <IconButton size="small" aria-label="Close" color="inherit" onClick={handleClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </React.Fragment>
        }
      />
    </Box>
  );
}
