import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';

const timeSlots = [9, 10, 12, 13, 15, 16].map((hour) => ({
  value: hour,
  label: `${hour}:00`,
}));

function formatPrice(value: number) {
  return `$${value}`;
}

function formatTime(value: number) {
  return `${value}:00`;
}

export default function DraggableTrackSlider() {
  return (
    <Box sx={{ width: 320 }}>
      {/* @focus-start */}
      <Typography gutterBottom>Price</Typography>
      <Slider
        draggableTrack
        defaultValue={[200, 600]}
        max={1000}
        getAriaLabel={(index) => (index === 0 ? 'Minimum price' : 'Maximum price')}
        getAriaValueText={formatPrice}
        valueLabelFormat={formatPrice}
        valueLabelDisplay="auto"
      />
      <Typography gutterBottom sx={{ mt: 2 }}>
        Meeting time
      </Typography>
      <Slider
        draggableTrack
        defaultValue={[9, 10]}
        min={9}
        max={16}
        step={null}
        marks={timeSlots}
        getAriaLabel={(index) => (index === 0 ? 'Start time' : 'End time')}
        getAriaValueText={formatTime}
        valueLabelFormat={formatTime}
        valueLabelDisplay="auto"
      />
      {/* @focus-end */}
    </Box>
  );
}
