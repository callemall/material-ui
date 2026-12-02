import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import AnchorWidthMenu2 from './demos/anchor-width/AnchorWidthMenu2';

describe.skipIf(isJsdom())('Menu2 anchor width demo', () => {
  const { render } = createRenderer();

  it('keeps the open menu as wide as its trigger when the container resizes', async () => {
    const theme = createTheme({ motion: { reducedMotion: 'always' } });
    const { container, user } = render(
      <ThemeProvider theme={theme}>
        <AnchorWidthMenu2 />
      </ThemeProvider>,
    );
    container.style.width = '240px';
    const trigger = screen.getByRole('button', { name: 'Project actions' });
    await user.click(trigger);
    const menu = await screen.findByRole('menu', { name: 'Project actions' });

    function expectMatchingWidths(expectedWidth: number) {
      const triggerWidth = trigger.getBoundingClientRect().width;
      expect(triggerWidth).to.be.closeTo(expectedWidth, 1);
      expect(menu.getBoundingClientRect().width).to.be.closeTo(triggerWidth, 1);
    }

    await waitFor(() => expectMatchingWidths(240));
    container.style.width = '300px';
    await waitFor(() => expectMatchingWidths(300));
    expect(screen.getByRole('menu', { name: 'Project actions' })).to.equal(menu);
  });
});
