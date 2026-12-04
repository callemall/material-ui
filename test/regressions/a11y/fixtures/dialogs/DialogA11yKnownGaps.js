import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';

// An open Dialog that has no DialogTitle. The `aria-label` is on the Dialog, not on the paper slot.
export default function DialogA11yKnownGaps() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Dialog open disablePortal aria-label="Discard the draft">
        <DialogContent>
          <DialogContentText>Discard the draft?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button>Cancel</Button>
          <Button>Discard</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
