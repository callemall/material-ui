import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import IconButton from '@mui/material/IconButton';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen, isJsdom } from '@mui/internal-test-utils';
import ImageList, { imageListClasses as classes } from '@mui/material/ImageList';
import describeConformance from '../../test/describeConformance';

const itemsData = [
  {
    img: '/fake.png',
    title: 'Breakfast',
    author: 'jill111',
  },
  {
    img: '/fake.png',
    title: 'Tasty burger',
    author: 'director90',
  },
];

describe('<ImageList />', () => {
  const { render } = createRenderer();

  describeConformance(
    <ImageList>
      <div />
    </ImageList>,
    () => ({
      classes,
      inheritComponent: 'ul',
      render,
      refInstanceof: window.HTMLUListElement,
      testComponentPropWith: 'li',
      muiName: 'MuiImageList',
      testVariantProps: { variant: 'masonry' },
      skip: ['componentProp'],
    }),
  );

  const children = itemsData.map((item) => (
    <span key={item.title} title={item.title} data-testid="test-children">
      <img src={item.img} alt="foo" />
    </span>
  ));

  it('should render children by default', () => {
    render(<ImageList>{children}</ImageList>);

    expect(screen.getAllByTestId('test-children').length).to.equal(2);
  });

  describe('classes:', () => {
    it('should render with the root and standard classes by default', () => {
      render(<ImageList data-testid="test-root">{children}</ImageList>);

      expect(screen.getByTestId('test-root')).to.have.class(classes.root);
      expect(screen.getByTestId('test-root')).to.have.class(classes.standard);
    });

    it('should render with the masonry class', () => {
      render(
        <ImageList data-testid="test-root" variant="masonry">
          {children}
        </ImageList>,
      );

      expect(screen.getByTestId('test-root')).to.have.class(classes.root);
      expect(screen.getByTestId('test-root')).to.have.class(classes.masonry);
    });

    it('should render with the quilted class', () => {
      render(
        <ImageList data-testid="test-root" variant="quilted">
          {children}
        </ImageList>,
      );

      expect(screen.getByTestId('test-root')).to.have.class(classes.root);
      expect(screen.getByTestId('test-root')).to.have.class(classes.quilted);
    });

    it('should render with the woven class', () => {
      render(
        <ImageList data-testid="test-root" variant="woven">
          {children}
        </ImageList>,
      );

      expect(screen.getByTestId('test-root')).to.have.class(classes.root);
      expect(screen.getByTestId('test-root')).to.have.class(classes.woven);
    });
  });

  describe('style attribute:', () => {
    it.skipIf(!isJsdom())(
      'should render with default grid-template-columns and gap styles',
      function test() {
        render(<ImageList data-testid="test-root">{children}</ImageList>);

        expect(screen.getByTestId('test-root').style['grid-template-columns']).to.equal(
          'repeat(2, 1fr)',
        );
        expect(screen.getByTestId('test-root').style.gap).to.equal('4px');
      },
    );

    it('should overwrite style', () => {
      const style = { backgroundColor: 'red' };

      render(
        <ImageList style={style} data-testid="test-root">
          {children}
        </ImageList>,
      );

      expect(screen.getByTestId('test-root')).toHaveInlineStyle({ backgroundColor: 'red' });
    });
  });

  describe('props:', () => {
    describe('prop: component', () => {
      it('should render a ul by default', () => {
        const { container } = render(<ImageList>{children}</ImageList>);
        expect(container.firstChild).to.have.property('nodeName', 'UL');
      });

      it('should render a different component', () => {
        const { container } = render(<ImageList component="div">{children}</ImageList>);
        expect(container.firstChild).to.have.property('nodeName', 'DIV');
      });
    });

    describe('prop: className', () => {
      it('should append the className to the root element', () => {
        const { container } = render(<ImageList className="foo">{children}</ImageList>);
        expect(container.firstChild).to.have.class('foo');
      });
    });

    describe('prop: variant', () => {
      it.skipIf(!isJsdom())(
        'should render with column-count and column-gap styles',
        function test() {
          render(
            <ImageList data-testid="test-root" variant="masonry">
              {children}
            </ImageList>,
          );

          expect(screen.getByTestId('test-root').style['column-count']).to.equal('2');
          expect(screen.getByTestId('test-root').style['column-gap']).to.equal('4px');
        },
      );
    });

    describe('prop: cols', () => {
      it.skipIf(!isJsdom())(
        'should render with modified grid-template-columns style',
        function test() {
          render(
            <ImageList data-testid="test-root" cols={4}>
              {children}
            </ImageList>,
          );

          expect(screen.getByTestId('test-root').style['grid-template-columns']).to.equal(
            'repeat(4, 1fr)',
          );
        },
      );

      it.skipIf(!isJsdom())('should render with modified column-count style', function test() {
        render(
          <ImageList data-testid="test-root" variant="masonry" cols={4}>
            {children}
          </ImageList>,
        );

        expect(screen.getByTestId('test-root').style['column-count']).to.equal('4');
      });
    });

    describe('prop: gap', () => {
      it.skipIf(isJsdom())(
        'should render with modified grid-template-columns style',
        function test() {
          render(
            <ImageList data-testid="test-root" gap={8}>
              {children}
            </ImageList>,
          );

          expect(screen.getByTestId('test-root')).toHaveComputedStyle({
            rowGap: '8px',
            columnGap: '8px',
          });
        },
      );

      it.skipIf(isJsdom())('should render with modified column-gap style', function test() {
        render(
          <ImageList data-testid="test-root" variant="masonry" gap={8}>
            {children}
          </ImageList>,
        );

        expect(screen.getByTestId('test-root')).toHaveComputedStyle({
          columnGap: '8px',
        });
      });
    });
  });
  
  describe('WCAG 2.2 conformance', () => {
    function renderList(props) {
      return render(
        <ImageList {...props}>
          {itemsData.map((item) => (
            <ImageListItem key={item.title}>
              <img src={item.img} alt={item.title} />
              <ImageListItemBar
                title={item.title}
                actionIcon={<IconButton aria-label={`info about ${item.title}`} />}
              />
            </ImageListItem>
          ))}
        </ImageList>,
      );
    }

    describe('1.3.1 Info and Relationships', () => {
      it('exposes a list with one list item per image', () => {
        renderList();

        expect(screen.getAllByRole('list')).to.have.length(1);
        expect(screen.getAllByRole('listitem')).to.have.length(itemsData.length);
      });

      it('counts a subheader inside an ImageListItem as a list item', () => {
        render(
          <ImageList>
            <ImageListItem cols={2}>
              <div>December</div>
            </ImageListItem>
            {itemsData.map((item) => (
              <ImageListItem key={item.title}>
                <img src={item.img} alt={item.title} />
              </ImageListItem>
            ))}
          </ImageList>,
        );

        // The TitlebarImageList demo uses this pattern, so a screen reader counts the subheader.
        expect(screen.getAllByRole('listitem')).to.have.length(itemsData.length + 1);
      });
    });

    describe('1.3.2 Meaningful Sequence', () => {
      ['standard', 'quilted', 'woven', 'masonry'].forEach((variant) => {
        it(`keeps the children in DOM order in the ${variant} variant`, () => {
          renderList({ variant });

          expect(screen.getAllByRole('img').map((img) => img.getAttribute('alt'))).to.deep.equal(
            itemsData.map((item) => item.title),
          );
        });
      });

      it.skipIf(!isJsdom())(
        'lays out masonry in CSS columns, so the DOM order runs down each column',
        function test() {
          renderList({ variant: 'masonry', cols: 3 });

          // test/regressions/index.test.js pins the visual order in a browser.
          expect(screen.getByRole('list').style['column-count']).to.equal('3');
        },
      );
    });

    describe('2.4.3 Focus Order', () => {
      ['standard', 'masonry'].forEach((variant) => {
        it(`moves through the action icons in DOM order in the ${variant} variant`, async () => {
          const { user } = renderList({ variant });

          await user.tab();
          expect(screen.getByRole('button', { name: 'info about Breakfast' })).toHaveFocus();
          await user.tab();
          expect(screen.getByRole('button', { name: 'info about Tasty burger' })).toHaveFocus();
        });
      });
    });
  });
});
