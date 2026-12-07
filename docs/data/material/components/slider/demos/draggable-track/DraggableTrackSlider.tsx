import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';

export default function DraggableTrackSlider() {
  return (
    <Box sx={{ width: 300 }}>
      {/* @focus-start */}
      <Slider
        draggableTrack
        defaultValue={[20, 60]}
        getAriaLabel={(index) => (index === 0 ? 'Range start' : 'Range end')}
        valueLabelDisplay="on"
      />
      {/* @focus-end */}
    </Box>
  );
}
