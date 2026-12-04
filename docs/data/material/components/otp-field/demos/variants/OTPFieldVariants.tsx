import OTPField from '@mui/material/OTPField';
import Stack from '@mui/material/Stack';

export default function OTPFieldVariants() {
  return (
    <Stack spacing={3} sx={{ alignItems: 'flex-start' }}>
      {/* @focus-start */}
      <OTPField label="Outlined" length={4} defaultValue="0123" variant="outlined" />
      <OTPField label="Filled" length={4} defaultValue="0123" variant="filled" />
      <OTPField label="Standard" length={4} defaultValue="0123" variant="standard" />
      {/* @focus-end */}
    </Stack>
  );
}
