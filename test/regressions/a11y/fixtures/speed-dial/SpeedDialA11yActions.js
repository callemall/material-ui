import * as React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import PrintIcon from '@mui/icons-material/Print';

function Actions({ direction = 'up', persistent = false }) {
  const [open, setOpen] = React.useState(true);
  return (
    <Box sx={{ height: 280, width: 280, maxWidth: '100%', position: 'relative' }}>
      <SpeedDial
        ariaLabel={persistent ? 'Persistent document actions' : `Document actions ${direction}`}
        direction={direction}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        icon={<SpeedDialIcon />}
        sx={{
          position: 'absolute',
          ...(direction === 'down' ? { top: 16 } : { bottom: 16 }),
          ...(direction === 'right' ? { left: 16 } : { right: 16 }),
        }}
      >
        <SpeedDialAction
          icon={<FileCopyIcon />}
          slotProps={{ tooltip: { title: 'Copy document', ...(persistent && { open: true }) } }}
        />
        <SpeedDialAction
          icon={<PrintIcon />}
          slotProps={{ tooltip: { title: 'Print document', ...(persistent && { open: true }) } }}
        />
      </SpeedDial>
    </Box>
  );
}

Actions.propTypes = {
  direction: PropTypes.oneOf(['up', 'down', 'left', 'right']),
  persistent: PropTypes.bool,
};

export default function SpeedDialA11yActions() {
  return (
    <Stack spacing={2} sx={{ width: 280, maxWidth: '100%' }}>
      {['up', 'down', 'left', 'right'].map((direction) => (
        <Actions key={direction} direction={direction} />
      ))}
      <Actions persistent />
    </Stack>
  );
}
