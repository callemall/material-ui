import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Link from '@mui/material/Link';

const sections = Array.from({ length: 12 }, (_, index) => index + 1);

// An open Dialog with `scroll="paper"` and content that is longer than the viewport.
// Each section has a link, so the keyboard focus moves through the scroll container.
export default function DialogA11yScroll() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Dialog open disablePortal scroll="paper">
        <DialogTitle>Terms of service</DialogTitle>
        <DialogContent dividers>
          {sections.map((section) => (
            <DialogContentText key={section} sx={{ mb: 2 }}>
              Section {section}. The service keeps the data that you add to your account. You can
              export the data or delete the data at any time.{' '}
              <Link href={`#section-${section}`}>Read section {section}</Link>
            </DialogContentText>
          ))}
        </DialogContent>
        <DialogActions>
          <Button>Decline</Button>
          <Button>Accept</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
