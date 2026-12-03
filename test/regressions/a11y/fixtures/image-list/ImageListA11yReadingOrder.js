import Stack from '@mui/material/Stack';
import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';

const image = (fill, height = 200) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="${height}"><rect width="100%" height="100%" fill="${fill}"/></svg>`,
  )}`;

// Heights pair up (1+2, 3+4, 5+6 are equal), so the masonry columns balance with
// two items each: items 1 and 2 share the first column.
const MASONRY_HEIGHTS = [200, 140, 160, 180, 140, 200];

const QUILTED = [
  { n: 1, rows: 2, cols: 2 },
  { n: 2 },
  { n: 3 },
  { n: 4, cols: 2 },
  { n: 5, cols: 2 },
  { n: 6, cols: 2 },
];

// Each item has a numbered title and an action button, so a screen reader and
// the Tab key expose the DOM order. Compare it with the visual order.
export default function ImageListA11yReadingOrder() {
  return (
    <Stack spacing={4} sx={{ width: '100%', maxWidth: 500 }}>
      <ImageList variant="masonry" cols={3} gap={8}>
        {MASONRY_HEIGHTS.map((height, index) => (
          <ImageListItem key={index}>
            <img src={image('#90caf9', height)} alt="" />
            <ImageListItemBar
              position="below"
              title={`Item ${index + 1}`}
              actionIcon={
                <IconButton aria-label={`info about Item ${index + 1}`}>
                  <InfoIcon />
                </IconButton>
              }
            />
          </ImageListItem>
        ))}
      </ImageList>
      <ImageList variant="quilted" cols={4} rowHeight={100}>
        {QUILTED.map(({ n, rows = 1, cols = 1 }) => (
          <ImageListItem key={n} rows={rows} cols={cols}>
            <img src={image('#a5d6a7')} alt="" />
            <ImageListItemBar
              title={`Item ${n}`}
              actionIcon={
                <IconButton sx={{ color: 'common.white' }} aria-label={`info about Item ${n}`}>
                  <InfoIcon />
                </IconButton>
              }
            />
          </ImageListItem>
        ))}
      </ImageList>
    </Stack>
  );
}