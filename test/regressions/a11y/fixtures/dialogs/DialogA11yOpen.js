import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

// An open Dialog with a title, a description, and two actions. `disablePortal`
// keeps the Dialog in the test case element, which is the element that axe scans.
// The Dialog has a fixed position and gives the page no height. The Box makes the
// page as high as the viewport, so that axe does not rate the text as clipped.
export default function DialogA11yOpen() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Dialog open disablePortal aria-describedby="dialog-a11y-open-description">
        <DialogTitle>Use the location service?</DialogTitle>
        <DialogContent>
          <DialogContentText id="dialog-a11y-open-description">
            The location service sends anonymous location data to the provider, also when no app is
            open.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button>Disagree</Button>
          <Button>Agree</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
