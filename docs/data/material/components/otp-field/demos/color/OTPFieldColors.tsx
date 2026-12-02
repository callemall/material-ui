import Box from '@mui/material/Box';
import OTPField from '@mui/material/OTPField';

export default function OTPFieldColors() {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
      {/* @focus-start */}
      <OTPField label="Outlined secondary" length={4} color="secondary" focused />
      <OTPField
        label="Filled success"
        length={4}
        variant="filled"
        color="success"
        focused
      />
      <OTPField
        label="Standard warning"
        length={4}
        variant="standard"
        color="warning"
        focused
      />
      {/* @focus-end */}
    </Box>
  );
}
