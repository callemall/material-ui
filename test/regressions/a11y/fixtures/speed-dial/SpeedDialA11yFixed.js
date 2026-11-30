import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import PrintIcon from '@mui/icons-material/Print';

export default function SpeedDialA11yFixed() {
  return (
    <Box sx={{ maxWidth: 280, pb: 16 }}>
      {Array.from({ length: 12 }, (_, index) => (
        <Box key={index} sx={{ py: 4 }}>
          <Button>Page action {index + 1}</Button>
        </Box>
      ))}
      <SpeedDial
        ariaLabel="Fixed document actions"
        icon={<SpeedDialIcon />}
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
      >
        <SpeedDialAction
          icon={<PrintIcon />}
          slotProps={{ tooltip: { title: 'Print document' } }}
        />
      </SpeedDial>
    </Box>
  );
}
