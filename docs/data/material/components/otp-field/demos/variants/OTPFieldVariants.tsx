import Box from '@mui/material/Box';
import OTPField from '@mui/material/OTPField';

export default function OTPFieldVariants() {
  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 3 }}
    >
      {/* @focus-start */}
      <OTPField label="Outlined" length={4} defaultValue="0123" variant="outlined" />
      <OTPField label="Filled" length={4} defaultValue="0123" variant="filled" />
      <OTPField label="Standard" length={4} defaultValue="0123" variant="standard" />
      {/* @focus-end */}
    </Box>
  );
}
