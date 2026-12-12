import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import DeleteIcon from '@mui/icons-material/Delete';

// A tooltip shows only on hover or focus. This fixture renders the tooltips open
// and inside the test case (`disablePortal`), so axe and the layout suite can check them.
const popper = { disablePortal: true };

const longTitle =
  'Removes the selected rows from the table. You cannot undo this action after you save the page.';

export default function TooltipA11yOpen() {
  return (
    <Box sx={{ display: 'grid', gap: 10, justifyItems: 'start', pb: 12 }}>
      <Tooltip open title="Delete" slotProps={{ popper }}>
        <IconButton>
          <DeleteIcon />
        </IconButton>
      </Tooltip>
      <Tooltip
        open
        arrow
        describeChild
        title="Does not add if it already exists."
        slotProps={{ popper }}
      >
        <Button>Add</Button>
      </Tooltip>
      <Tooltip open describeChild title={longTitle} slotProps={{ popper }}>
        <Button>Delete rows</Button>
      </Tooltip>
    </Box>
  );
}
