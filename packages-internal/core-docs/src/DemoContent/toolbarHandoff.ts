import * as React from 'react';

// The skeleton expands the source itself; replaying the click would collapse it again.
const EXPAND_ACTION = 'expand';

function buttonKey(button: Element) {
  return button.getAttribute('data-ga-event-action') ?? button.getAttribute('aria-label');
}

/**
 * Replays a click on a skeleton toolbar button once the live toolbar takes over
 * the same element, as `DemoContentFrame` does when `aria-busy` clears.
 */
export function useReplayToolbarClick(
  toolbarRef: React.RefObject<HTMLDivElement | null>,
  mode: 'replay' | 'ignore',
) {
  React.useLayoutEffect(() => {
    const toolbar = toolbarRef.current;

    if (mode === 'ignore' || !toolbar) {
      return undefined;
    }

    let pendingKey: string | null = null;

    function handleClick(event: MouseEvent) {
      if (toolbar!.getAttribute('aria-busy') !== 'true') {
        return;
      }

      const button = (event.target as Element).closest('button');
      const key = button ? buttonKey(button) : null;
      pendingKey = key === EXPAND_ACTION ? null : key;
    }

    const observer = new MutationObserver(() => {
      if (!pendingKey || toolbar.hasAttribute('aria-busy')) {
        return;
      }

      const key = pendingKey;
      pendingKey = null;
      Array.from(toolbar.querySelectorAll('button'))
        .find((button) => buttonKey(button) === key)
        ?.click();
    });

    toolbar.addEventListener('click', handleClick);
    observer.observe(toolbar, { attributes: true, attributeFilter: ['aria-busy'] });

    return () => {
      toolbar.removeEventListener('click', handleClick);
      observer.disconnect();
    };
  }, [toolbarRef, mode]);
}
