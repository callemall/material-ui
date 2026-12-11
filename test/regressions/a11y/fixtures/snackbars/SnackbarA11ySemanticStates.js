import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import SnackbarContent from '@mui/material/SnackbarContent';

const noop = () => {};

// The roles that a Snackbar can have: the default `alert` role, a `status` role
// through the content slot, and an Alert as the child. The last item is a
// SnackbarContent without a Snackbar.
export default function SnackbarA11ySemanticStates() {
  return (
    <Box sx={{ minHeight: '100vh', pt: 12 }}>
      <Snackbar
        open
        transitionDuration={0}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        message="Draft saved"
        slotProps={{ content: { role: 'status' } }}
      />
      <Snackbar
        open
        transitionDuration={0}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" variant="filled" onClose={noop} sx={{ width: '100%' }}>
          The payment is complete.
        </Alert>
      </Snackbar>
      <SnackbarContent
        message="The file is in the trash."
        action={
          <Button color="inherit" size="small">
            Restore
          </Button>
        }
        sx={{ maxWidth: 400 }}
      />
    </Box>
  );
}
