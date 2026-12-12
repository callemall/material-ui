import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ArchiveIcon from '@mui/icons-material/Archive';

// Documented gap: a title that is not a string names the trigger only while the
// tooltip is open, so axe finds a closed icon-only trigger without a name (4.1.2).
export default function TooltipA11yKnownGaps() {
  return (
    <Tooltip title={<em>Archive</em>}>
      <IconButton>
        <ArchiveIcon />
      </IconButton>
    </Tooltip>
  );
}
