import Stack from '@mui/material/Stack';
import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';

const image = (fill) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="${fill}"/></svg>`,
  )}`;

// The bar title does not wrap, so it ends with an ellipsis when the bar is too
// narrow. The first title fits its 240px item at 100% text size. The second fits
// a wide viewport but not 320 CSS px. The third uses `whiteSpace: 'normal'`, the
// workaround in knownGaps.json.
export default function ImageListA11yLongTitle() {
  return (
    <Stack spacing={2}>
      <ImageList cols={1} sx={{ width: 240 }}>
        <ImageListItem>
          <img src={image('#333')} alt="" />
          <ImageListItemBar title="Breakfast by the lakeside" />
        </ImageListItem>
      </ImageList>
      <ImageList cols={1}>
        <ImageListItem>
          <img src={image('#333')} alt="" />
          <ImageListItemBar title="Quarterly accessibility review for the design system team" />
        </ImageListItem>
      </ImageList>
      <ImageList cols={1}>
        <ImageListItem>
          <img src={image('#333')} alt="" />
          <ImageListItemBar
            title="Quarterly accessibility review for the design system team"
            sx={{ '& .MuiImageListItemBar-title': { whiteSpace: 'normal' } }}
          />
        </ImageListItem>
      </ImageList>
    </Stack>
  );
}
