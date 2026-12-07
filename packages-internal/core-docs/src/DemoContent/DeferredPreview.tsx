'use client';
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import useEnhancedEffect from '@mui/utils/useEnhancedEffect';

// Deferred rendering of demo previews.
//
// After a client-side navigation every demo on the new page mounts in the same commit, which blocks
// the navigation on demos far below the fold. Previews mounted below the fold after hydration render
// a placeholder instead and reveal one per idle callback, inside `startTransition`, so React renders
// and commits demo by demo.
//
// Previews present during hydration render immediately, so server-rendered HTML hydrates as before.

const PLACEHOLDER_HEIGHT = 300;

// Pending reveals, in document order (effects run in tree order).
const queue: Array<() => void> = [];
let scheduled = false;

function requestIdle(callback: () => void) {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(callback, { timeout: 2000 });
  } else {
    // Safari has no requestIdleCallback.
    setTimeout(callback, 50);
  }
}

function revealNext() {
  if (scheduled || queue.length === 0) {
    return;
  }
  scheduled = true;
  requestIdle(() => {
    scheduled = false;
    queue.shift()?.();
    revealNext();
  });
}

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function DeferredPreview(props: { children: React.ReactNode }) {
  // `false` on the server and while hydrating.
  const hydrated = React.useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const [revealed, setRevealed] = React.useState(!hydrated);
  const placeholderRef = React.useRef<HTMLDivElement>(null);

  // Only previews below the fold stay deferred; the rest reveal before paint.
  useEnhancedEffect(() => {
    const node = placeholderRef.current;
    if (node && node.getBoundingClientRect().top < window.innerHeight) {
      setRevealed(true);
    }
  }, []);

  React.useEffect(() => {
    if (revealed) {
      return undefined;
    }
    const reveal = () => React.startTransition(() => setRevealed(true));
    queue.push(reveal);
    revealNext();

    // Printing must include every demo.
    const handleBeforePrint = () => ReactDOM.flushSync(() => setRevealed(true));
    window.addEventListener('beforeprint', handleBeforePrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      const index = queue.indexOf(reveal);
      if (index !== -1) {
        queue.splice(index, 1);
      }
    };
  }, [revealed]);

  if (revealed) {
    return props.children;
  }

  return (
    <div
      ref={placeholderRef}
      data-deferred-preview=""
      aria-busy="true"
      style={{ height: PLACEHOLDER_HEIGHT, width: '100%' }}
    />
  );
}
