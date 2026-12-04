import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

// An open `fullScreen` Dialog.
export default function DialogA11yFullScreen() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Dialog open disablePortal fullScreen aria-describedby="dialog-a11y-full-screen-description">
        <DialogTitle>Subscribe to the newsletter</DialogTitle>
        <DialogContent>
          <DialogContentText id="dialog-a11y-full-screen-description">
            We send one message each month, and you can unsubscribe at any time.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button>Cancel</Button>
          <Button>Subscribe</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
