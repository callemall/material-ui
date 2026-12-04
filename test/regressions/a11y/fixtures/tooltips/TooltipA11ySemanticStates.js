import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import ArchiveIcon from '@mui/icons-material/Archive';
import DeleteIcon from '@mui/icons-material/Delete';

// The closed state of each naming mode.
export default function TooltipA11ySemanticStates() {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      {/* A string title names an icon-only trigger, also while the tooltip is closed. */}
      <Tooltip title="Delete">
        <IconButton>
          <DeleteIcon />
        </IconButton>
      </Tooltip>
      {/* With `describeChild`, the visible label stays the name. */}
      <Tooltip describeChild title="Does not add if it already exists.">
        <Button>Add</Button>
      </Tooltip>
      {/* A title that is not a string cannot name a closed trigger, so the trigger has its own name. */}
      <Tooltip title={<em>Archive</em>}>
        <IconButton aria-label="Archive">
          <ArchiveIcon />
        </IconButton>
      </Tooltip>
      {/* The documented wrapper for a disabled trigger. */}
      <Tooltip describeChild title="You don't have permission to do this">
        <span>
          <Button disabled>Publish</Button>
        </span>
      </Tooltip>
    </Stack>
  );
}
