import PropTypes from 'prop-types';
import { describe, expect, it } from 'vitest';
import Menu2 from './Menu2';
import Menu2Popup from '../Unstable_Menu2Popup';
import Menu2SubmenuPopup from '../Unstable_Menu2SubmenuPopup';
import Menu2Submenu from '../Unstable_Menu2Submenu';
import Fade from '../Fade';
import Grow from '../Grow';
import Zoom from '../Zoom';

describe('Menu2 public popup prop validation', () => {
  [
    { Component: Menu2, name: 'Menu2' },
    { Component: Menu2Submenu, name: 'Menu2Submenu' },
  ].forEach(({ Component, name }) => {
    it(`accepts valid ${name} behavior props`, () => {
      PropTypes.resetWarningCache();
      expect(() =>
        PropTypes.checkPropTypes(
          Component.propTypes,
          {
            open: true,
            defaultOpen: false,
            loopFocus: false,
            highlightItemOnHover: false,
            onOpenChange: () => {},
            onOpenChangeComplete: () => {},
            children: 'Menu content',
            ...(name === 'Menu2' ? { modal: false, disabled: false } : { closeParentOnEsc: true }),
          },
          'prop',
          name,
        ),
      ).not.toErrorDev();
    });

    it(`rejects unknown props on renderless ${name}`, () => {
      ['id', 'className', 'sx', 'anchor', 'slots', 'trigger', 'handle'].forEach((prop) => {
        PropTypes.resetWarningCache();
        expect(() =>
          PropTypes.checkPropTypes(Component.propTypes, { [prop]: 'unsupported' }, 'prop', name),
        ).toErrorDev(`The following props are not supported: \`${prop}\`. Please remove them.`);
      });
    });
  });

  [
    { Component: Menu2Popup, name: 'Menu2Popup' },
    { Component: Menu2SubmenuPopup, name: 'Menu2SubmenuPopup' },
  ].forEach(({ Component, name }) => {
    function checkProps(props: Record<string, unknown>) {
      PropTypes.resetWarningCache();
      // Check directly because React 19 does not validate propTypes on render.
      PropTypes.checkPropTypes(Component.propTypes, props, 'prop', name);
    }

    describe(`${name}`, () => {
      it('accepts the public transition duration values', () => {
        expect(() => checkProps({ transitionDuration: 'auto' })).not.toErrorDev();
        expect(() => checkProps({ transitionDuration: 200 })).not.toErrorDev();
        expect(() =>
          checkProps({ transitionDuration: { enter: 200, exit: 100 } }),
        ).not.toErrorDev();
      });

      it('reports an invalid transition duration with the public component name', () => {
        expect(() => checkProps({ transitionDuration: 'fast' })).toErrorDev(
          `Invalid prop \`transitionDuration\` supplied to \`${name}\``,
        );
      });

      it('accepts Material transitions and optional transition slot values', () => {
        [Grow, Fade, Zoom, null, undefined].forEach((transition) => {
          expect(() => checkProps({ slots: { transition } })).not.toErrorDev();
        });
      });

      it('rejects transition slot values that are not component types', () => {
        [42, {}, <div />].forEach((transition) => {
          expect(() => checkProps({ slots: { transition } })).toErrorDev(
            'Invalid prop `slots.transition`',
          );
        });
      });

      it('accepts DOM elements, refs, callbacks, and virtual anchors', () => {
        const element = document.createElement('button');
        const virtualAnchor = { getBoundingClientRect: () => element.getBoundingClientRect() };
        [
          element,
          { current: element },
          () => element,
          virtualAnchor,
          () => virtualAnchor,
          null,
          undefined,
        ].forEach((anchor) => {
          expect(() => checkProps({ anchor })).not.toErrorDev();
        });
      });

      it('accepts DOM elements, arrays, and rectangles as collision boundaries', () => {
        const element = document.createElement('div');
        [
          'clipping-ancestors',
          element,
          [element, document.createElement('div')],
          { x: 0, y: 0, width: 300, height: 200 },
          null,
          undefined,
        ].forEach((collisionBoundary) => {
          expect(() => checkProps({ collisionBoundary })).not.toErrorDev();
        });
      });

      it('accepts DOM and shadow-root containers and refs', () => {
        const element = document.createElement('div');
        const shadowRoot = element.attachShadow({ mode: 'open' });
        [
          element,
          shadowRoot,
          { current: element },
          { current: shadowRoot },
          { current: null },
          null,
          undefined,
        ].forEach((container) => {
          expect(() => checkProps({ container })).not.toErrorDev();
        });
      });

      it('accepts final-focus flags, DOM refs, and callbacks', () => {
        const element = document.createElement('button');
        [
          true,
          false,
          { current: element },
          { current: null },
          () => element,
          () => false,
          null,
          undefined,
        ].forEach((finalFocus) => {
          expect(() => checkProps({ finalFocus })).not.toErrorDev();
        });
      });

      it('rejects invalid primitives for the DOM and positioning props', () => {
        ['anchor', 'collisionBoundary', 'container', 'finalFocus'].forEach((prop) => {
          [42, 'invalid'].forEach((value) => {
            expect(() => checkProps({ [prop]: value })).toErrorDev(
              `Invalid prop \`${prop}\` supplied to \`${name}\``,
            );
          });
        });
      });
    });
  });
});
