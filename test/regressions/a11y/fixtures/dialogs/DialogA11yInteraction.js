import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

// A Dialog that a button opens, for the keyboard tests. The Dialog renders in a portal,
// as it does by default. The link after the trigger is content behind the Dialog.
export default function DialogA11yInteraction() {
  const [open, setOpen] = React.useState(false);
  const handleClose = () => setOpen(false);

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <a href="#behind">Link behind the dialog</a>
      <Dialog open={open} onClose={handleClose} aria-describedby="dialog-a11y-interaction-text">
        <DialogTitle>Delete the project?</DialogTitle>
        <DialogContent>
          <DialogContentText id="dialog-a11y-interaction-text">
            You cannot restore a deleted project.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleClose}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
