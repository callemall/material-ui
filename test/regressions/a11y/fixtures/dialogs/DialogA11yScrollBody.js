import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

const paragraphs = Array.from({ length: 12 }, (_, index) => index + 1);

// An open Dialog with `scroll="body"` and long content that has no focusable element.
// The container around the paper is the scroll container, so the whole Dialog scrolls.
export default function DialogA11yScrollBody() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Dialog open disablePortal scroll="body">
        <DialogTitle>Release notes</DialogTitle>
        <DialogContent>
          {paragraphs.map((paragraph) => (
            <DialogContentText key={paragraph} sx={{ mb: 2 }}>
              Paragraph {paragraph}. This release changes the default settings of the editor. It
              also adds a new export format and removes two options that had no effect.
            </DialogContentText>
          ))}
        </DialogContent>
        <DialogActions>
          <Button>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
