import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { act, createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import { DeferredPreview } from './DeferredPreview';

function Demo(props: { id: string }) {
  return <div data-testid={props.id} style={{ height: 100 }} />;
}

describe('DeferredPreview', () => {
  const { render, renderToString } = createRenderer();

  it('renders previews present during hydration immediately', () => {
    const { container, hydrate } = renderToString(
      <div>
        <div style={{ height: 5000 }} />
        <DeferredPreview>
          <Demo id="demo" />
        </DeferredPreview>
      </div>,
    );
    expect(container.querySelector('[data-testid="demo"]')).not.to.equal(null);
    hydrate();
    expect(screen.getByTestId('demo')).not.to.equal(null);
    expect(document.querySelector('[data-deferred-preview]')).to.equal(null);
  });

  it.skipIf(isJsdom())(
    'defers previews mounted below the fold and reveals them in document order',
    async () => {
      const order: string[] = [];
      function Recorder(props: { id: string }) {
        React.useEffect(() => {
          order.push(props.id);
        }, [props.id]);
        return <Demo id={props.id} />;
      }
      render(
        <div>
          <div style={{ height: 5000 }} />
          {['a', 'b', 'c'].map((id) => (
            <DeferredPreview key={id}>
              <Recorder id={id} />
            </DeferredPreview>
          ))}
        </div>,
      );

      expect(document.querySelectorAll('[data-deferred-preview]').length).to.equal(3);
      expect(screen.queryByTestId('a')).to.equal(null);

      await waitFor(() => {
        // StrictMode runs effects twice, so compare first occurrences.
        expect([...new Set(order)]).to.deep.equal(['a', 'b', 'c']);
      });
      expect(document.querySelectorAll('[data-deferred-preview]').length).to.equal(0);
    },
  );

  it.skipIf(isJsdom())('never paints a placeholder for previews above the fold', async () => {
    let placeholdersAtFirstPaint = -1;
    function PaintProbe() {
      React.useEffect(() => {
        requestAnimationFrame(() => {
          placeholdersAtFirstPaint = document.querySelectorAll('[data-deferred-preview]').length;
        });
      }, []);
      return null;
    }
    render(
      <React.Fragment>
        <PaintProbe />
        <DeferredPreview>
          <Demo id="visible" />
        </DeferredPreview>
      </React.Fragment>,
    );

    expect(screen.getByTestId('visible')).not.to.equal(null);
    await act(async () => {
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
    });
    expect(placeholdersAtFirstPaint).to.equal(0);
  });
});
