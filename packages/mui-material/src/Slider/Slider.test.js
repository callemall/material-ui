import { beforeEach, expect, it, describe } from 'vitest';
import * as React from 'react';
import PropTypes from 'prop-types';
import { spy, stub } from 'sinon';
import {
  act,
  createRenderer,
  fireEvent,
  focusVisible,
  screen,
  supportsTouch,
  isJsdom,
  waitFor,
} from '@mui/internal-test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Slider, { sliderClasses as classes } from '@mui/material/Slider';
import describeConformance from '../../test/describeConformance';

function createTouches(touches) {
  return {
    changedTouches: touches.map(
      (touch) =>
        new Touch({
          target: document.body,
          ...touch,
        }),
    ),
  };
}

describe.skipIf(!supportsTouch())('<Slider />', () => {
  const { render } = createRenderer();

  beforeEach(() => {
    // jsdom doesn't implement Pointer Capture API
    if (!Element.prototype.setPointerCapture) {
      Element.prototype.setPointerCapture = stub();
    }
    if (!Element.prototype.releasePointerCapture) {
      Element.prototype.releasePointerCapture = stub();
    }
    if (!Element.prototype.hasPointerCapture) {
      Element.prototype.hasPointerCapture = stub().returns(false);
    }
  });

  describeConformance(
    <Slider value={0} marks={[{ value: 0, label: '0' }]} valueLabelDisplay="on" />,
    () => ({
      classes,
      inheritComponent: 'span',
      render,
      refInstanceof: window.HTMLSpanElement,
      muiName: 'MuiSlider',
      testDeepOverrides: { slotName: 'thumb', slotClassName: classes.thumb },
      testVariantProps: { color: 'primary', orientation: 'vertical', size: 'small' },
      testStateOverrides: { prop: 'color', value: 'secondary', styleKey: 'colorSecondary' },
      slots: {
        root: {
          expectedClassName: classes.root,
        },
        thumb: {
          expectedClassName: classes.thumb,
        },
        track: {
          expectedClassName: classes.track,
        },
        rail: {
          expectedClassName: classes.rail,
        },
        input: {
          expectedClassName: classes.input,
        },
        mark: {
          expectedClassName: classes.mark,
        },
        markLabel: {
          expectedClassName: classes.markLabel,
        },
      },
      skip: [
        'slotPropsCallback', // not supported yet
        'slotPropsCallbackWithPropsAsOwnerState', // not supported yet
      ],
    }),
  );

  it.skipIf(isJsdom())('disables CSS transitions when reduced motion is always', () => {
    const theme = createTheme({
      motion: {
        reducedMotion: 'always',
      },
    });

    const { container } = render(
      <ThemeProvider theme={theme}>
        <Slider defaultValue={50} valueLabelDisplay="on" />
      </ThemeProvider>,
    );

    expect(container.querySelector(`.${classes.track}`)).toHaveComputedStyle({
      transitionDuration: '0s',
    });
    expect(container.querySelector(`.${classes.thumb}`)).toHaveComputedStyle({
      transitionDuration: '0s',
    });
    expect(container.querySelector(`.${classes.valueLabel}`)).toHaveComputedStyle({
      transitionDuration: '0s',
    });
  });

  it.skipIf(isJsdom())('should call handlers', () => {
    const handleChange = spy();
    const handleChangeCommitted = spy();

    const { container } = render(
      <Slider onChange={handleChange} onChangeCommitted={handleChangeCommitted} value={0} />,
    );
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      left: 0,
    }));
    const slider = screen.getByRole('slider');

    fireEvent.pointerDown(container.firstChild, {
      buttons: 1,
      clientX: 10,
      pointerId: 1,
    });
    fireEvent.pointerUp(container.firstChild, {
      buttons: 1,
      clientX: 10,
      pointerId: 1,
    });

    expect(handleChange.callCount).to.equal(1);
    expect(handleChange.args[0][1]).to.equal(10);
    expect(handleChangeCommitted.callCount).to.equal(1);
    expect(handleChangeCommitted.args[0][1]).to.equal(10);

    act(() => {
      slider.focus();
    });
    fireEvent.change(slider, { target: { value: 23 } });
    expect(handleChange.callCount).to.equal(2);
    expect(handleChangeCommitted.callCount).to.equal(2);
  });

  it('should only listen to changes from the same touchpoint', () => {
    const handleChange = spy();
    const handleChangeCommitted = spy();
    const { container } = render(
      <Slider onChange={handleChange} onChangeCommitted={handleChangeCommitted} value={0} />,
    );
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 1, clientX: 0 }]));
    expect(handleChange.callCount).to.equal(0);
    expect(handleChangeCommitted.callCount).to.equal(0);

    fireEvent.touchStart(document.body, createTouches([{ identifier: 2, clientX: 40 }]));
    expect(handleChange.callCount).to.equal(0);
    expect(handleChangeCommitted.callCount).to.equal(0);

    fireEvent.touchMove(document.body, createTouches([{ identifier: 1, clientX: 1 }]));
    expect(handleChange.callCount).to.equal(1);
    expect(handleChangeCommitted.callCount).to.equal(0);

    fireEvent.touchMove(document.body, createTouches([{ identifier: 2, clientX: 41 }]));
    expect(handleChange.callCount).to.equal(1);
    expect(handleChangeCommitted.callCount).to.equal(0);

    fireEvent.touchEnd(document.body, createTouches([{ identifier: 1, clientX: 2 }]));
    expect(handleChange.callCount).to.equal(1);
    expect(handleChangeCommitted.callCount).to.equal(1);
  });

  it.skipIf(isJsdom())('should hedge against a dropped pointerup event', () => {
    const handleChange = spy();
    const { container } = render(<Slider onChange={handleChange} value={0} />);
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      left: 0,
    }));

    fireEvent.pointerDown(container.firstChild, {
      buttons: 1,
      clientX: 1,
      pointerId: 1,
    });
    expect(handleChange.callCount).to.equal(1);
    expect(handleChange.args[0][1]).to.equal(1);

    fireEvent.pointerMove(document.body, {
      buttons: 1,
      clientX: 10,
      pointerId: 1,
    });
    expect(handleChange.callCount).to.equal(2);
    expect(handleChange.args[1][1]).to.equal(10);

    fireEvent.pointerMove(document.body, {
      buttons: 0,
      clientX: 11,
      pointerId: 1,
    });
    // The pointer's button was released, stop the dragging session.
    expect(handleChange.callCount).to.equal(2);
  });

  it.skipIf(isJsdom())('should only fire onChange when the value changes', () => {
    const handleChange = spy();
    const { container } = render(<Slider defaultValue={20} onChange={handleChange} />);
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      left: 0,
    }));

    fireEvent.pointerDown(container.firstChild, {
      buttons: 1,
      clientX: 21,
      pointerId: 1,
    });

    fireEvent.pointerMove(document.body, {
      buttons: 1,
      clientX: 22,
      pointerId: 1,
    });
    // Sometimes another event with the same position is fired by the browser.
    fireEvent.pointerMove(document.body, {
      buttons: 1,
      clientX: 22,
      pointerId: 1,
    });

    expect(handleChange.callCount).to.equal(2);
    expect(handleChange.args[0][1]).to.deep.equal(21);
    expect(handleChange.args[1][1]).to.deep.equal(22);
  });

  describe('prop: classes', () => {
    it('adds custom classes to the component', () => {
      const selectedClasses = ['root', 'rail', 'track', 'mark'];
      const customClasses = selectedClasses.reduce((acc, curr) => {
        acc[curr] = `custom-${curr}`;
        return acc;
      }, {});

      const { container } = render(
        <Slider
          marks={[{ value: 0 }, { value: 20 }, { value: 30 }]}
          defaultValue={0}
          classes={customClasses}
        />,
      );

      expect(container.firstChild).to.have.class(classes.root);
      expect(container.firstChild).to.have.class('custom-root');
      selectedClasses.slice(1).forEach((className, index) => {
        expect(container.firstChild.children[index]).to.have.class(`custom-${className}`);
      });
    });
  });

  describe('prop: orientation', () => {
    it('should render with the vertical classes', () => {
      const { container } = render(<Slider orientation="vertical" value={0} />);
      expect(container.firstChild).to.have.class(classes.vertical);
      expect(screen.getByRole('slider')).to.have.attribute('aria-orientation', 'vertical');
    });

    it('should report the right position', () => {
      const handleChange = spy();
      const { container } = render(
        <Slider orientation="vertical" defaultValue={20} onChange={handleChange} />,
      );
      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 10,
        height: 100,
        bottom: 100,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 0, clientY: 20 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 0, clientY: 22 }]),
      );

      expect(handleChange.callCount).to.equal(2);
      expect(handleChange.args[0][1]).to.equal(80);
      expect(handleChange.args[1][1]).to.equal(78);
    });
  });

  describe('prop: draggableTrack', () => {
    // Renders a draggable range whose root measures 100px along its axis,
    // so a pointer coordinate equals the slider value.
    function renderDraggable(props = {}) {
      const view = render(
        <Slider
          draggableTrack
          {...('value' in props ? {} : { defaultValue: [20, 60] })}
          {...props}
        />,
      );
      const root = view.container.firstChild;
      stub(root, 'getBoundingClientRect').returns(
        props.orientation === 'vertical' ? new DOMRect(0, 0, 10, 100) : new DOMRect(0, 0, 100, 10),
      );
      return { ...view, root, track: root.querySelector(`.${classes.track}`) };
    }

    describe('hit area', () => {
      it.skipIf(isJsdom()).each(['horizontal', 'vertical'])(
        'drags from the %s slider padding only between the thumbs',
        async (orientation) => {
          const onChange = spy();
          const { container, user } = render(
            <Slider
              draggableTrack
              orientation={orientation}
              style={orientation === 'horizontal' ? { width: 200 } : { height: 200 }}
              defaultValue={[20, 60]}
              onChange={onChange}
            />,
          );
          const root = container.firstChild;
          const { left, top, bottom, width, height } = root.getBoundingClientRect();
          const inPaddingAt = (value) =>
            orientation === 'horizontal'
              ? { clientX: left + (width * value) / 100, clientY: top + 2 }
              : { clientX: left + 2, clientY: bottom - (height * value) / 100 };

          const inside = inPaddingAt(40);
          expect(document.elementFromPoint(inside.clientX, inside.clientY)).to.equal(root);
          await user.pointer({ keys: '[MouseLeft>]', target: root, coords: inside });
          expect(onChange.callCount).to.equal(0);
          await user.pointer({ target: root, coords: inPaddingAt(50) });
          expect(onChange.firstCall.args.slice(1)).to.deep.equal([[30, 70], -1]);
          await user.pointer({ keys: '[/MouseLeft]', target: root });

          const outside = inPaddingAt(90);
          expect(document.elementFromPoint(outside.clientX, outside.clientY)).to.equal(root);
          await user.pointer({ keys: '[MouseLeft>]', target: root, coords: outside });
          expect(onChange.lastCall.args.slice(1)).to.deep.equal([[30, 90], 1]);
          await user.pointer({ keys: '[/MouseLeft]', target: root });
        },
      );

      it('drags the range from a press between the thumbs', async () => {
        const onChange = spy();
        const { track, user } = renderDraggable({ onChange });
        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        expect(onChange.callCount).to.equal(0);
        await user.pointer({ target: track, coords: { clientX: 45 } });
        expect(onChange.lastCall.args.slice(1)).to.deep.equal([[30, 70], -1]);
        await user.pointer({ keys: '[/MouseLeft]', target: track });
      });

      it.each([
        // Thumbs smaller than 24px get a 24px hit box: it spans 8–32 around the lower thumb.
        [12, 32],
        [20, 32],
        // Larger thumbs use their own box, 5–35.
        [30, 35],
      ])(
        'drags the range from the inner touch area of a %ipx thumb, past its hit box edge at %i',
        async (size, edge) => {
          const onChange = spy();
          const { container, user } = renderDraggable({ onChange });
          const thumb = container.querySelector(`.${classes.thumb}`);
          // Centered on the lower value, 20.
          stub(thumb, 'getBoundingClientRect').returns(
            new DOMRect(20 - size / 2, 5 - size / 2, size, size),
          );

          await user.pointer({
            keys: '[MouseLeft>]',
            target: thumb,
            coords: { clientX: edge, clientY: 5 },
          });
          expect(onChange.lastCall.args.slice(1)).to.deep.equal([[edge, 60], 0]);
          await user.pointer({ keys: '[/MouseLeft]', target: thumb });

          // The stubbed box stays at 20, so this press is just past its edge.
          await user.pointer({
            keys: '[MouseLeft>]',
            target: thumb,
            coords: { clientX: edge + 1, clientY: 5 },
          });
          await user.pointer({ target: thumb, coords: { clientX: edge + 11, clientY: 5 } });
          expect(onChange.lastCall.args.slice(1)).to.deep.equal([[edge + 10, 70], -1]);
          await user.pointer({ keys: '[/MouseLeft]', target: thumb });
        },
      );

      // Only a normal track with two values can be dragged and shows the grab cursor.
      it.each([
        ['root', [20, 60], false, [25, 60], false],
        ['track', [30, 30], 'normal', [25, 30], true],
        ['track', [20, 60], 'inverted', [25, 60], false],
        ['track', [20, 60, 80], 'normal', [25, 60, 80], false],
        ['track', 20, 'normal', 25, false],
      ])(
        'keeps individual thumb handling for a %s press with value %j and track %s',
        async (slot, defaultValue, track, expected, grabCursor) => {
          const onChange = spy();
          const {
            container,
            user,
            track: trackElement,
          } = renderDraggable({
            defaultValue,
            track,
            onChange,
          });
          expect(getComputedStyle(trackElement).cursor === 'grab').to.equal(grabCursor);
          const target = container.querySelector(`.${classes[slot]}`);
          await user.pointer({ keys: '[MouseLeft>]', target, coords: { clientX: 25 } });
          expect(onChange.firstCall.args.slice(1)).to.deep.equal([expected, 0]);
          await user.pointer({ keys: '[/MouseLeft]', target });
        },
      );
    });

    describe('tap', () => {
      it('applies a tap at the original press position on release', async () => {
        const onChange = spy();
        const onChangeCommitted = spy();
        const { track, user } = renderDraggable({ onChange, onChangeCommitted });
        const [lower, upper] = screen.getAllByRole('slider');
        await user.tab();
        await user.tab();
        await user.pointer({
          keys: '[MouseLeft>]',
          target: track,
          coords: { clientX: 35, clientY: 5 },
        });
        // Movement within the threshold along the axis, or any movement across it, keeps the tap.
        await user.pointer({ target: track, coords: { clientX: 39, clientY: 25 } });
        expect(document.activeElement).to.equal(upper);
        expect([lower.valueAsNumber, upper.valueAsNumber]).to.deep.equal([20, 60]);
        expect(onChange.callCount).to.equal(0);
        expect(onChangeCommitted.callCount).to.equal(0);

        await user.pointer({ keys: '[/MouseLeft]', target: track });
        expect([lower.valueAsNumber, upper.valueAsNumber]).to.deep.equal([35, 60]);
        expect(document.activeElement).to.equal(lower);
        expect(onChange.callCount).to.equal(1);
        expect(onChange.firstCall.args.slice(1)).to.deep.equal([[35, 60], 0]);
        expect(onChange.calledBefore(onChangeCommitted)).to.equal(true);
        expect(onChangeCommitted.callCount).to.equal(1);
        expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([35, 60]);
      });

      it('computes a tap against the value current on release', () => {
        const onChange = spy();
        const onChangeCommitted = spy();
        const { track, setProps } = renderDraggable({
          value: [20, 60],
          onChange,
          onChangeCommitted,
        });
        fireEvent.pointerDown(track, { pointerId: 1, button: 0, clientX: 35 });
        // The parent changes the value during the press, so the upper thumb is now nearest.
        setProps({ value: [10, 50] });
        fireEvent.pointerUp(document, { pointerId: 1, clientX: 35 });
        expect(onChange.callCount).to.equal(1);
        expect(onChange.firstCall.args.slice(1)).to.deep.equal([[10, 35], 1]);
        expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([10, 35]);
      });

      it('uses the full displacement when the release is the first event beyond the threshold', () => {
        const onChange = spy();
        const onChangeCommitted = spy();
        const { track } = renderDraggable({ onChange, onChangeCommitted });
        fireEvent.pointerDown(track, { pointerId: 1, clientX: 35, button: 0 });
        fireEvent.pointerUp(document, { pointerId: 1, clientX: 40 });
        expect(onChange.callCount).to.equal(1);
        expect(onChange.firstCall.args.slice(1)).to.deep.equal([[25, 65], -1]);
        expect(onChangeCommitted.callCount).to.equal(1);
        expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([25, 65]);
      });

      it('distinguishes a blocked marks-only drag from a tap at the same mark', () => {
        const onChange = spy();
        const onChangeCommitted = spy();
        const { track } = renderDraggable({
          orientation: 'vertical',
          step: null,
          marks: [20, 35, 60].map((value) => ({ value })),
          onChange,
          onChangeCommitted,
        });
        const press = createTouches([{ identifier: 1, clientY: 65 }]);
        fireEvent.touchStart(track, press);
        fireEvent.touchMove(document, createTouches([{ identifier: 1, clientY: 60 }]));
        fireEvent.touchEnd(document, press);
        expect(onChange.callCount).to.equal(0);
        expect(onChangeCommitted.callCount).to.equal(1);
        expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([20, 60]);

        fireEvent.touchStart(track, press);
        fireEvent.touchEnd(document, press);
        expect(onChange.callCount).to.equal(1);
        expect(onChange.firstCall.args.slice(1)).to.deep.equal([[35, 60], 0]);
        expect(onChangeCommitted.callCount).to.equal(2);
        expect(onChangeCommitted.secondCall.args[1]).to.deep.equal([35, 60]);
      });
    });

    describe('dragging', () => {
      it('moves both thumbs together, even with disableSwap', async () => {
        const onChange = spy();
        const { track, user } = renderDraggable({ disableSwap: true, name: 'interval', onChange });
        const [lower, upper] = screen.getAllByRole('slider');
        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        await user.pointer({ target: track, coords: { clientX: 45 } });
        expect([lower.valueAsNumber, upper.valueAsNumber]).to.deep.equal([30, 70]);
        expect(onChange.callCount).to.equal(1);
        expect(onChange.firstCall.args.slice(1)).to.deep.equal([[30, 70], -1]);
        expect(onChange.firstCall.args[0].target).to.deep.equal({
          name: 'interval',
          value: [30, 70],
        });
        await user.pointer({ keys: '[/MouseLeft]', target: track });
      });

      it('snaps the range to step and stops it at min and max', async () => {
        const onChange = spy();
        // The 100px slider maps 0–100px to 10–90, so each pixel is 0.8.
        const { track, user } = renderDraggable({ step: 5, min: 10, max: 90, onChange });
        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 25 } });
        // 14px is 11.2, which rounds to two steps.
        await user.pointer({ target: track, coords: { clientX: 39 } });
        expect(onChange.lastCall.args[1]).to.deep.equal([30, 70]);
        await user.pointer({ target: document.body, coords: { clientX: 200 } });
        expect(onChange.lastCall.args[1]).to.deep.equal([50, 90]);
        await user.pointer({ target: document.body, coords: { clientX: -100 } });
        expect(onChange.lastCall.args[1]).to.deep.equal([10, 50]);
        await user.pointer({ keys: '[/MouseLeft]', target: document.body });
      });

      it('commits the last range once on release', async () => {
        const onChange = spy();
        const onChangeCommitted = spy();
        const { track, user } = renderDraggable({ onChange, onChangeCommitted });
        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        await user.pointer({ target: track, coords: { clientX: 45 } });
        await user.pointer({ target: track, coords: { clientX: 55 } });
        expect(onChange.callCount).to.equal(2);
        expect(onChangeCommitted.callCount).to.equal(0);

        await user.pointer({ keys: '[/MouseLeft]', target: track });
        expect(onChange.callCount).to.equal(2);
        expect(onChangeCommitted.callCount).to.equal(1);
        expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([40, 80]);
      });

      it('keeps keyboard focus where it was during a track drag', async () => {
        const { track, user } = renderDraggable();
        const [lower] = screen.getAllByRole('slider');
        await user.tab();
        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        await user.pointer({ target: track, coords: { clientX: 45 } });
        expect(document.activeElement).to.equal(lower);
        await user.pointer({ keys: '[/MouseLeft]', target: track });
        expect(document.activeElement).to.equal(lower);
      });

      it.each([null, 0])(
        'moves a marks-only range on touch and commits it with step %s',
        (step) => {
          const onChangeCommitted = spy();
          const { track } = renderDraggable({
            orientation: 'vertical',
            step,
            marks: [20, 30, 60, 70].map((value) => ({ value })),
            onChangeCommitted,
          });
          fireEvent.touchStart(track, createTouches([{ identifier: 1, clientY: 65 }]));
          fireEvent.touchMove(document, createTouches([{ identifier: 1, clientY: 57 }]));
          fireEvent.touchEnd(document, createTouches([{ identifier: 1, clientY: 65 }]));
          expect(onChangeCommitted.callCount).to.equal(1);
          expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([30, 70]);
        },
      );

      it.skipIf(isJsdom())('drags a controlled range in RTL', async () => {
        const onChange = spy();
        const onChangeCommitted = spy();
        const { container, user } = render(
          <ThemeProvider theme={createTheme({ direction: 'rtl' })}>
            <Slider
              draggableTrack
              style={{ width: 500 }}
              value={[20, 60]}
              onChange={onChange}
              onChangeCommitted={onChangeCommitted}
            />
          </ThemeProvider>,
        );
        const { width } = container.firstChild.getBoundingClientRect();
        const track = container.querySelector(`.${classes.track}`);
        const bounds = track.getBoundingClientRect();
        const coords = {
          clientX: bounds.left + bounds.width / 2,
          clientY: bounds.top + bounds.height / 2,
        };
        expect(document.elementFromPoint(coords.clientX, coords.clientY)).to.equal(track);
        await user.pointer({ keys: '[MouseLeft>]', target: track, coords });
        // In RTL, moving left increases the value.
        await user.pointer({
          target: track,
          coords: { ...coords, clientX: coords.clientX - width / 10 },
        });
        await user.pointer({ target: track, coords });
        await user.pointer({ keys: '[/MouseLeft]', target: track });
        expect(onChange.args.map((args) => args[1])).to.deep.equal([
          [30, 70],
          [20, 60],
        ]);
        expect(onChangeCommitted.firstCall.args[1]).to.deep.equal([20, 60]);
      });
    });

    describe('state and styling', () => {
      it('activates both thumbs and their value labels during a track drag', async () => {
        const { root, track, user } = renderDraggable({ valueLabelDisplay: 'auto' });
        const activeThumbs = () => root.querySelectorAll(`.${classes.thumb}.${classes.active}`);
        const openLabels = () => root.querySelectorAll(`.${classes.valueLabelOpen}`);

        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        // A press that may still be a tap doesn't activate the thumbs.
        expect(activeThumbs()).to.have.length(0);
        expect(openLabels()).to.have.length(0);

        await user.pointer({ target: track, coords: { clientX: 45 } });
        expect(activeThumbs()).to.have.length(2);
        expect(openLabels()).to.have.length(2);

        await user.pointer({ keys: '[/MouseLeft]', target: track });
        expect(activeThumbs()).to.have.length(0);
        expect(openLabels()).to.have.length(0);
      });

      it('activates both thumbs once past the tap threshold, before snapping moves the range', async () => {
        const onChange = spy();
        const { root, track, user } = renderDraggable({
          step: null,
          // No other pair of marks is 40 apart, so the range can't move.
          marks: [20, 35, 60].map((value) => ({ value })),
          onChange,
        });
        const activeThumbs = () => root.querySelectorAll(`.${classes.thumb}.${classes.active}`);

        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        await user.pointer({ target: track, coords: { clientX: 45 } });
        expect(onChange.callCount).to.equal(0);
        expect(activeThumbs()).to.have.length(2);
        expect(root).toHaveComputedStyle({ cursor: 'grabbing' });
        await user.pointer({ keys: '[/MouseLeft]', target: track });
      });

      it('shows a grab cursor on a draggable track and grabbing during a track drag', async () => {
        const { root, track, user } = renderDraggable();
        expect(track).toHaveComputedStyle({ cursor: 'grab' });

        await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
        await user.pointer({ target: track, coords: { clientX: 45 } });
        expect(root).toHaveComputedStyle({ cursor: 'grabbing' });
        expect(track).toHaveComputedStyle({ cursor: 'grabbing' });

        await user.pointer({ keys: '[/MouseLeft]', target: track });
        expect(root).toHaveComputedStyle({ cursor: 'pointer' });
        expect(track).toHaveComputedStyle({ cursor: 'grab' });
      });
    });

    describe('interrupted gestures', () => {
      it('starts a normal press after a track drag that never received its release', () => {
        const onChange = spy();
        const { root, track } = renderDraggable({ onChange });
        const rail = root.querySelector(`.${classes.rail}`);
        fireEvent.pointerDown(track, { pointerId: 1, button: 0, clientX: 35 });
        fireEvent.pointerMove(document, { pointerId: 1, buttons: 1, clientX: 45 });
        expect(onChange.lastCall.args.slice(1)).to.deep.equal([[30, 70], -1]);

        // No pointerup arrives for the first pointer, e.g. because the browser canceled it.
        fireEvent.pointerDown(rail, { pointerId: 2, button: 0, clientX: 90 });
        expect(onChange.lastCall.args.slice(1)).to.deep.equal([[30, 90], 1]);
        fireEvent.pointerMove(document, { pointerId: 2, buttons: 1, clientX: 95 });
        expect(onChange.lastCall.args.slice(1)).to.deep.equal([[30, 95], 1]);
        fireEvent.pointerUp(document, { pointerId: 2, clientX: 95 });
      });
    });
  });

  describe('range', () => {
    it('moves the nearest thumb on track press and commits on release', async () => {
      const handleChange = spy();
      const handleChangeCommitted = spy();
      const { container, user } = render(
        <Slider
          defaultValue={[20, 60]}
          onChange={handleChange}
          onChangeCommitted={handleChangeCommitted}
        />,
      );
      const root = container.firstChild;
      stub(root, 'getBoundingClientRect').returns(new DOMRect(0, 0, 100, 10));
      const track = root.querySelector(`.${classes.track}`);

      await user.pointer({ keys: '[MouseLeft>]', target: track, coords: { clientX: 35 } });
      expect(handleChange.callCount).to.equal(1);
      expect(handleChange.firstCall.args.slice(1)).to.deep.equal([[35, 60], 0]);
      expect(screen.getAllByRole('slider').map((thumb) => thumb.valueAsNumber)).to.deep.equal([
        35, 60,
      ]);
      expect(handleChangeCommitted.callCount).to.equal(0);

      await user.pointer({ keys: '[/MouseLeft]', target: track });
      expect(handleChange.callCount).to.equal(1);
      expect(handleChangeCommitted.callCount).to.equal(1);
      expect(handleChangeCommitted.firstCall.args[1]).to.deep.equal([35, 60]);
    });

    it('should support keyboard', () => {
      render(<Slider defaultValue={[20, 30]} />);
      const [slider1, slider2] = screen.getAllByRole('slider');

      act(() => {
        slider1.focus();
      });
      fireEvent.change(slider1, { target: { value: '21' } });

      expect(slider1.getAttribute('aria-valuenow')).to.equal('21');
      expect(slider2.getAttribute('aria-valuenow')).to.equal('30');

      act(() => {
        slider2.focus();
      });
      fireEvent.change(slider2, { target: { value: '31' } });

      expect(slider1.getAttribute('aria-valuenow')).to.equal('21');
      expect(slider2.getAttribute('aria-valuenow')).to.equal('31');

      act(() => {
        slider1.focus();
      });
      fireEvent.change(slider1, { target: { value: '31' } });

      expect(slider1.getAttribute('aria-valuenow')).to.equal('31');
      expect(slider2.getAttribute('aria-valuenow')).to.equal('31');
      expect(document.activeElement).to.have.attribute('data-index', '0');

      act(() => {
        slider1.focus();
      });
      fireEvent.change(slider1, { target: { value: '32' } });

      expect(slider1.getAttribute('aria-valuenow')).to.equal('31');
      expect(slider2.getAttribute('aria-valuenow')).to.equal('32');
      expect(document.activeElement).to.have.attribute('data-index', '1');
    });

    it('custom marks with restricted float values should support keyboard', () => {
      const getMarks = (value) => value.map((val) => ({ value: val, label: val }));

      render(<Slider step={null} marks={getMarks([0.5, 30.45, 90.53])} />);
      const slider = screen.getByRole('slider');

      act(() => {
        slider.focus();
      });

      fireEvent.change(slider, { target: { value: '0.4' } });
      expect(slider.getAttribute('aria-valuenow')).to.equal('0.5');

      fireEvent.change(slider, { target: { value: '30' } });
      expect(slider.getAttribute('aria-valuenow')).to.equal('30.45');

      fireEvent.change(slider, { target: { value: '90' } });
      expect(slider.getAttribute('aria-valuenow')).to.equal('90.53');

      fireEvent.change(slider, { target: { value: '100' } });
      expect(slider.getAttribute('aria-valuenow')).to.equal('90.53');

      fireEvent.change(slider, { target: { value: '30' } });
      expect(slider.getAttribute('aria-valuenow')).to.equal('30.45');

      expect(document.activeElement).to.have.attribute('data-index', '0');
    });

    it.skipIf(isJsdom())('should focus the slider when dragging', async () => {
      const { container } = render(
        <Slider
          slotProps={{ thumb: { 'data-testid': 'thumb' } }}
          defaultValue={30}
          step={10}
          marks
        />,
      );
      const slider = screen.getByRole('slider');
      const thumb = screen.getByTestId('thumb');

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        left: 0,
      }));

      fireEvent.pointerDown(thumb, {
        buttons: 1,
        clientX: 1,
        pointerId: 1,
      });

      await waitFor(() => {
        expect(slider).toHaveFocus();
      });
    });

    it('should support touch events', () => {
      const handleChange = spy();
      const { container } = render(<Slider defaultValue={[20, 30]} onChange={handleChange} />);
      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 1, clientX: 20 }]));

      fireEvent.touchMove(document.body, createTouches([{ identifier: 1, clientX: 21 }]));

      fireEvent.touchEnd(document.body, createTouches([{ identifier: 1, clientX: 21 }]));

      fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 1, clientX: 21 }]));

      fireEvent.touchMove(document.body, createTouches([{ identifier: 1, clientX: 22 }]));

      fireEvent.touchEnd(document.body, createTouches([{ identifier: 1, clientX: 22 }]));

      fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 1, clientX: 22 }]));

      fireEvent.touchMove(document.body, createTouches([{ identifier: 1, clientX: 22.1 }]));

      fireEvent.touchEnd(document.body, createTouches([{ identifier: 1, clientX: 22.1 }]));

      expect(handleChange.callCount).to.equal(2);
      expect(handleChange.args[0][1]).to.deep.equal([21, 30]);
      expect(handleChange.args[1][1]).to.deep.equal([22, 30]);
    });

    it.skipIf(isJsdom())('should not react to right clicks', () => {
      const handleChange = spy();

      render(<Slider onChange={handleChange} defaultValue={30} step={10} marks />);

      const thumb = screen.getByRole('slider');
      fireEvent.pointerDown(thumb, { button: 2, pointerId: 1 });
      expect(handleChange.callCount).to.equal(0);
    });
  });

  it('should not break when initial value is out of range', () => {
    const { container } = render(<Slider value={[19, 41]} min={20} max={40} />);

    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.touchStart(
      container.firstChild,
      createTouches([{ identifier: 1, clientX: 100, clientY: 0 }]),
    );

    fireEvent.touchMove(document.body, createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]));
  });

  it('focuses the thumb on when touching', () => {
    render(<Slider value={0} min={20} max={40} />);
    const thumb = screen.getByRole('slider');

    fireEvent.touchStart(thumb, createTouches([{ identifier: 1, clientX: 0, clientY: 0 }]));

    expect(thumb).toHaveFocus();
  });

  describe('prop: step', () => {
    describe('when step is `null`', () => {
      it('values are defined by mark values', () => {
        const { container } = render(
          <Slider
            step={null}
            marks={[{ value: 0 }, { value: 20 }, { value: 30 }]}
            defaultValue={0}
          />,
        );
        stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
          width: 100,
          height: 10,
          bottom: 10,
          left: 0,
        }));
        const slider = screen.getByRole('slider');

        fireEvent.touchStart(
          container.firstChild,
          createTouches([{ identifier: 1, clientX: 21, clientY: 0 }]),
        );
        expect(slider).to.have.attribute('aria-valuenow', '20');

        fireEvent.change(slider, {
          target: {
            value: 21,
          },
        });
        expect(slider).to.have.attribute('aria-valuenow', '30');

        fireEvent.change(slider, {
          target: {
            value: 29,
          },
        });
        expect(slider).to.have.attribute('aria-valuenow', '20');
      });
    });

    it('change events with non integer numbers should work', () => {
      render(<Slider defaultValue={0.2} min={-100} max={100} step={0.00000001} />);

      const slider = screen.getByRole('slider');
      act(() => {
        slider.focus();
      });

      fireEvent.change(slider, { target: { value: '51.1' } });
      expect(slider).to.have.attribute('aria-valuenow', '51.1');

      fireEvent.change(slider, { target: { value: '0.00000005' } });
      expect(slider).to.have.attribute('aria-valuenow', '5e-8');

      fireEvent.change(slider, { target: { value: '1e-7' } });
      expect(slider).to.have.attribute('aria-valuenow', '1e-7');
    });

    it('should round value to step precision', () => {
      const { container } = render(<Slider defaultValue={0.2} min={0} max={1} step={0.1} />);
      const slider = screen.getByRole('slider');

      act(() => {
        slider.focus();
      });

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      act(() => {
        slider.focus();
      });

      expect(slider).to.have.attribute('aria-valuenow', '0.2');

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 80, clientY: 0 }]),
      );
      expect(slider).to.have.attribute('aria-valuenow', '0.8');

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 40, clientY: 0 }]),
      );
      expect(slider).to.have.attribute('aria-valuenow', '0.4');
    });

    it('should keep the precision of a decimal min when the step is an integer', () => {
      const { container } = render(<Slider defaultValue={0.5} min={0.5} max={10.5} step={1} />);
      const slider = screen.getByRole('slider');

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 30, clientY: 0 }]),
      );
      expect(slider).to.have.attribute('aria-valuenow', '3.5');

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 72, clientY: 0 }]),
      );
      expect(slider).to.have.attribute('aria-valuenow', '7.5');
    });

    it('should round value to step precision when using the keyboard', () => {
      render(<Slider defaultValue={0.2} min={0} max={1} step={0.1} shiftStep={0.2} />);
      const slider = screen.getByRole('slider');

      act(() => {
        slider.focus();
      });

      fireEvent.keyDown(slider, { key: 'ArrowRight' });
      expect(slider).to.have.attribute('aria-valuenow', '0.3');

      fireEvent.keyDown(slider, { key: 'ArrowLeft' });
      expect(slider).to.have.attribute('aria-valuenow', '0.2');

      fireEvent.keyDown(slider, { key: 'ArrowLeft' });
      expect(slider).to.have.attribute('aria-valuenow', '0.1');

      fireEvent.keyDown(slider, { key: 'PageUp' });
      expect(slider).to.have.attribute('aria-valuenow', '0.3');
    });

    it('should step from 0 with a decimal step when using the keyboard', () => {
      render(<Slider defaultValue={0} min={0} max={1} step={0.1} />);
      const slider = screen.getByRole('slider');

      act(() => {
        slider.focus();
      });

      fireEvent.keyDown(slider, { key: 'ArrowRight' });
      expect(slider).to.have.attribute('aria-valuenow', '0.1');
    });

    it('should not fail to round value to step precision when step is very small', () => {
      const { container } = render(
        <Slider defaultValue={0.00000002} min={0} max={0.0000001} step={0.00000001} />,
      );
      const slider = screen.getByRole('slider');

      act(() => {
        slider.focus();
      });

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      act(() => {
        slider.focus();
      });

      expect(slider).to.have.attribute('aria-valuenow', '2e-8');

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 80, clientY: 0 }]),
      );
      expect(slider).to.have.attribute('aria-valuenow', '8e-8');
    });

    it('should not fail to round value to step precision when step is very small and negative', () => {
      const { container } = render(
        <Slider defaultValue={-0.00000002} min={-0.0000001} max={0} step={0.00000001} />,
      );
      const slider = screen.getByRole('slider');

      act(() => {
        slider.focus();
      });

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      act(() => {
        slider.focus();
      });

      expect(slider).to.have.attribute('aria-valuenow', '-2e-8');

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 80, clientY: 0 }]),
      );

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );
      expect(slider).to.have.attribute('aria-valuenow', '-8e-8');
    });
  });

  describe('prop: disabled', () => {
    it('should render the disabled classes', () => {
      const { container } = render(<Slider disabled value={0} />);
      expect(container.firstChild).to.have.class(classes.disabled);
      expect(screen.getByRole('slider')).not.to.have.attribute('tabIndex');
    });

    // TODO: Don't skip once a fix for https://github.com/jsdom/jsdom/issues/3029 is released.
    it.skipIf(isJsdom())(
      'should not respond to drag events after becoming disabled',
      function test() {
        const { setProps, container } = render(<Slider defaultValue={0} />);

        stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
          width: 100,
          height: 10,
          bottom: 10,
          left: 0,
        }));

        fireEvent.touchStart(
          container.firstChild,
          createTouches([{ identifier: 1, clientX: 21, clientY: 0 }]),
        );

        const thumb = screen.getByRole('slider');

        expect(thumb).to.have.attribute('aria-valuenow', '21');
        expect(thumb).toHaveFocus();

        setProps({ disabled: true });
        expect(thumb).not.toHaveFocus();
        expect(thumb).not.to.have.class(classes.active);

        fireEvent.touchMove(
          container.firstChild,
          createTouches([{ identifier: 1, clientX: 30, clientY: 0 }]),
        );

        expect(thumb).to.have.attribute('aria-valuenow', '21');
      },
    );

    // TODO: Don't skip once a fix for https://github.com/jsdom/jsdom/issues/3029 is released.
    it.skipIf(isJsdom())('is not focused (visibly) after becoming disabled', function test() {
      const { setProps } = render(<Slider defaultValue={0} />);

      const thumb = screen.getByRole('slider');
      act(() => {
        thumb.focus();
      });
      setProps({ disabled: true });
      expect(thumb).not.toHaveFocus();
      expect(thumb).not.to.have.class(classes.focusVisible);
    });

    it('should be customizable in the theme', () => {
      const theme = createTheme({
        components: {
          MuiSlider: {
            styleOverrides: {
              root: {
                [`&.${classes.disabled}`]: {
                  mixBlendMode: 'darken',
                },
              },
            },
          },
        },
      });

      const { container } = render(
        <ThemeProvider theme={theme}>
          <Slider disabled value={0} />
        </ThemeProvider>,
      );
      expect(container.firstChild).to.toHaveComputedStyle({
        mixBlendMode: 'darken',
      });
    });
  });

  describe('prop: track', () => {
    it('should render the track classes for false', () => {
      const { container } = render(<Slider track={false} value={50} />);
      expect(container.firstChild).to.have.class(classes.trackFalse);
    });

    it('should render the track classes for inverted', () => {
      const { container } = render(<Slider track="inverted" value={50} />);
      expect(container.firstChild).to.have.class(classes.trackInverted);
    });
  });

  describe('aria-valuenow', () => {
    it('should update the aria-valuenow', () => {
      render(<Slider defaultValue={50} />);
      const slider = screen.getByRole('slider');
      act(() => {
        slider.focus();
      });

      fireEvent.change(slider, { target: { value: 51 } });
      expect(slider).to.have.attribute('aria-valuenow', '51');

      fireEvent.change(slider, { target: { value: 52 } });
      expect(slider).to.have.attribute('aria-valuenow', '52');
    });
  });

  describe('prop: min', () => {
    it('should set the min and aria-valuemin on the input', () => {
      const min = 150;
      render(<Slider defaultValue={150} step={100} max={750} min={min} />);
      const slider = screen.getByRole('slider');

      expect(slider).to.have.attribute('aria-valuemin', String(min));
      expect(slider).to.have.attribute('min', String(min));
    });

    it('should use min as the step origin', () => {
      const min = 150;
      render(<Slider defaultValue={150} step={100} max={750} min={min} />);
      const slider = screen.getByRole('slider');
      act(() => {
        slider.focus();
      });

      expect(slider).to.have.attribute('aria-valuenow', String(min));
    });

    it('should not go less than the min', () => {
      const min = 150;
      render(<Slider defaultValue={150} step={100} max={750} min={min} />);
      const slider = screen.getByRole('slider');
      act(() => {
        slider.focus();
      });

      fireEvent.change(slider, { target: { value: String(min - 100) } });
      expect(slider).to.have.attribute('aria-valuenow', String(min));
    });
  });

  describe('prop: max', () => {
    it('should set the max and aria-valuemax on the input', () => {
      const max = 750;
      render(<Slider defaultValue={150} step={100} max={max} min={150} />);
      const slider = screen.getByRole('slider');

      expect(slider).to.have.attribute('aria-valuemax', String(max));
      expect(slider).to.have.attribute('max', String(max));
    });

    it('should not go more than the max', () => {
      const max = 750;
      render(<Slider defaultValue={150} step={100} max={max} min={150} />);
      const slider = screen.getByRole('slider');
      act(() => {
        slider.focus();
      });

      fireEvent.change(slider, { target: { value: String(max + 100) } });
      expect(slider).to.have.attribute('aria-valuenow', String(max));
    });

    it('should reach right edge value', () => {
      const { container } = render(<Slider defaultValue={90} min={6} max={108} step={10} />);

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      const thumb = screen.getByRole('slider');
      act(() => {
        thumb.focus();
      });

      expect(thumb).to.have.attribute('aria-valuenow', '90');

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 100, clientY: 0 }]),
      );
      expect(thumb).to.have.attribute('aria-valuenow', '106');

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 200, clientY: 0 }]),
      );
      expect(thumb).to.have.attribute('aria-valuenow', '108');

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 50, clientY: 0 }]),
      );
      expect(thumb).to.have.attribute('aria-valuenow', '56');

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: -100, clientY: 0 }]),
      );
      expect(thumb).to.have.attribute('aria-valuenow', '6');
    });
  });

  describe('prop: valueLabelDisplay', () => {
    it('should always display the value label according to on and off', () => {
      const { setProps } = render(
        <Slider
          valueLabelDisplay="on"
          value={50}
          slotProps={{ thumb: { 'data-testid': 'thumb' } }}
        />,
      );
      expect(document.querySelector(`.${classes.valueLabelOpen}`)).not.to.equal(null);

      setProps({
        valueLabelDisplay: 'off',
      });

      expect(document.querySelector(`.${classes.valueLabelOpen}`)).to.equal(null);
    });

    it('should display the value label only on hover for auto', () => {
      render(
        <Slider
          valueLabelDisplay="auto"
          value={50}
          slotProps={{ thumb: { 'data-testid': 'thumb' } }}
        />,
      );

      const thumb = screen.getByTestId('thumb');
      expect(document.querySelector(`.${classes.valueLabelOpen}`)).to.equal(null);

      fireEvent.mouseOver(thumb);

      expect(document.querySelector(`.${classes.valueLabelOpen}`)).not.to.equal(null);
    });

    it('should be respected when using custom value label', () => {
      function ValueLabelComponent(props) {
        const { value, open } = props;
        return (
          <span data-testid="value-label" className={open ? 'open' : ''}>
            {value}
          </span>
        );
      }
      ValueLabelComponent.propTypes = { value: PropTypes.number };

      const { setProps } = render(
        <Slider slots={{ valueLabel: ValueLabelComponent }} valueLabelDisplay="on" value={50} />,
      );

      expect(screen.queryByTestId('value-label')).to.have.class('open');

      setProps({
        valueLabelDisplay: 'off',
      });

      expect(screen.queryByTestId('value-label')).to.equal(null);
    });
  });

  describe('markActive state', () => {
    function getActives(container) {
      return Array.from(container.querySelectorAll(`.${classes.mark}`)).map((node) =>
        node.classList.contains(classes.markActive),
      );
    }

    it('sets the marks active that are `within` the value', () => {
      const marks = [{ value: 5 }, { value: 10 }, { value: 15 }];

      const { container: container1 } = render(
        <Slider min={0} max={20} value={12} marks={marks} />,
      );
      expect(getActives(container1)).to.deep.equal([true, true, false]);

      const { container: container2 } = render(
        <Slider min={0} max={20} value={[8, 12]} marks={marks} />,
      );
      expect(getActives(container2)).to.deep.equal([false, true, false]);
    });

    it('uses closed intervals for the within check', () => {
      const { container: container1 } = render(
        <Slider value={10} min={0} max={10} marks step={5} />,
      );
      expect(getActives(container1)).to.deep.equal([true, true, true]);

      const { container: container2 } = render(
        <Slider value={9.99999} min={0} max={10} marks step={5} />,
      );
      expect(getActives(container2)).to.deep.equal([true, true, false]);
    });

    it('generates marks for a decimal step without floating-point errors', () => {
      const { container } = render(<Slider value={0.3} min={0} max={0.7} step={0.1} marks />);

      // 0.1 * 3 === 0.30000000000000004 and 0.7 / 0.1 === 6.999999999999999
      expect(getActives(container)).to.deep.equal([
        true,
        true,
        true,
        true,
        false,
        false,
        false,
        false,
      ]);
    });

    it('should support inverted track', () => {
      const marks = [{ value: 5 }, { value: 10 }, { value: 15 }];

      const { container: container1 } = render(
        <Slider min={0} max={20} value={12} marks={marks} track="inverted" />,
      );
      expect(getActives(container1)).to.deep.equal([false, false, true]);

      const { container: container2 } = render(
        <Slider min={0} max={20} value={[8, 12]} marks={marks} track="inverted" />,
      );
      expect(getActives(container2)).to.deep.equal([true, false, true]);
    });
  });

  it('should forward mouseDown', () => {
    const handleMouseDown = spy();
    const { container } = render(<Slider disabled onMouseDown={handleMouseDown} value={0} />);
    fireEvent.mouseDown(container.firstChild);
    expect(handleMouseDown.callCount).to.equal(1);
  });

  describe('rtl', () => {
    it('should add direction css', () => {
      render(
        <ThemeProvider
          theme={createTheme({
            direction: 'rtl',
          })}
        >
          <Slider defaultValue={30} />
        </ThemeProvider>,
      );

      const thumb = screen.getByRole('slider');
      act(() => {
        thumb.focus();
      });

      expect(thumb.style.direction).to.equal('rtl');
    });

    it('should handle RTL', () => {
      const handleChange = spy();
      const { container } = render(
        <ThemeProvider
          theme={createTheme({
            direction: 'rtl',
          })}
        >
          <Slider
            value={30}
            onChange={handleChange}
            slotProps={{ thumb: { 'data-testid': 'thumb' } }}
          />
        </ThemeProvider>,
      );
      const thumb = screen.getByTestId('thumb');
      expect(thumb.style.right).to.equal('30%');

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 22, clientY: 0 }]),
      );

      expect(handleChange.callCount).to.equal(2);
      expect(handleChange.args[0][1]).to.equal(80);
      expect(handleChange.args[1][1]).to.equal(78);
    });
  });

  describe('keyboard interactions', () => {
    [
      ['ltr', 'horizontal', ['ArrowLeft', 'ArrowDown'], ['ArrowRight', 'ArrowUp']],
      ['ltr', 'vertical', ['ArrowLeft', 'ArrowDown'], ['ArrowRight', 'ArrowUp']],
      ['rtl', 'horizontal', ['ArrowRight', 'ArrowDown'], ['ArrowLeft', 'ArrowUp']],
      ['rtl', 'vertical', ['ArrowRight', 'ArrowDown'], ['ArrowLeft', 'ArrowUp']],
    ].forEach((entry) => {
      const [direction, orientation, decrementKeys, incrementKeys] = entry;

      describe(`${direction}`, () => {
        describe(`orientation: ${orientation}`, () => {
          decrementKeys.forEach((key) => {
            it(`key: ${key} decrements the value`, () => {
              render(
                <ThemeProvider
                  theme={createTheme({
                    direction,
                  })}
                >
                  <Slider defaultValue={50} orientation={orientation} />
                </ThemeProvider>,
              );

              const slider = screen.getByRole('slider');
              expect(slider).to.have.attribute('aria-valuenow', '50');

              act(() => {
                slider.focus();
              });

              fireEvent.keyDown(slider, { key });
              expect(slider).to.have.attribute('aria-valuenow', '49');

              fireEvent.keyDown(slider, { key });
              expect(slider).to.have.attribute('aria-valuenow', '48');
            });
          });

          incrementKeys.forEach((key) => {
            it(`key: ${key} increments the value`, () => {
              render(
                <ThemeProvider
                  theme={createTheme({
                    direction,
                  })}
                >
                  <Slider defaultValue={50} orientation={orientation} />
                </ThemeProvider>,
              );

              const slider = screen.getByRole('slider');
              expect(slider).to.have.attribute('aria-valuenow', '50');

              act(() => {
                slider.focus();
              });

              fireEvent.keyDown(slider, { key });
              expect(slider).to.have.attribute('aria-valuenow', '51');

              fireEvent.keyDown(slider, { key });
              expect(slider).to.have.attribute('aria-valuenow', '52');
            });
          });

          it('key: PageUp and key: PageDown change the value based on `shiftStep`', () => {
            render(
              <ThemeProvider
                theme={createTheme({
                  direction,
                })}
              >
                <Slider defaultValue={50} orientation={orientation} shiftStep={5} />
              </ThemeProvider>,
            );

            const slider = screen.getByRole('slider');
            expect(slider).to.have.attribute('aria-valuenow', '50');

            act(() => {
              slider.focus();
            });

            fireEvent.keyDown(slider, { key: 'PageUp' });
            expect(slider).to.have.attribute('aria-valuenow', '55');

            fireEvent.keyDown(slider, { key: 'PageDown' });
            expect(slider).to.have.attribute('aria-valuenow', '50');

            fireEvent.keyDown(slider, { key: 'PageDown' });
            expect(slider).to.have.attribute('aria-valuenow', '45');
          });

          it('key: End sets the value to max', () => {
            render(
              <ThemeProvider
                theme={createTheme({
                  direction,
                })}
              >
                <Slider defaultValue={50} max={99} orientation={orientation} />
              </ThemeProvider>,
            );

            const slider = screen.getByRole('slider');
            expect(slider).to.have.attribute('aria-valuenow', '50');

            act(() => {
              slider.focus();
            });

            fireEvent.keyDown(slider, { key: 'End' });
            expect(slider).to.have.attribute('aria-valuenow', '99');
          });

          it('key: Home sets the value to min', () => {
            render(
              <ThemeProvider
                theme={createTheme({
                  direction,
                })}
              >
                <Slider defaultValue={50} min={1} orientation={orientation} />
              </ThemeProvider>,
            );

            const slider = screen.getByRole('slider');
            expect(slider).to.have.attribute('aria-valuenow', '50');

            act(() => {
              slider.focus();
            });

            fireEvent.keyDown(slider, { key: 'Home' });
            expect(slider).to.have.attribute('aria-valuenow', '1');
          });

          describe('when `step` is `null` and values are restricted by `marks`', () => {
            it.each([
              ['Home', 60, 20],
              ['End', 40, 80],
            ])('key: %s selects its boundary mark', async (key, defaultValue, expectedValue) => {
              const { user } = render(
                <ThemeProvider theme={createTheme({ direction })}>
                  <Slider
                    orientation={orientation}
                    min={10}
                    max={90}
                    step={null}
                    marks={[{ value: 20 }, { value: 40 }, { value: 60 }, { value: 80 }]}
                    defaultValue={defaultValue}
                  />
                </ThemeProvider>,
              );

              const slider = screen.getByRole('slider');
              await user.tab();
              await user.keyboard(`{${key}}`);
              expect(slider).to.have.attribute('aria-valuenow', String(expectedValue));
            });

            decrementKeys.forEach((key) => {
              it(`key: ${key} decrements the value`, () => {
                render(
                  <ThemeProvider
                    theme={createTheme({
                      direction,
                    })}
                  >
                    <Slider
                      step={null}
                      orientation="horizontal"
                      marks={[{ value: 9 }, { value: 19 }, { value: 29 }, { value: 79 }]}
                      defaultValue={79}
                    />
                  </ThemeProvider>,
                );

                const slider = screen.getByRole('slider');
                expect(slider).to.have.attribute('aria-valuenow', '79');

                act(() => {
                  slider.focus();
                });

                fireEvent.keyDown(slider, { key });
                expect(slider).to.have.attribute('aria-valuenow', '29');

                fireEvent.keyDown(slider, { key });
                expect(slider).to.have.attribute('aria-valuenow', '19');
              });
            });

            incrementKeys.forEach((key) => {
              it(`key: ${key} increments the value`, () => {
                render(
                  <ThemeProvider
                    theme={createTheme({
                      direction,
                    })}
                  >
                    <Slider
                      step={null}
                      orientation="horizontal"
                      marks={[{ value: 9 }, { value: 19 }, { value: 29 }, { value: 79 }]}
                      defaultValue={9}
                    />
                  </ThemeProvider>,
                );

                const slider = screen.getByRole('slider');
                expect(slider).to.have.attribute('aria-valuenow', '9');

                act(() => {
                  slider.focus();
                });

                fireEvent.keyDown(slider, { key });
                expect(slider).to.have.attribute('aria-valuenow', '19');

                fireEvent.keyDown(slider, { key });
                expect(slider).to.have.attribute('aria-valuenow', '29');
              });
            });
          });
        });
      });
    });

    it('stops at the max value with custom marks', () => {
      const handleChange = stub();
      render(
        <Slider
          marks={[{ value: 10 }, { value: 20 }, { value: 30 }]}
          step={null}
          value={30}
          onChange={handleChange}
        />,
      );

      const slider = screen.getByRole('slider');
      expect(slider).to.have.attribute('aria-valuenow', '30');

      act(() => {
        slider.focus();
      });

      fireEvent.keyDown(slider, { key: 'ArrowRight' });

      expect(handleChange.callCount).to.equal(0);
      expect(slider).to.have.attribute('aria-valuenow', '30');
    });

    it('stops at the min value with custom marks', () => {
      const handleChange = stub();
      render(
        <Slider
          marks={[{ value: 10 }, { value: 20 }, { value: 30 }]}
          step={null}
          value={10}
          onChange={handleChange}
        />,
      );

      const slider = screen.getByRole('slider');
      expect(slider).to.have.attribute('aria-valuenow', '10');

      act(() => {
        slider.focus();
      });

      fireEvent.keyDown(slider, { key: 'ArrowLeft' });

      expect(handleChange.callCount).to.equal(0);
      expect(slider).to.have.attribute('aria-valuenow', '10');
    });

    [
      { key: 'ArrowRight', expected: '30' },
      { key: 'ArrowUp', expected: '30' },
      { key: 'ArrowLeft', expected: '20' },
      { key: 'ArrowDown', expected: '20' },
    ].forEach(({ key, expected }) => {
      it(`key: ${key} moves a value between two marks to the adjacent mark`, () => {
        render(
          <Slider
            marks={[{ value: 10 }, { value: 20 }, { value: 30 }, { value: 40 }]}
            step={null}
            defaultValue={25}
          />,
        );

        const slider = screen.getByRole('slider');
        expect(slider).to.have.attribute('aria-valuenow', '25');

        act(() => {
          slider.focus();
        });

        fireEvent.keyDown(slider, { key });
        expect(slider).to.have.attribute('aria-valuenow', expected);
      });
    });

    [
      { value: 26, expected: '30' },
      { value: 24, expected: '20' },
    ].forEach(({ value, expected }) => {
      it(`moves a value between two marks to the adjacent mark on a change event to ${value}`, () => {
        render(
          <Slider
            marks={[{ value: 10 }, { value: 20 }, { value: 30 }, { value: 40 }]}
            step={null}
            defaultValue={25}
          />,
        );

        const slider = screen.getByRole('slider');
        expect(slider).to.have.attribute('aria-valuenow', '25');

        fireEvent.change(slider, { target: { value } });
        expect(slider).to.have.attribute('aria-valuenow', expected);
      });
    });
  });

  describe('warnings', () => {
    beforeEach(() => {
      PropTypes.resetWarningCache();
    });

    it('should warn if aria-valuetext is provided', () => {
      expect(() => {
        PropTypes.checkPropTypes(
          Slider.propTypes,
          { classes: {}, value: [20, 50], 'aria-valuetext': 'hot' },
          'prop',
          'MockedSlider',
        );
      }).toErrorDev('MUI: You need to use the `getAriaValueText` prop instead of');
    });

    it('should warn if aria-label is provided', () => {
      expect(() => {
        PropTypes.checkPropTypes(
          Slider.propTypes,
          { classes: {}, value: [20, 50], 'aria-label': 'hot' },
          'prop',
          'MockedSlider',
        );
      }).toErrorDev('MUI: You need to use the `getAriaLabel` prop instead of');
    });

    it('should warn when switching from controlled to uncontrolled', () => {
      const { setProps } = render(<Slider value={[20, 50]} />);

      expect(() => {
        setProps({ value: undefined });
      }).toErrorDev(
        'MUI: A component is changing the controlled value state of Slider to be uncontrolled.',
      );
    });

    it('should warn when switching between uncontrolled to controlled', () => {
      const { setProps } = render(<Slider />);

      expect(() => {
        setProps({ value: [20, 50] });
      }).toErrorDev(
        'MUI: A component is changing the uncontrolled value state of Slider to be controlled.',
      );
    });
  });

  it('should support getAriaValueText', () => {
    const getAriaValueText = (value) => `${value}°C`;

    render(<Slider value={[20, 50]} getAriaValueText={getAriaValueText} />);

    const sliders = screen.getAllByRole('slider');

    expect(sliders[0]).to.have.attribute('aria-valuetext', '20°C');
    expect(sliders[1]).to.have.attribute('aria-valuetext', '50°C');
  });

  it('should support getAriaLabel', () => {
    const getAriaLabel = (index) => `Label ${index}`;
    render(<Slider value={[20, 50]} getAriaLabel={getAriaLabel} />);
    const sliders = screen.getAllByRole('slider');

    expect(sliders[0]).to.have.attribute('aria-label', 'Label 0');
    expect(sliders[1]).to.have.attribute('aria-label', 'Label 1');
  });

  describe('labelling', () => {
    it('combines aria-labelledby with getAriaLabel in a range slider', () => {
      render(
        <React.Fragment>
          <span id="price-label">Price</span>
          <Slider
            defaultValue={[20, 50]}
            aria-labelledby="price-label"
            getAriaLabel={(index) => (index === 0 ? 'Minimum' : 'Maximum')}
          />
        </React.Fragment>,
      );
      const [min, max] = screen.getAllByRole('slider');

      expect(screen.getByRole('slider', { name: 'Price Minimum' })).to.equal(min);
      expect(screen.getByRole('slider', { name: 'Price Maximum' })).to.equal(max);
    });

    it('does not combine aria-labelledby with aria-label', () => {
      render(
        <React.Fragment>
          <span id="volume-label">Volume</span>
          <Slider defaultValue={30} aria-labelledby="volume-label" aria-label="Music" />
        </React.Fragment>,
      );

      expect(screen.getByRole('slider', { name: 'Volume' })).not.to.have.attribute('id');
    });

    it('does not reference itself twice', () => {
      render(
        <Slider
          defaultValue={30}
          getAriaLabel={() => 'Music'}
          slotProps={{
            input: { id: 'volume-input', 'aria-labelledby': 'volume-label volume-input' },
          }}
        />,
      );

      expect(screen.getByRole('slider')).to.have.attribute(
        'aria-labelledby',
        'volume-label volume-input',
      );
    });

    it('does not combine the labels when a range slider shares an id from slotProps.input', () => {
      render(
        <Slider
          defaultValue={[20, 50]}
          aria-labelledby="price-label"
          getAriaLabel={(index) => `Thumb ${index}`}
          slotProps={{ input: { id: 'price-input' } }}
        />,
      );

      screen.getAllByRole('slider').forEach((slider) => {
        expect(slider).to.have.attribute('aria-labelledby', 'price-label');
      });
    });

    it('uses the id from slotProps.input for a single thumb, even with an array value', () => {
      render(
        <React.Fragment>
          <span id="price-label">Price</span>
          <Slider
            defaultValue={[30]}
            aria-labelledby="price-label"
            getAriaLabel={() => 'Minimum'}
            slotProps={{ input: { id: 'price-input' } }}
          />
        </React.Fragment>,
      );

      expect(screen.getByRole('slider', { name: 'Price Minimum' })).to.have.attribute(
        'aria-labelledby',
        'price-label price-input',
      );
    });
  });

  it('should allow customization of the marks', () => {
    const { container } = render(
      <Slider
        marks={[
          { value: 0, label: 0 },
          { value: 20, label: 20 },
          { value: 30, label: 30 },
        ]}
        defaultValue={0}
      />,
    );
    expect(container.querySelectorAll(`.${classes.markLabel}`).length).to.equal(3);
    expect(container.querySelectorAll(`.${classes.mark}`).length).to.equal(3);
    expect(container.querySelectorAll(`.${classes.markLabel}[data-index="2"]`).length).to.equal(1);
    expect(container.querySelectorAll(`.${classes.mark}[data-index="2"]`).length).to.equal(1);
  });

  it('should correctly display mark labels when ranges slider have the same start and end', () => {
    const getMarks = (value) => value.map((val) => ({ value: val, label: val }));

    const { container, setProps } = render(
      <Slider value={[100, 100]} marks={getMarks([100, 100])} />,
    );
    expect(container.querySelectorAll(`.${classes.markLabel}`).length).to.equal(2);

    setProps({ value: [40, 60], marks: getMarks([40, 60]) });
    expect(container.querySelectorAll(`.${classes.markLabel}`).length).to.equal(2);
  });

  it('should pass "name" and "value" as part of the event.target for onChange', () => {
    const handleChange = stub().callsFake((event) => event.target);

    render(<Slider onChange={handleChange} name="change-testing" value={3} />);

    const slider = screen.getByRole('slider');

    act(() => {
      slider.focus();
    });
    fireEvent.change(slider, {
      target: {
        value: 4,
      },
    });

    expect(handleChange.callCount).to.equal(1);
    const target = handleChange.firstCall.returnValue;
    expect(target).to.deep.equal({
      name: 'change-testing',
      value: 4,
    });
  });

  it('should call onChange when the native event cannot be cloned', () => {
    const handleChange = spy();
    render(<Slider name="volume" value={3} onChange={handleChange} />);

    const slider = screen.getByRole('slider');
    const event = new Event('input', { bubbles: true });

    // Simulate a replayed TextEvent, whose constructor throws in Chromium.
    Object.defineProperty(event, 'constructor', {
      value: stub().throws(new TypeError('Illegal constructor')),
    });

    slider.valueAsNumber = 4;
    fireEvent(slider, event);

    expect(handleChange.callCount).to.equal(1);
    const [changeEvent, value, thumbIndex] = handleChange.firstCall.args;
    expect(changeEvent.type).to.equal('input');
    expect(changeEvent.target).to.deep.equal({ name: 'volume', value: 4 });
    expect(value).to.equal(4);
    expect(thumbIndex).to.equal(0);
    expect(event.target).to.equal(slider);
  });

  describe('prop: ValueLabelComponent', () => {
    it('receives the formatted value', () => {
      function ValueLabelComponent(props) {
        const { value } = props;
        return <span data-testid="value-label">{value}</span>;
      }
      ValueLabelComponent.propTypes = { value: PropTypes.string };

      render(
        <Slider
          value={10}
          slots={{ valueLabel: ValueLabelComponent }}
          valueLabelDisplay="on"
          valueLabelFormat={(n) => n.toString(2)}
        />,
      );

      expect(screen.getByTestId('value-label')).to.have.text('1010');
    });
  });

  it('should not override the event.target on touch events', () => {
    const handleChange = spy();
    const handleNativeEvent = spy();
    const handleEvent = spy();
    function Test() {
      React.useEffect(() => {
        document.addEventListener('touchstart', handleNativeEvent);
        return () => {
          document.removeEventListener('touchstart', handleNativeEvent);
        };
      });

      return (
        <div onTouchStart={handleEvent}>
          <Slider data-testid="slider" value={0} onChange={handleChange} />
        </div>
      );
    }

    render(<Test />);
    const slider = screen.getByTestId('slider');

    stub(slider, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.touchStart(slider, createTouches([{ identifier: 1, clientX: 0 }]));

    expect(handleChange.callCount).to.equal(0);
    expect(handleNativeEvent.callCount).to.equal(1);
    expect(handleNativeEvent.firstCall.args[0]).to.have.property('target', slider);
    expect(handleEvent.callCount).to.equal(1);
    expect(handleEvent.firstCall.args[0]).to.have.property('target', slider);
  });

  it('should not override the event.target on mouse events', () => {
    const handleChange = spy();
    const handleNativeEvent = spy();
    const handleEvent = spy();
    function Test() {
      React.useEffect(() => {
        document.addEventListener('mousedown', handleNativeEvent);
        return () => {
          document.removeEventListener('mousedown', handleNativeEvent);
        };
      });

      return (
        <div onMouseDown={handleEvent}>
          <Slider data-testid="slider" value={0} onChange={handleChange} />
        </div>
      );
    }
    render(<Test />);
    const slider = screen.getByTestId('slider');

    stub(slider, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.mouseDown(slider);

    expect(handleChange.callCount).to.equal(0);
    expect(handleNativeEvent.callCount).to.equal(1);
    expect(handleNativeEvent.firstCall.args[0]).to.have.property('target', slider);
    expect(handleEvent.callCount).to.equal(1);
    expect(handleEvent.firstCall.args[0]).to.have.property('target', slider);
  });

  describe('dragging state', () => {
    it('should not apply class name for click modality', () => {
      const { container } = render(<Slider defaultValue={90} />);

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 21, clientY: 0 }]),
      );
      expect(container.firstChild).not.to.have.class(classes.dragging);
      fireEvent.touchEnd(document.body, createTouches([{ identifier: 1 }]));
    });

    it('should apply class name for dragging modality', () => {
      const { container } = render(<Slider defaultValue={90} />);

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 20, clientY: 0 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 200, clientY: 0 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 200, clientY: 0 }]),
      );

      expect(container.firstChild).not.to.have.class(classes.dragging);

      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 200, clientY: 0 }]),
      );

      expect(container.firstChild).to.have.class(classes.dragging);
      fireEvent.touchEnd(document.body, createTouches([{ identifier: 1 }]));
      expect(container.firstChild).not.to.have.class(classes.dragging);
    });
  });

  describe('position while dragging', () => {
    // These listeners run right after the slider's own listener, before the browser
    // gets a chance to paint, so they see what the next frame will show.
    it('should move the thumb and the track within the touchmove event', () => {
      const { container } = render(
        <Slider
          defaultValue={0}
          slotProps={{ thumb: { 'data-testid': 'thumb' }, track: { 'data-testid': 'track' } }}
        />,
      );
      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));
      const thumb = screen.getByTestId('thumb');
      const track = screen.getByTestId('track');

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 10, clientY: 0 }]),
      );

      const positions = [];
      const handleTouchMove = () => {
        positions.push([thumb.style.left, track.style.width]);
      };
      document.addEventListener('touchmove', handleTouchMove);
      try {
        fireEvent.touchMove(
          document.body,
          createTouches([{ identifier: 1, clientX: 42, clientY: 0 }]),
        );
      } finally {
        document.removeEventListener('touchmove', handleTouchMove);
      }

      expect(positions).to.deep.equal([['42%', '42%']]);
    });

    it.skipIf(isJsdom())(
      'should move the thumb within the pointermove event when controlled',
      () => {
        function ControlledSlider() {
          const [value, setValue] = React.useState(0);
          return (
            <Slider
              value={value}
              onChange={(event, newValue) => setValue(newValue)}
              slotProps={{ thumb: { 'data-testid': 'thumb' } }}
            />
          );
        }
        const { container } = render(<ControlledSlider />);
        stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
          width: 100,
          height: 10,
          bottom: 10,
          left: 0,
        }));
        const thumb = screen.getByTestId('thumb');

        fireEvent.pointerDown(container.firstChild, { buttons: 1, clientX: 10, pointerId: 1 });

        const positions = [];
        const handlePointerMove = () => {
          positions.push(thumb.style.left);
        };
        document.addEventListener('pointermove', handlePointerMove);
        try {
          fireEvent.pointerMove(document.body, { buttons: 1, clientX: 42, pointerId: 1 });
        } finally {
          document.removeEventListener('pointermove', handlePointerMove);
        }

        expect(positions).to.deep.equal(['42%']);
      },
    );
  });

  it('should remove the slider from the tab sequence', () => {
    render(<Slider tabIndex={-1} value={30} />);
    expect(screen.getByRole('slider')).to.have.property('tabIndex', -1);
  });

  describe('prop: disableSwap', () => {
    it('should bound the value when using the keyboard', () => {
      const handleChange = spy();

      render(<Slider defaultValue={[20, 30]} disableSwap onChange={handleChange} />);

      const [slider1, slider2] = screen.getAllByRole('slider');

      act(() => {
        slider1.focus();
      });
      fireEvent.change(slider2, { target: { value: '19' } });
      expect(handleChange.args[0][1]).to.deep.equal([20, 20]);
      expect(document.activeElement).to.have.attribute('data-index', '1');
    });

    it('should bound the value when the neighbour thumb is at 0', () => {
      const handleChange = spy();

      render(<Slider defaultValue={[-10, 0]} min={-50} disableSwap onChange={handleChange} />);

      const [slider1] = screen.getAllByRole('slider');

      fireEvent.change(slider1, { target: { value: '10' } });
      expect(handleChange.args[0][1]).to.deep.equal([0, 0]);
    });

    it('should bound dragging when the previous thumb is at 0', () => {
      const handleChange = spy();
      const { container } = render(
        <Slider defaultValue={[0, 10]} min={-50} max={50} disableSwap onChange={handleChange} />,
      );

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 60, clientY: 0 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 25, clientY: 0 }]),
      );
      expect(handleChange.args[0][1]).to.deep.equal([0, 0]);
    });

    it('should bound the value when using the mouse', () => {
      const handleChange = spy();
      const { container } = render(
        <Slider defaultValue={[20, 30]} disableSwap onChange={handleChange} />,
      );

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 35, clientY: 0 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 19, clientY: 0 }]),
      );
      expect(handleChange.args[0][1]).to.deep.equal([20, 35]);
      expect(handleChange.args[1][1]).to.deep.equal([20, 20]);
      expect(document.activeElement).to.have.attribute('data-index', '1');
    });

    it('should bound the value when moving the first behind the second', () => {
      const handleChange = spy();
      const { container } = render(
        <Slider defaultValue={[20, 30]} disableSwap onChange={handleChange} />,
      );

      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      fireEvent.touchStart(
        container.firstChild,
        createTouches([{ identifier: 1, clientX: 15, clientY: 0 }]),
      );
      fireEvent.touchMove(
        document.body,
        createTouches([{ identifier: 1, clientX: 40, clientY: 0 }]),
      );
      expect(handleChange.args[0][1]).to.deep.equal([15, 30]);
      expect(handleChange.args[1][1]).to.deep.equal([30, 30]);
      expect(document.activeElement).to.have.attribute('data-index', '0');
    });
  });

  describe('prop: size', () => {
    it('should render default slider', () => {
      render(<Slider />);

      const root = document.querySelector(`.${classes.root}`);
      const thumb = document.querySelector(`.${classes.thumb}`);
      expect(root).not.to.have.class(classes.sizeSmall);
      expect(thumb).not.to.equal(null);
    });

    it('should render small slider', () => {
      render(<Slider size="small" />);

      const root = document.querySelector(`.${classes.root}`);
      const thumb = document.querySelector(`.${classes.thumb}`);
      expect(root).to.have.class(classes.sizeSmall);
      expect(thumb).not.to.equal(null);
    });
  });

  describe('prop: slots', () => {
    it('should render custom components if specified', () => {
      // ARRANGE
      const dataTestId = 'slider-input-testid';
      const name = 'custom-input';
      function CustomInput({ ownerState, ...props }) {
        return <input {...props} data-testid={dataTestId} name={name} />;
      }

      render(<Slider slots={{ input: CustomInput }} />);

      // ASSERT
      expect(screen.getByTestId(dataTestId).name).to.equal(name);
    });
  });

  describe('prop: slotProps', () => {
    it('should forward the props to their respective components', () => {
      // ARRANGE
      const dataTestId = 'slider-input-testid';
      const id = 'slider-input-id';

      render(<Slider defaultValue={10} slotProps={{ input: { 'data-testid': dataTestId, id } }} />);

      // ASSERT
      expect(screen.getByTestId(dataTestId).id).to.equal(id);
    });
  });

  it.skipIf(isJsdom())('marked slider should be customizable in the theme', function test() {
    const theme = createTheme({
      components: {
        MuiSlider: {
          styleOverrides: {
            marked: {
              marginTop: 40,
              marginBottom: 0,
            },
          },
        },
      },
    });

    const { container } = render(
      <ThemeProvider theme={theme}>
        <Slider
          marks={[
            { label: '1', value: 1 },
            { label: '2', value: 2 },
          ]}
          step={null}
        />
      </ThemeProvider>,
    );

    expect(container.querySelector(`.${classes.marked}`)).toHaveComputedStyle({
      marginTop: '40px',
      marginBottom: '0px',
    });
  });

  it.skipIf(isJsdom())('active marks should be customizable in theme', function test() {
    const theme = createTheme({
      components: {
        MuiSlider: {
          styleOverrides: {
            markActive: {
              height: '10px',
              width: '10px',
            },
          },
        },
      },
    });

    const { container } = render(
      <ThemeProvider theme={theme}>
        <Slider value={2} min={1} max={3} step={1} marks />
      </ThemeProvider>,
    );

    expect(container.querySelector(`.${classes.markActive}`)).toHaveComputedStyle({
      height: '10px',
      width: '10px',
    });
  });

  describe('When the pointer up event occurs at a different location than the last onChange event', () => {
    it.skipIf(isJsdom())(
      'should pass onChangeCommitted the same value that was passed to the last onChange event',
      () => {
        const handleChange = spy();
        const handleChangeCommitted = spy();

        const { container } = render(
          <Slider onChange={handleChange} onChangeCommitted={handleChangeCommitted} value={0} />,
        );
        stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
          width: 100,
          left: 0,
        }));

        fireEvent.pointerDown(container.firstChild, {
          buttons: 1,
          clientX: 10,
          pointerId: 1,
        });
        fireEvent.pointerMove(container.firstChild, {
          buttons: 1,
          clientX: 15,
          pointerId: 1,
        });
        fireEvent.pointerUp(container.firstChild, {
          buttons: 1,
          clientX: 20,
          pointerId: 1,
        });

        expect(handleChange.callCount).to.equal(2);
        expect(handleChange.args[0][1]).to.equal(10);
        expect(handleChange.args[1][1]).to.equal(15);
        expect(handleChangeCommitted.callCount).to.equal(1);
        expect(handleChangeCommitted.args[0][1]).to.equal(15);
      },
    );
  });

  it('should not pass a stale value to onChangeCommitted on touch after an external change', () => {
    const handleChange = spy();
    const handleChangeCommitted = spy();
    const { container, setProps } = render(
      <Slider onChange={handleChange} onChangeCommitted={handleChangeCommitted} value={0} />,
    );
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 1, clientX: 30 }]));
    fireEvent.touchEnd(document.body, createTouches([{ identifier: 1, clientX: 30 }]));
    expect(handleChangeCommitted.args[0][1]).to.equal(30);
    setProps({ value: 30 });
    setProps({ value: 0 });

    fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 2, clientX: 0 }]));
    fireEvent.touchEnd(document.body, createTouches([{ identifier: 2, clientX: 0 }]));
    expect(handleChange.callCount).to.equal(1);
    expect(handleChangeCommitted.callCount).to.equal(2);
    expect(handleChangeCommitted.args[1][1]).to.equal(0);
  });

  it('should not pass a stale value to onChangeCommitted on key press after an external change', () => {
    const handleChange = spy();
    const handleChangeCommitted = spy();
    const { setProps } = render(
      <Slider onChange={handleChange} onChangeCommitted={handleChangeCommitted} value={0} />,
    );
    const slider = screen.getByRole('slider');
    act(() => {
      slider.focus();
    });

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(handleChangeCommitted.args[0][1]).to.equal(1);
    setProps({ value: 1 });
    setProps({ value: 0 });

    fireEvent.keyDown(slider, { key: 'Home' });
    expect(handleChange.callCount).to.equal(1);
    expect(handleChangeCommitted.callCount).to.equal(2);
    expect(handleChangeCommitted.args[1][1]).to.equal(0);
  });

  it('should not pass a stale value to onChangeCommitted after a drag interrupted by disabling', () => {
    const handleChange = spy();
    const handleChangeCommitted = spy();
    const { container, setProps } = render(
      <Slider onChange={handleChange} onChangeCommitted={handleChangeCommitted} value={0} />,
    );
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 1, clientX: 30 }]));
    setProps({ disabled: true });
    fireEvent.touchEnd(document.body, createTouches([{ identifier: 1, clientX: 30 }]));
    setProps({ disabled: false });

    fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 2, clientX: 0 }]));
    fireEvent.touchEnd(document.body, createTouches([{ identifier: 2, clientX: 0 }]));
    expect(handleChange.callCount).to.equal(1);
    expect(handleChangeCommitted.callCount).to.equal(1);
    expect(handleChangeCommitted.args[0][1]).to.equal(0);
  });

  it.skipIf(isJsdom())('should not crash when unmounted during a pointer drag (#26754)', () => {
    const { container, unmount } = render(<Slider defaultValue={50} />);
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      left: 0,
    }));

    fireEvent.pointerDown(container.firstChild, { clientX: 100, pointerId: 1 });
    unmount();
    fireEvent.pointerMove(document, { clientX: 150, pointerId: 1 });
    fireEvent.pointerUp(document, { pointerId: 1 });
  });

  it('should not crash when unmounted during a touch drag (#26754)', () => {
    const { container, unmount } = render(<Slider defaultValue={50} />);
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      height: 10,
      bottom: 10,
      left: 0,
    }));

    fireEvent.touchStart(
      container.firstChild,
      createTouches([{ identifier: 0, clientX: 100, clientY: 5 }]),
    );
    unmount();
    fireEvent.touchMove(document, createTouches([{ identifier: 0, clientX: 150, clientY: 5 }]));
    fireEvent.touchEnd(document, createTouches([{ identifier: 0, clientX: 150, clientY: 5 }]));
  });

  it.skipIf(isJsdom())('should end drag when pointermove fires with buttons === 0', () => {
    const onChangeCommitted = spy();
    const { container } = render(
      <Slider defaultValue={50} onChangeCommitted={onChangeCommitted} />,
    );
    stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
      width: 100,
      left: 0,
    }));

    fireEvent.pointerDown(container.firstChild, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(document, { clientX: 150, pointerId: 1, buttons: 0 });
    expect(onChangeCommitted.callCount).to.equal(1);
  });

  it.skipIf(isJsdom())(
    'should allow consumers to prevent drag via onPointerDown + preventDefault()',
    () => {
      const handleChange = spy();
      const { container } = render(
        <Slider
          defaultValue={50}
          onChange={handleChange}
          slotProps={{
            root: {
              onPointerDown: (pointerDownEvent) => pointerDownEvent.preventDefault(),
            },
          }}
        />,
      );
      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        left: 0,
      }));

      fireEvent.pointerDown(container.firstChild, { clientX: 20, pointerId: 1 });
      expect(handleChange.callCount).to.equal(0);
    },
  );

  it.skipIf(isJsdom())(
    'should not fire onChange twice on touch devices (pointer+touch dual fire)',
    () => {
      const handleChange = spy();
      const { container } = render(<Slider defaultValue={50} onChange={handleChange} />);
      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      // Touch devices fire both pointer and touch events for the same physical touch
      fireEvent.pointerDown(container.firstChild, { clientX: 20, pointerId: 1 });
      fireEvent.touchStart(container.firstChild, createTouches([{ identifier: 0, clientX: 20 }]));

      // Move — only the pointer path listener should be on document
      fireEvent.pointerMove(document, { clientX: 40, pointerId: 1, buttons: 1 });

      // onChange: once from pointerDown (value change) + once from pointerMove = 2, not 3
      expect(handleChange.callCount).to.equal(2);
    },
  );

  it.skipIf(isJsdom())(
    'should ignore pointerup from a different pointer than the one that started the drag',
    () => {
      const handleChange = spy();
      const { container } = render(<Slider defaultValue={50} onChange={handleChange} />);
      stub(container.firstChild, 'getBoundingClientRect').callsFake(() => ({
        width: 100,
        height: 10,
        bottom: 10,
        left: 0,
      }));

      // Start drag with pointer 1
      fireEvent.pointerDown(container.firstChild, { clientX: 50, pointerId: 1 });
      const changesAfterDown = handleChange.callCount;

      // A second pointer fires pointerup — should be ignored
      fireEvent.pointerUp(document, { clientX: 60, pointerId: 2 });

      // The drag should still be active — a move from the original pointer
      // must still produce onChange. Without pointerId filtering, the stray
      // pointerup tears down listeners and this move is silently dropped.
      fireEvent.pointerMove(document, { clientX: 70, pointerId: 1, buttons: 1 });
      expect(handleChange.callCount).to.be.greaterThan(changesAfterDown);
    },
  );

  describe('theme.focusVisible', () => {
    it.skipIf(isJsdom())('renders the curated ring on the thumb when set', () => {
      const { container } = render(
        <ThemeProvider theme={createTheme({ focusVisible: true })}>
          <Slider defaultValue={30} />
        </ThemeProvider>,
      );
      focusVisible(screen.getByRole('slider'));
      const thumb = container.querySelector(`.${classes.thumb}`);
      expect(thumb).to.have.class(classes.focusVisible);
      expect(thumb).toHaveComputedStyle({
        outlineStyle: 'solid',
        outlineWidth: '2px',
        outlineOffset: '2px',
      });
    });
  });
});
