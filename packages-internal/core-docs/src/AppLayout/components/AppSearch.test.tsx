import * as React from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRenderer, screen, waitFor, within } from '@mui/internal-test-utils';
import { ThemeProvider } from '@mui/material/styles';
import type * as DocSearch from '@docsearch/react';
import { brandingLightTheme } from '../../branding';
import { UserLanguageProvider } from '../../i18n';
import PageContext from '../../PageContext';
import type { MuiPageContext } from '../../PageContext';
import { AppSearch } from './AppSearch';

const { search } = vi.hoisted(() => ({ search: vi.fn() }));

vi.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/material-ui/', asPath: '/material-ui/' }),
}));

vi.mock('@docsearch/react', async (importOriginal) => {
  const docSearch = await importOriginal<typeof DocSearch>();
  const { DocSearchModal } = docSearch;
  return {
    ...docSearch,
    DocSearchModal(props: React.ComponentProps<typeof DocSearchModal>) {
      return (
        <DocSearchModal {...props} transformSearchClient={(client) => ({ ...client, search })} />
      );
    },
  };
});

const pageContext: MuiPageContext = {
  productId: 'material-ui',
  productCategoryId: 'core',
  activePage: null,
  activePageParents: [],
  pages: [],
  productIdentifier: { metadata: '', name: 'Material UI', versions: [] },
};

const storageKey = 'mui-docs-search-products';

function renderSearch() {
  return (
    <UserLanguageProvider defaultUserLanguage="en">
      <ThemeProvider theme={brandingLightTheme}>
        <PageContext.Provider value={pageContext}>
          <AppSearch />
        </PageContext.Provider>
      </ThemeProvider>
    </UserLanguageProvider>
  );
}

async function expectSearch(query: string, filters: string) {
  await waitFor(() => {
    expect(search).toHaveBeenLastCalledWith({
      requests: [
        expect.objectContaining({
          indexName: 'material-ui-test',
          query,
          filters,
          facetFilters: ['version:master', 'language:en'],
          optionalFilters: ['productId:material-ui'],
        }),
      ],
    });
  });
}

describe('AppSearch product filters', () => {
  const { render } = createRenderer();

  beforeAll(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.stubEnv('SEARCH_INDEX', 'material-ui-test');
    search.mockResolvedValue({ results: [{ hits: [] }] });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    search.mockReset();
    window.localStorage.removeItem(storageKey);
  });

  it('applies multiple products to the current query using the keyboard', async () => {
    vi.stubGlobal('scrollY', 320);
    const { user } = render(renderSearch());
    await user.click(screen.getByRole('button', { name: 'Search…' }));
    vi.stubGlobal('scrollY', 0);
    await user.type(screen.getByRole('searchbox'), 'date picker');
    await expectSearch('date picker', 'NOT productId:base-ui');

    const trigger = screen.getByRole('button', { name: 'All products' });
    expect(screen.getByRole('searchbox')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(trigger).to.have.attribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: 'Material UI' })).toHaveFocus(),
    );
    await user.keyboard('[Space]');
    await user.tab();
    expect(screen.getByRole('checkbox', { name: 'MUI X' })).toHaveFocus();
    await user.keyboard('[Space]');
    await user.tab();
    expect(screen.getByRole('checkbox', { name: 'MUI System' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Apply' })).toHaveFocus();
    await user.keyboard('{Enter}');

    await expectSearch('date picker', 'productId:material-ui OR productCategoryId:x');
    expect(screen.getByRole('searchbox')).to.have.value('date picker');
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Filter by product (2)' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 320);
  });

  it('restores selected products on a fresh mount and clears them for future visits', async () => {
    const view = render(renderSearch());
    await view.user.click(screen.getByRole('button', { name: 'Search…' }));
    await view.user.click(screen.getByRole('button', { name: 'All products' }));
    const filters = screen.getByRole('group', { name: 'Filter by product' });
    await view.user.click(within(filters).getByText('MUI X'));
    await view.user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(window.localStorage.getItem(storageKey)).to.equal('["x"]');
    view.unmount();

    const { user } = render(renderSearch());
    await user.click(screen.getByRole('button', { name: 'Search…' }));
    await user.type(screen.getByRole('searchbox'), 'grid');
    await expectSearch('grid', 'productCategoryId:x');
    await user.click(screen.getByRole('button', { name: 'Filter by product (1)' }));
    expect(screen.getByRole('checkbox', { name: 'MUI X' })).to.have.property('checked', true);
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    await expectSearch('grid', 'NOT productId:base-ui');
    expect(window.localStorage.getItem(storageKey)).to.equal(null);
    expect(screen.getByRole('button', { name: 'All products' })).toBeVisible();
  });

  it('ignores stored selections for products outside the search index', async () => {
    window.localStorage.setItem(storageKey, '["toolpad","joy-ui","base-ui"]');
    const { user } = render(renderSearch());
    await user.click(screen.getByRole('button', { name: 'Search…' }));
    await user.type(screen.getByRole('searchbox'), 'grid');
    await expectSearch('grid', 'NOT productId:base-ui');

    await user.click(screen.getByRole('button', { name: 'All products' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
  });

  it('discards unapplied changes on Escape and falls back on invalid stored data', async () => {
    window.localStorage.setItem(storageKey, 'invalid json');
    const { user } = render(renderSearch());
    await user.click(screen.getByRole('button', { name: 'Search…' }));
    const trigger = screen.getByRole('button', { name: 'All products' });
    await user.click(trigger);
    await user.click(screen.getByRole('checkbox', { name: 'Material UI' }));
    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).to.have.attribute('aria-expanded', 'false');
    await user.click(trigger);
    expect(screen.getByRole('checkbox', { name: 'Material UI' })).to.have.property(
      'checked',
      false,
    );
  });
});
