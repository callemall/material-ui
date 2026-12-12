import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';

// Centered triggers with a `left` and a `right` tooltip. The Playwright tests focus
// each trigger at a viewport of 320 CSS px. The first two triggers show a documented
// gap (1.4.4, 1.4.10). The last two show the workarounds from the report.
const title = 'Removes the selected rows from the table.';

// Lets Popper also use the space above and below the trigger.
const fallback = {
  modifiers: [{ name: 'flip', options: { fallbackPlacements: ['right', 'bottom', 'top'] } }],
};

export default function TooltipA11ySidePlacements() {
  return (
    <Box sx={{ display: 'grid', gap: 10, justifyItems: 'center', py: 12 }}>
      <Tooltip describeChild placement="left" title={title}>
        <Button>Left</Button>
      </Tooltip>
      <Tooltip describeChild placement="right" title={title}>
        <Button>Right</Button>
      </Tooltip>
      <Tooltip describeChild placement="left" title={title} slotProps={{ popper: fallback }}>
        <Button>Fallback</Button>
      </Tooltip>
      <Tooltip describeChild placement="bottom" title={title}>
        <Button>Bottom</Button>
      </Tooltip>
    </Box>
  );
}
