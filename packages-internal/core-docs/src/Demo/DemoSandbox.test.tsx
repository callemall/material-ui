import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import { ThemeProvider } from '@mui/material/styles';
import { brandingLightTheme } from '../branding';
import DemoContext from '../DemoContext';
import { UserLanguageProvider } from '../i18n';
import { DemoSandbox } from './DemoSandbox';

function Preview() {
  return <div data-testid="preview">Demo content</div>;
}

const noop = () => {};

describe.skipIf(isJsdom())('DemoSandbox', () => {
  const { render } = createRenderer();

  it('renders the preview when the iframe document loads again', async () => {
    render(
      <UserLanguageProvider defaultUserLanguage="en">
        <ThemeProvider theme={brandingLightTheme}>
          <DemoContext.Provider
            value={{ productDisplayName: 'Material UI', csb: { primaryPackage: '@mui/material' } }}
          >
            <DemoSandbox id="demo" name="reload" iframe onResetDemoClick={noop}>
              <Preview />
            </DemoSandbox>
          </DemoContext.Provider>
        </ThemeProvider>
      </UserLanguageProvider>,
    );

    const iframe = screen.getByTitle('reload demo') as HTMLIFrameElement;
    const preview = () => iframe.contentDocument?.querySelector('[data-testid="preview"]');

    // An external font stylesheet can delay the iframe load beyond the test timeout.
    iframe.srcdoc = '<!doctype html><body data-initial></body>';
    await waitFor(() => {
      expect(iframe.contentDocument?.body.hasAttribute('data-initial')).to.equal(true);
      expect(preview()?.textContent).to.equal('Demo content');
    });

    const firstDocument = iframe.contentDocument;
    iframe.srcdoc = '<!doctype html><body></body>';

    await waitFor(() => expect(iframe.contentDocument).not.to.equal(firstDocument));
    await waitFor(() => expect(preview()?.textContent).to.equal('Demo content'));
  });
});
