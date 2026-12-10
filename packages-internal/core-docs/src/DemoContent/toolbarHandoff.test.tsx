import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { act, createRenderer, fireEvent, screen } from '@mui/internal-test-utils';
import { useReplayToolbarClick } from './toolbarHandoff';

function Toolbar({ phase, onCopy }: { phase: 'loading' | 'ready'; onCopy: () => void }) {
  const toolbarRef = React.useRef<HTMLDivElement>(null);
  useReplayToolbarClick(toolbarRef, 'replay');
  const live = phase === 'ready';

  return (
    <div ref={toolbarRef} aria-busy={live ? undefined : true}>
      <button type="button" data-ga-event-action="expand">
        Show code
      </button>
      <button type="button" data-ga-event-action="copy" onClick={live ? onCopy : undefined}>
        Copy
      </button>
    </div>
  );
}

describe('useReplayToolbarClick', () => {
  const { render } = createRenderer();

  async function goLive(setProps: (props: { phase: 'ready' }) => void) {
    await act(async () => {
      setProps({ phase: 'ready' });
    });
  }

  it('replays a skeleton click once the toolbar goes live', async () => {
    const onCopy = vi.fn();
    const { setProps } = render(<Toolbar phase="loading" onCopy={onCopy} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await goLive(setProps);

    expect(onCopy.mock.calls.length).to.equal(1);
  });

  it('does not replay the expand toggle', async () => {
    const onCopy = vi.fn();
    const { setProps } = render(<Toolbar phase="loading" onCopy={onCopy} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Show code' }));
    await goLive(setProps);

    expect(onCopy.mock.calls.length).to.equal(0);
  });
});
