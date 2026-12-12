import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import IconButton from '@mui/material/IconButton';
import ImageListItemBar, {
  imageListItemBarClasses as classes,
} from '@mui/material/ImageListItemBar';
import describeConformance from '../../test/describeConformance';
import { blend, contrastRatio, WCAG_MINIMUM_RATIO } from '../../test/contrast';

describe('<ImageListItemBar />', () => {
  const { render } = createRenderer();

  describeConformance(<ImageListItemBar title="conform?" />, () => ({
    classes,
    inheritComponent: 'div',
    render,
    refInstanceof: window.HTMLDivElement,
    muiName: 'MuiImageListItemBar',
    testDeepOverrides: { slotName: 'titleWrap', slotClassName: classes.titleWrap },
    testVariantProps: { position: 'top', actionPosition: 'left' },
    skip: ['componentProp'],
  }));

  const itemData = {
    img: '/fake.png',
    title: 'Breakfast',
    author: 'jill111',
  };

  describe('props:', () => {
    describe('prop: title', () => {
      it('should render a title', () => {
        const { container } = render(<ImageListItemBar title={itemData.title} />);

        expect(container.querySelector('div')).to.have.text(itemData.title);
      });
    });

    describe('prop: subtitle', () => {
      it('should render a subtitle', () => {
        const { container } = render(<ImageListItemBar subtitle={itemData.author} />);

        expect(container.querySelector('div')).to.have.text(itemData.author);
      });
    });

    describe('prop:actionPosition', () => {
      it('should render the actionPositionLeft class', () => {
        const { container } = render(<ImageListItemBar title="text" actionPosition="left" />);

        expect(container.querySelector('div')).to.have.class(classes.root);
        expect(container.querySelector('div')).to.have.class(classes.actionPositionLeft);
      });

      it('should render the actionPositionRight class', () => {
        const { container } = render(<ImageListItemBar title="text" actionPosition="right" />);

        expect(container.querySelector('div')).to.have.class(classes.root);
        expect(container.querySelector('div')).to.have.class(classes.actionPositionRight);
      });
    });

    describe('prop: position', () => {
      describe('position="top"', () => {
        it('should render the positionTop class', () => {
          const { container } = render(<ImageListItemBar title="text" position="top" />);

          expect(container.querySelector('div')).to.have.class(classes.root);
          expect(container.querySelector('div')).to.have.class(classes.positionTop);
        });
      });

      describe('position="below"', () => {
        it('should render the positionBelow class', () => {
          const { container } = render(<ImageListItemBar title="text" position="below" />);

          expect(container.querySelector('div')).to.have.class(classes.root);
          expect(container.querySelector('div')).to.have.class(classes.positionBelow);
        });

        it('should render the titleWrap class and positionBelow on the root', () => {
          const { container } = render(<ImageListItemBar title="text" position="below" />);

          expect(container.querySelector('div')).to.have.class(classes.positionBelow);
          expect(container.firstChild.querySelector('div')).to.have.class(classes.titleWrap);
        });
      });
    });

    describe('prop: actionPosition', () => {
      it('should render the titleWrap class and actionPositionLeft on the root', () => {
        const { container } = render(
          <ImageListItemBar title="text" actionIcon={<div />} actionPosition="left" />,
        );

        expect(container.querySelector('div')).to.have.class(classes.actionPositionLeft);
        expect(container.firstChild.querySelector('div')).to.have.class(classes.titleWrap);
      });
    });
  });

  describe('classes:', () => {
    it('should render with the root and positionBottom classes by default', () => {
      const { container } = render(<ImageListItemBar title="text" />);

      expect(container.querySelector('div')).to.have.class(classes.root);
      expect(container.querySelector('div')).to.have.class(classes.positionBottom);
    });
  });
  describe('WCAG 2.2 conformance', () => {
    describe('1.3.1 Info and Relationships', () => {
      it('renders the title and subtitle as plain text, not as headings', () => {
        render(<ImageListItemBar title={itemData.title} subtitle={itemData.author} />);

        expect(screen.queryByRole('heading')).to.equal(null);
        expect(screen.getByText(itemData.title)).to.have.class(classes.title);
        expect(screen.getByText(itemData.author)).to.have.class(classes.subtitle);
      });
    });

    describe('1.4.3 Contrast (Minimum)', () => {
      /** The contrast of the default title over an image of one solid color. */
      function titleContrast(imageColor) {
        const { container } = render(<ImageListItemBar title={itemData.title} />);
        const bar = container.querySelector(`.${classes.root}`);
        const titleWrap = container.querySelector(`.${classes.titleWrap}`);
        // The bar is translucent, so composite it over the image.
        const fill = blend(window.getComputedStyle(bar).backgroundColor, 1, imageColor);
        return contrastRatio(window.getComputedStyle(titleWrap).color, fill);
      }

      it('keeps the title at 4.5:1 over a black image', () => {
        expect(titleContrast('#000')).to.be.at.least(WCAG_MINIMUM_RATIO.normalText);
      });

      it('falls short of 4.5:1 over a white image (documented gap)', () => {
        // 3.95:1. When this fails, the default bar is dark enough:
        // update ImageList/accessibility.md and knownGaps.json.
        expect(titleContrast('#fff')).to.be.below(WCAG_MINIMUM_RATIO.normalText);
      });
    });

    describe('4.1.2 Name, Role, Value', () => {
      it('keeps the accessible name the author gives the action icon', () => {
        render(
          <ImageListItemBar
            title={itemData.title}
            actionIcon={<IconButton aria-label={`info about ${itemData.title}`} />}
          />,
        );

        expect(screen.getByRole('button', { name: 'info about Breakfast' })).toBeVisible();
      });
    });
  });
});
