import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';

// The test harness blocks network images, so this fixture draws its own: a solid
// SVG data URI renders as a real `<img>` (see AvatarA11yImage).
const image = (fill) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="${fill}"/></svg>`,
  )}`;

// The title bars sit below the images, so axe can read the text contrast.
export default function ImageListA11ySemanticStates() {
  return (
    <ImageList cols={2} gap={8} sx={{ width: '100%', maxWidth: 500 }}>
      <ImageListItem>
        <img src={image('#90caf9')} alt="Breakfast on a wooden table" />
        <ImageListItemBar
          position="below"
          title="Breakfast"
          subtitle="by Ana"
          actionIcon={
            <IconButton aria-label="info about Breakfast">
              <InfoIcon />
            </IconButton>
          }
        />
      </ImageListItem>
      <ImageListItem>
        {/* Decorative: the title bar already names the image. */}
        <img src={image('#a5d6a7')} alt="" />
        <ImageListItemBar position="below" title="Burger" subtitle="by Ben" />
      </ImageListItem>
      <ImageListItem>
        <img src={image('#ffcc80')} alt="A camera on a desk" />
      </ImageListItem>
      <ImageListItem>
        <img src={image('#ce93d8')} alt="A cup of coffee" />
        <ImageListItemBar position="below" title="Coffee" />
      </ImageListItem>
    </ImageList>
  );
}