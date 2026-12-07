import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Stack from '@mui/material/Stack';

const severities = ['error', 'warning', 'info', 'success'];
// The `filled` variant is covered by the `FilledAlerts` demo, where the default palette's
// failing `color-contrast` results are recorded and not asserted.
const variants = ['standard', 'outlined'];

export default function AlertA11yColorMatrix() {
  return (
    <Stack spacing={1}>
      {variants.map((variant) =>
        severities.map((severity) => (
          <Alert key={`${variant}-${severity}`} severity={severity} variant={variant}>
            <AlertTitle>{`${severity} (${variant})`}</AlertTitle>
            This is the {severity} alert message.
          </Alert>
        )),
      )}
    </Stack>
  );
}
