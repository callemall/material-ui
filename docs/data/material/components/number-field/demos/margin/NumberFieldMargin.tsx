import Box from '@mui/material/Box';
import NumberField from '@mui/material/NumberField';

function RedBar() {
  return (
    <Box
      sx={(theme) => ({
        height: 20,
        backgroundColor: 'rgba(255, 0, 0, 0.1)',
        ...theme.applyStyles('dark', {
          backgroundColor: 'rgb(255 132 132 / 25%)',
        }),
      })}
    />
  );
}

export default function NumberFieldMargin() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        '& .MuiNumberField-root': { width: '30ch', maxWidth: '100%' },
      }}
    >
      {/* @focus-start */}
      <RedBar />
      <NumberField label={'margin="none"'} />
      <RedBar />
      <NumberField label={'margin="dense"'} margin="dense" />
      <RedBar />
      <NumberField label={'margin="normal"'} margin="normal" />
      <RedBar />
      {/* @focus-end */}
    </Box>
  );
}
