import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';
import StarBorderIcon from '@mui/icons-material/StarBorder';

const image = (fill) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="${fill}"/></svg>`,
  )}`;

// The default bar is `rgba(0, 0, 0, 0.5)` with white text. Over a white image the
// text is 3.95:1, below the 4.5:1 minimum (1.4.3). axe cannot read the pixels of
// an image under the bar, so it returns `incomplete` for the first two items. The
// third item has no image, only a white background, so axe records the failure.
// The CSS layout suite also runs on this fixture, because its width is fluid.
export default function ImageListA11yOverlayBars() {
  return (
    <ImageList cols={2} rowHeight={160} gap={8} sx={{ width: '100%', maxWidth: 500 }}>
      <ImageListItem>
        <img src={image('#fff')} alt="Snowfield" />
        <ImageListItemBar
          title="Snowfield"
          subtitle="by Ana"
          actionIcon={
            <IconButton sx={{ color: 'common.white' }} aria-label="info about Snowfield">
              <InfoIcon />
            </IconButton>
          }
        />
      </ImageListItem>
      <ImageListItem>
        <img src={image('#000')} alt="Night sky" />
        <ImageListItemBar
          title="Night sky"
          subtitle="by Ben"
          position="top"
          actionPosition="left"
          actionIcon={
            <IconButton sx={{ color: 'common.white' }} aria-label="star Night sky">
              <StarBorderIcon />
            </IconButton>
          }
        />
      </ImageListItem>
      <ImageListItem sx={{ bgcolor: 'common.white' }}>
        <ImageListItemBar title="White" subtitle="No image" />
      </ImageListItem>
    </ImageList>
  );
}