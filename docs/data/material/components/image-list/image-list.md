---
productId: material-ui
title: Image List React component
components: ImageList, ImageListItem, ImageListItemBar
materialDesign: https://m2.material.io/components/image-lists
githubLabel: 'scope: image list'
githubSource: packages/mui-material/src/ImageList
---

# Image List

<p class="description">The Image List displays a collection of images in an organized grid.</p>

Image lists represent a collection of items in a repeated pattern. They help improve the visual comprehension of the content they hold.

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

## Standard image list

Standard image lists are best for items of equal importance. They have a uniform container size, ratio, and spacing.

{{"component": "file://./demos/standard/index.ts"}}

## Quilted image list

Quilted image lists emphasize certain items over others in a collection. They create hierarchy using varied container sizes and ratios.

{{"component": "file://./demos/quilted/index.ts"}}

## Woven image list

Woven image lists use alternating container ratios to create a rhythmic layout. A woven image list is best for browsing peer content.

{{"component": "file://./demos/woven/index.ts"}}

## Masonry image list

Masonry image lists use dynamically sized container heights that reflect the aspect ratio of each image. This image list is best used for browsing uncropped peer content.

{{"component": "file://./demos/masonry/index.ts"}}

## Image list with title bars

This example demonstrates the use of the `ImageListItemBar` to add an overlay to each item.
The overlay can accommodate a `title`, `subtitle` and secondary action - in this example an `IconButton`.

{{"component": "file://./demos/titlebar/index.ts"}}

### Title bar below image (standard)

The title bar can be placed below the image.

{{"component": "file://./demos/titlebar-below/index.ts"}}

### Title bar below image (masonry)

{{"component": "file://./demos/titlebar-below-masonry/index.ts"}}

## Custom image list

In this example the items have a customized titlebar, positioned at the top and with a custom gradient `titleBackground`.
The secondary action `IconButton` is positioned on the left. The `gap` prop is used to adjust the gap between items.

{{"component": "file://./demos/custom/index.ts", "collapseToEmpty": true}}

## Accessibility

The Image List renders a `<ul>`, and each Image List Item renders an `<li>`, so screen readers announce a list and its item count.
A subheader inside an Image List Item, as in the title bar demo, counts as an item.

### Alternative text

Give each image an `alt` text that describes it.
If the image is decorative, or the title bar already names it, set `alt=""` so screen readers skip it.

### Title bars

The default title bar has a translucent black background and white text.
Over a light image, the text contrast falls below the 4.5:1 minimum.
Give the title bar a darker `background`, such as `rgba(0, 0, 0, 0.6)`, or place it below the image with `position="below"`.

The title and subtitle stay on one line and end with an ellipsis when they don't fit.
To show the full text, set `whiteSpace: 'normal'` on `.MuiImageListItemBar-title` and `.MuiImageListItemBar-subtitle`.

The title has a fixed line height, so at a 200% text size its letters are clipped at the top and bottom.
To prevent this, set a relative `lineHeight`, such as `1.5` on `.MuiImageListItemBar-title` and `1.25` on `.MuiImageListItemBar-subtitle`.

Give each action icon an `aria-label` that names its image, for example "info about Breakfast".

### Scrolling

When you give the Image List a fixed height, it scrolls.
If its items have no focusable content, keyboard users may not be able to reach and scroll it.
Add `tabIndex={0}` and an `aria-label` to the Image List, or include a focusable element in each item.

### Reading order

In the `masonry` variant, items flow down each column.
Screen readers and the <kbd>Tab</kbd> key go down the first column before moving to the next.
If the order matters, use the `standard` or `quilted` variant, which keep the order across each row.
