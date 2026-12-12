import * as url from 'url';
import * as path from 'path';
import * as fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { describe, test as base, afterAll } from 'vitest';
import { recordA11y, WCAG_TAGS, GLOBAL_DISABLED_RULES } from './a11y/axe';
import { CSS_LAYOUT_SUITES, FOCUS_VISIBLE_TARGETS } from './a11y/criteriaSuites';
import {
  A11Y_RULES,
  DEFAULT_VIEWPORT,
  SCREENSHOT_RULES,
  getConfig,
  getMinReactMajor,
  parseRoute,
} from './demoMeta';
import { RECENT_SEARCHES, stubAlgoliaSearch, unstubAlgoliaSearch } from './algoliaSearchStub';
import { favoriteSearchesKey, QUERY, recentSearchesKey } from './docsearchFixtureData';

const currentDirectory = url.fileURLToPath(new URL('.', import.meta.url));
const AXE_SCRIPT = path.resolve(currentDirectory, '../../node_modules/axe-core/axe.min.js');

async function main() {
  const baseUrl = 'http://localhost:5001';
  const screenshotDir = path.resolve(currentDirectory, './screenshots/chrome');

  const browser = await chromium.launch({
    args: ['--font-render-hinting=none'],
    // New headless mode of the full Chromium build, so that only Playwright sends input.
    // Under xvfb, a headed browser also gets mouse moves from the X server pointer.
    channel: 'chromium',
    // Keep the scrollbars that Playwright hides in headless mode. They are part of the captures.
    ignoreDefaultArgs: ['--hide-scrollbars'],
  });

  /**
   * Builds a Playwright page wired up for regression testing: viewport,
   * reduced motion, image blocking, navigated to the dev fixture host with
   * fonts loaded and orientation pinned to portrait.
   *
   * @param {import('@playwright/test').Browser} _browser
   * @returns {Promise<import('@playwright/test').Page>}
   */
  async function newTestPage(_browser) {
    // Viewport is set per-acquisition in the `pooled` fixture (reset to
    // DEFAULT_VIEWPORT) and per-route in the screenshot loop, so it's not set
    // here. Default sizing reused from `vrtest`:
    // https://github.com/nathanmarks/vrtest/blob/1185b852a6c1813cedf5d81f6d6843d9a241c1ce/src/server/runner.js#L44
    const page = await _browser.newPage({
      reducedMotion: 'reduce',
      // Pin the timezone so the frozen `Date` (see `index.html`) renders the
      // same instant regardless of the CI machine's local timezone.
      timezoneId: 'UTC',
    });

    // Block images since they slow down tests (need download).
    // They're also most likely decorative for documentation demos
    await page.route(/./, async (route, request) => {
      const type = await request.resourceType();
      if (type === 'image') {
        route.abort();
      } else {
        route.continue();
      }
    });

    // Wait for all requests to finish. That covers the font stylesheet too --
    // `loadFonts` appends it during module evaluation -- so a stalled font host
    // fails here instead of hanging every test.
    await page.goto(`${baseUrl}#dev`, { waitUntil: 'networkidle0' });

    // Simulate portrait mode for date pickers.
    // See `useIsLandscape`.
    await page.evaluate(() => {
      Object.defineProperty(window.screen.orientation, 'angle', {
        get() {
          return 0;
        },
      });
    });

    return page;
  }

  const pool = createPagePool(() => newTestPage(browser));

  // prepare screenshots
  await fs.rm(screenshotDir, { recursive: true, force: true });
  await fs.mkdir(screenshotDir, { recursive: true });

  const probePage = await pool.acquire();
  // React renders the nav, so wait for it: `$$eval` returns [] when it is
  // missing, which registers zero route tests and still passes.
  await probePage.waitForSelector('#tests a', { state: 'attached' });
  let routes = await probePage.$$eval('#tests a', (links) => {
    return links.map((link) => link.href);
  });
  routes = routes.map((route) => route.replace(baseUrl, ''));
  const reactMajor = Number(
    (await probePage.evaluate(() => window.muiFixture.reactVersion)).split('.')[0],
  );
  pool.release(probePage);
  // Every test below skips the routes that this React version cannot render.
  const routesBelowReactFloor = routes.filter((route) => reactMajor < getMinReactMajor(route));
  routes = routes.filter((route) => !routesBelowReactFloor.includes(route));

  const test = base.extend({
    // eslint-disable-next-line no-empty-pattern
    pooled: async ({}, use) => {
      const page = await pool.acquire();
      // Reset per-acquisition state. Pages are pooled and reused, so a prior
      // test may have left a different viewport (route tests set per-route
      // widths below); start every test from the default so tests that don't
      // set their own viewport (the dedicated blocks at the bottom) are
      // deterministic.
      await page.setViewportSize(DEFAULT_VIEWPORT);
      await page.evaluate(() => {
        localStorage.clear();
      });
      try {
        // `use` here is the vitest fixture callback, not a React hook.
        // eslint-disable-next-line react-hooks/rules-of-hooks
        await use({ page });
      } finally {
        pool.release(page);
      }
    },
  });

  const axeSource = await fs.readFile(AXE_SCRIPT, 'utf8');

  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} route
   */
  async function renderFixture(page, route) {
    // Screenshots taken with fallback faces look like a repo-wide text rendering
    // change. Gate here so it happens before the fixture mounts -- components
    // that measure text at mount would otherwise bake in fallback metrics that
    // the later font swap does not recompute.
    await page.evaluate(() => window.muiFixture.fontsReady);

    await page.evaluate((_route) => {
      // Use client-side routing which is much faster than full page navigation via page.goto().
      window.muiFixture.navigate(`${_route}#no-dev`);

      // Playwright hides scrollbar when capturing a screenshot on an element or with fullPage: true.
      // When the body has a scrollbar, this causes a brief layout shift. Disable the body overflow
      // altogether to prevent this
      window.document.body.style.overflow = 'hidden';
    }, route);

    // Move cursor offscreen to not trigger unwanted hover effects.
    await page.mouse.move(0, 0);

    const testcase = await page.waitForSelector(
      `[data-testid="testcase"][data-testpath="${route}"]:not([aria-busy="true"])`,
    );

    // `aria-busy` covers fonts, not images. The route handler aborts every
    // image request, and components like Avatar only swap to their fallback
    // after the error event triggers a re-render -- strictly later than the
    // busy flip, so under CI contention the screenshot can catch the pending
    // <img>: blank where every baseline has the settled fallback. Wait for
    // each image to settle, then two frames so React commits the swap the
    // load/error event scheduled.
    await testcase.evaluate(async (element) => {
      await Promise.all(
        Array.from(element.querySelectorAll('img'), (img) => {
          if (img.complete) {
            return undefined;
          }
          return new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
          });
        }),
      );
      await new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      });
    });

    return testcase;
  }

  async function takeScreenshot(page, { testcase, route }) {
    const screenshotPath = path.resolve(screenshotDir, `.${route}.png`);
    await fs.mkdir(path.dirname(screenshotPath), { recursive: true });

    const explicitScreenshotTarget = await page.$('[data-testid="screenshot-target"]');
    const screenshotTarget = explicitScreenshotTarget || testcase;

    await screenshotTarget.screenshot({
      path: screenshotPath,
      type: 'png',
      animations: 'disabled',
    });
  }

  describe('visual regressions', () => {
    afterAll(async () => {
      await pool.closeAll();
      await browser.close();
    });

    test('updates devtools visibility after router and hash navigation', async ({ pooled }) => {
      const { page } = pooled;
      await page.evaluate(() => {
        window.location.hash = '#dev';
      });
      await page.waitForSelector('#tests', { state: 'attached' });

      await renderFixture(page, '/regression-Rating/FocusVisibleRating');
      await page.waitForSelector('#tests', { state: 'detached' });

      await page.evaluate(() => {
        window.location.hash = '#dev';
      });
      await page.waitForSelector('#tests', { state: 'attached' });
      await page.getByRole('link', { name: 'Hide devtools' }).click();
      await page.waitForSelector('#tests', { state: 'detached' });
    });

    describe.concurrent('routes', () => {
      routes.forEach((route) => {
        const parsed = parseRoute(route);
        const screenshotRule = parsed ? getConfig(SCREENSHOT_RULES, parsed.path) : undefined;
        const a11yRule = parsed ? getConfig(A11Y_RULES, parsed.path) : undefined;
        const runScreenshot = parsed ? (screenshotRule?.enabled ?? true) : true;
        const runA11y = a11yRule?.enabled === true;
        if (!runScreenshot && !runA11y) {
          return;
        }

        let action;
        if (runA11y && runScreenshot) {
          action = 'creates screenshots and runs a11y on';
        } else if (runA11y) {
          action = 'runs a11y on';
        } else {
          action = 'creates screenshots of';
        }

        test(
          `${action} ${route}`,
          { timeout: process.env.PWDEBUG ? 0 : undefined },
          async ({ pooled, task }) => {
            const { page } = pooled;
            // Apply the per-route viewport width before rendering so the
            // composite renders at its desktop breakpoint. Only the width
            // varies per rule (the screenshot captures the testcase element's
            // full height regardless); the height stays at the default. The
            // `pooled` fixture already reset the page to DEFAULT_VIEWPORT, so
            // only override when a rule actually sets a width — saves a CDP
            // round-trip on the vast majority of routes.
            if (typeof screenshotRule?.viewportWidth === 'number') {
              await page.setViewportSize({
                width: screenshotRule.viewportWidth,
                height: DEFAULT_VIEWPORT.height,
              });
            }
            const testcase = await renderFixture(page, route);

            // Scope the wait to the route's testcase element: pooled pages
            // keep the previous route's DOM around briefly, so a page-global
            // selector could match a leftover fixture instead of this one.
            if (screenshotRule?.waitForSelector) {
              await testcase.waitForSelector(screenshotRule.waitForSelector);
            }

            // Run axe before the screenshot (if any) so it observes the natural
            // DOM — Playwright's `animations: 'disabled'` injects inline
            // `!important` styles that otherwise perturb rule applicability.
            if (runA11y) {
              // Inject axe fresh each run — page.addScriptTag can leak between navigations.
              await page.evaluate(axeSource);
              const results = await page.evaluate(
                async ({ element, disabledRules, tags }) => {
                  window.axe.configure({
                    rules: disabledRules.map((id) => ({ id, enabled: false })),
                  });
                  return window.axe.run(element, {
                    runOnly: { type: 'tag', values: tags },
                  });
                },
                { element: testcase, disabledRules: GLOBAL_DISABLED_RULES, tags: WCAG_TAGS },
              );
              recordA11y({ task }, results, {
                slug: parsed.slug,
                demo: parsed.demo,
                assertions: a11yRule.assertions,
                skipAssertions: a11yRule.skipAssertions,
              });
            }

            if (runScreenshot) {
              await takeScreenshot(page, { testcase, route });
            }
          },
        );
      });

      // The a11y reporter keeps the committed results of these routes.
      routesBelowReactFloor.forEach((route) => {
        const parsed = parseRoute(route);
        if (parsed && getConfig(A11Y_RULES, parsed.path)?.enabled) {
          // eslint-disable-next-line vitest/no-disabled-tests -- The skip is permanent on this React version.
          test.skip(
            `runs a11y on ${route}`,
            { meta: { a11yKept: { slug: parsed.slug, demo: parsed.demo } } },
            () => {},
          );
        }
      });
    });

    describe('Rating', () => {
      test('should handle focus-visible correctly', async ({ pooled }) => {
        const { page } = pooled;
        const testcase = await renderFixture(page, '/regression-Rating/FocusVisibleRating');
        await startTabNavigationAt(testcase);
        await page.keyboard.press('Tab');
        await takeScreenshot(page, {
          testcase,
          route: '/regression-Rating/FocusVisibleRating2',
        });
        await page.keyboard.press('ArrowLeft');
        await takeScreenshot(page, {
          testcase,
          route: '/regression-Rating/FocusVisibleRating3',
        });
      });

      test('should handle focus-visible with precise ratings correctly', async ({ pooled }) => {
        const { page } = pooled;
        const testcase = await renderFixture(page, '/regression-Rating/PreciseFocusVisibleRating');
        await startTabNavigationAt(testcase);
        await page.keyboard.press('Tab');
        await takeScreenshot(page, {
          testcase,
          route: '/regression-Rating/PreciseFocusVisibleRating2',
        });
        await page.keyboard.press('ArrowRight');
        await takeScreenshot(page, {
          testcase,
          route: '/regression-Rating/PreciseFocusVisibleRating3',
        });
      });
    });

    describe.each(['SearchModal', 'SearchModalDark'])('AppSearch/%s', (fixture) => {
      // The route belongs in the name so the `-t` filter documented in
      // `AGENTS.md` reaches this test. Without it a scoped run refreshes only
      // the closed-button capture the route loop generates, and leaves the
      // three below stale.
      const route = `/regression-AppSearch/${fixture}`;
      test.runIf(routes.includes(route))(`should render ${route} correctly`, async ({ pooled }) => {
        const { page } = pooled;
        // Seed from here rather than from the fixture. The `pooled` fixture
        // clears storage on acquisition, and navigating to a route the pooled
        // page already rendered does not remount it, so a seed written on mount
        // would be gone by the time the modal reads it.
        await page.evaluate(
          ([key, favoriteKey, hits]) => {
            localStorage.setItem(key, JSON.stringify(hits));
            localStorage.setItem(favoriteKey, '[]');
          },
          [recentSearchesKey, favoriteSearchesKey, RECENT_SEARCHES],
        );
        await renderFixture(page, route);
        // The modal portals to `document.body`, so it lands outside the
        // testcase element and has to be screenshotted on its own.
        await page.getByRole('button', { name: /search/i }).click();
        const modal = await page.waitForSelector('.DocSearch-Modal');
        // `useLazyCSS` fetches the DocSearch stylesheet and injects it as a
        // `<style data-href>`. Without it the modal is unstyled.
        await page.waitForFunction(() =>
          Boolean(document.querySelector('style[data-href*="docsearch"]')),
        );
        // Neither of the waits above says anything about the two areas this
        // screenshot is for. The stylesheet request starts when `AppSearch`
        // mounts, well before the modal opens, so that wait can already be
        // satisfied. The stored searches arrive through autocomplete's async
        // source pipeline, and the custom start screen is portalled in from an
        // effect. Wait for one sentinel from each.
        await page.waitForSelector('.DocSearch-Modal .DocSearch-Hit');
        await page.waitForSelector('.DocSearch-Modal .DocSearch-NewStartScreenItem');
        // Rank `docsearch` below `mui`, the way the layer order that
        // `BrandingCssVarsProvider` declares does in the docs. Without it the
        // DocSearch stylesheet wins and none of the `AppSearch` overrides
        // apply. It has to happen here rather than in the fixture: a layer's
        // position is fixed by where it is first named, emotion prepends its
        // tags above everything in `<head>`, and it keeps doing so as
        // components mount — so the only stable point is once the modal has
        // finished rendering.
        //
        // It only inserts `docsearch`: `mui` already ranks first here, because
        // emotion prepends its tags above the bundle stylesheet and outranks the
        // order `global.css` declares. Every other layer keeps its position.
        try {
          await page.evaluate(() => {
            const style = document.createElement('style');
            style.id = 'docsearch-layer-order';
            style.textContent = '@layer docsearch, mui;';
            document.head.prepend(style);
          });
          await takeScreenshot(page, {
            testcase: modal,
            route: `/regression-AppSearch/${fixture}Open`,
          });

          // The results screen carries the markup the start screen never shows:
          // highlighted matches, breadcrumbs, and the tree connector between a
          // section and its children.
          await stubAlgoliaSearch(page);
          await page.locator('.DocSearch-Input').fill(QUERY);
          await page.waitForSelector('.DocSearch-Hit mark');
          await takeScreenshot(page, {
            testcase: modal,
            route: `/regression-AppSearch/${fixture}Results`,
          });

          // Below 768px DocSearch lets the hit title and path wrap. Cropping to
          // the modal does not reach that rule -- media queries read the
          // viewport -- so the width has to change. 767px keeps the modal at
          // the same width our `max-width` override gives it on desktop, which
          // leaves the typography as the only thing that differs. The `pooled`
          // fixture resets the viewport on acquisition, so this does not leak.
          await page.setViewportSize({ width: 767, height: DEFAULT_VIEWPORT.height });
          await page.waitForFunction(() => window.matchMedia('(max-width: 768px)').matches);
          await takeScreenshot(page, {
            testcase: modal,
            route: `/regression-AppSearch/${fixture}ResultsNarrow`,
          });
        } finally {
          // Pages are pooled and only the viewport and storage are reset between
          // tests, so undo the rest ourselves. The layer declaration is inert for
          // fixtures that put nothing in `docsearch`, but leaving it behind makes
          // their layer order depend on which test ran first.
          await unstubAlgoliaSearch(page);
          await page.evaluate(() => {
            document.getElementById('docsearch-layer-order')?.remove();
          });
        }
      });
    });

    describe('Autocomplete', () => {
      test('should not close immediately when textbox expands', async ({ pooled }) => {
        const { page } = pooled;
        const testcase = await renderFixture(
          page,
          '/regression-Autocomplete/TextboxExpandsOnListboxOpen',
        );
        await page.getByRole('combobox').click();
        await page.waitForTimeout(10);
        await takeScreenshot(page, {
          testcase,
          route: '/regression-Autocomplete/TextboxExpandsOnListboxOpen2',
        });
      });

      test.skipIf(reactMajor < getMinReactMajor('/regression-Autocomplete/Virtualize'))(
        'should style virtualized listbox correctly',
        async ({ pooled }) => {
          const { page } = pooled;
          const testcase = await renderFixture(page, '/regression-Autocomplete/Virtualize');
          await page.getByRole('combobox').click();
          await takeScreenshot(page, { testcase, route: '/regression-Autocomplete/Virtualize2' });
          await page.hover('[role="option"]');
          await takeScreenshot(page, { testcase, route: '/regression-Autocomplete/Virtualize3' });
          await page.click('[role="option"]');
          await takeScreenshot(page, { testcase, route: '/regression-Autocomplete/Virtualize4' });
        },
      );
    });

    describe('Switch', () => {
      test('should render standard variant correctly in forced-colors mode', async ({ pooled }) => {
        const { page } = pooled;
        await page.emulateMedia({ forcedColors: 'active' });
        try {
          const testcase = await renderFixture(page, '/regression-Switch/SimpleSwitch');
          await takeScreenshot(page, {
            testcase,
            route: '/regression-Switch/SimpleSwitchForcedColors',
          });
        } finally {
          await page.emulateMedia({ forcedColors: 'none' });
        }
      });
    });

    describe('theme.focusVisible ring', () => {
      // The FocusVisible fixtures render already focus-visible, so the standard screenshot loop
      // above captures the ring. Only the forced-colors variant needs Playwright here.
      test('keeps the outline ring visible in forced-colors mode', async ({ pooled }) => {
        const { page } = pooled;
        await page.emulateMedia({ forcedColors: 'active' });
        try {
          const testcase = await renderFixture(page, '/regression-FocusVisible/InsetControls');
          await takeScreenshot(page, {
            testcase,
            route: '/regression-FocusVisible/InsetControlsForcedColors',
          });
        } finally {
          await page.emulateMedia({ forcedColors: 'none' });
        }
      });
    });

    describe('TextField', () => {
      test('should render standard variant correctly in forced-colors mode', async ({ pooled }) => {
        const { page } = pooled;
        await page.emulateMedia({ forcedColors: 'active' });
        try {
          const testcase = await renderFixture(page, '/regression-TextField/StandardTextField');
          await takeScreenshot(page, {
            testcase,
            route: '/regression-TextField/StandardTextFieldForcedColors',
          });
        } finally {
          await page.emulateMedia({ forcedColors: 'none' });
        }
      });
    });

    describe('Textarea', () => {
      test('should keep input caret position at the end when adding a newline', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/regression-Textarea/TextareaAutosize');
        await page.getByTestId('input').focus();

        const textWithEndline = `abc def abc def abc def\n`;
        await page.evaluate((text) => {
          navigator.clipboard.writeText(text);
        }, textWithEndline);

        const pasteCommand = process.platform === 'darwin' ? 'Meta+V' : 'Control+V';

        await page.keyboard.press(pasteCommand);
        await page.keyboard.press(pasteCommand);
        await page.keyboard.press(pasteCommand);

        await page.evaluate(() => {
          const textarea = document.querySelector('textarea');
          if (textarea.selectionStart !== textarea.value.length) {
            throw new Error('The caret is not at the end of the textarea');
          }
        });
      });
    });
    describe.runIf(routes.includes('/a11y-dialogs/DialogA11yOpen'))('Dialog', () => {
      const focusedElement = (page) =>
        page.evaluate(() => {
          const element = document.activeElement;
          return element.getAttribute('role') ?? element.textContent;
        });
      const focusDialog = (page) => page.locator('[role="dialog"]').focus();

      // The same checks as the unit tests in Modal.test.js and Dialog.test.js, with real key presses.
      test('2.1.2 No Keyboard Trap, 2.4.3 Focus Order: focus moves into the dialog, stays in it, and goes back to the trigger', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/a11y-dialogs/DialogA11yInteraction');
        const expectFocus = async (expected, step) => {
          const actual = await focusedElement(page);
          if (actual !== expected) {
            throw new Error(`After ${step}, the focus is on "${actual}", not on "${expected}"`);
          }
        };

        await page.getByRole('button', { name: 'Delete project' }).focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('[role="dialog"]');
        await expectFocus('dialog', 'Enter on the trigger');

        const steps = [
          ['Tab', 'Cancel'],
          ['Tab', 'Delete'],
          ['Tab', 'Cancel'],
          ['Shift+Tab', 'Delete'],
          ['Shift+Tab', 'Cancel'],
          ['Shift+Tab', 'Delete'],
        ];
        for (const [key, expected] of steps) {
          // eslint-disable-next-line no-await-in-loop
          await page.keyboard.press(key);
          // eslint-disable-next-line no-await-in-loop
          await expectFocus(expected, key);
        }

        await page.keyboard.press('Escape');
        await page.waitForSelector('[role="dialog"]', { state: 'detached' });
        await expectFocus('Delete project', 'Escape');
      });

      test('2.4.11 Focus Not Obscured (Minimum): the title and the actions do not cover a focused link in scrolling content', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/a11y-dialogs/DialogA11yScroll');
        await focusDialog(page);
        let scrolled = false;
        for (let section = 1; section <= 12; section += 1) {
          // eslint-disable-next-line no-await-in-loop
          await page.keyboard.press('Tab');
          // eslint-disable-next-line no-await-in-loop
          const result = await page.evaluate(() => {
            const content = document.querySelector('.MuiDialogContent-root');
            const contentBox = content.getBoundingClientRect();
            const focusBox = document.activeElement.getBoundingClientRect();
            return {
              text: document.activeElement.textContent,
              scrollTop: content.scrollTop,
              visible: focusBox.top >= contentBox.top && focusBox.bottom <= contentBox.bottom,
            };
          });
          if (result.text !== `Read section ${section}`) {
            throw new Error(`Tab ${section} moved the focus to "${result.text}"`);
          }
          if (!result.visible) {
            throw new Error(`The link "${result.text}" has focus, but it is not fully visible`);
          }
          scrolled = scrolled || result.scrollTop > 0;
        }
        if (!scrolled) {
          throw new Error('DialogA11yScroll no longer scrolls; add content to the fixture');
        }
      });

      // The layout suite measures the page, and a Dialog has a fixed position.
      // So this test measures the Dialog itself.
      test('1.4.10 Reflow: at 320 CSS px, the dialog fits in the viewport and scrolls vertically only', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await page.setViewportSize({ width: 320, height: 512 });
        try {
          for (const name of ['DialogA11yOpen', 'DialogA11yFullScreen', 'DialogA11yScroll']) {
            // eslint-disable-next-line no-await-in-loop
            await renderFixture(page, `/a11y-dialogs/${name}`);
            // eslint-disable-next-line no-await-in-loop
            const problems = await page.evaluate(() => {
              const found = [];
              const paper = document.querySelector('.MuiDialog-paper').getBoundingClientRect();
              if (paper.left < 0 || paper.right > window.innerWidth) {
                found.push(`the paper spans ${paper.left}px to ${paper.right}px`);
              }
              ['.MuiDialog-container', '.MuiDialog-paper', '.MuiDialogContent-root'].forEach(
                (selector) => {
                  const node = document.querySelector(selector);
                  if (node.scrollWidth > node.clientWidth + 1) {
                    found.push(`${selector} scrolls horizontally`);
                  }
                },
              );
              return found;
            });
            if (problems.length > 0) {
              throw new Error(`${name} at 320 CSS px: ${problems.join('; ')}`);
            }
          }
        } finally {
          await page.setViewportSize(DEFAULT_VIEWPORT);
        }
      });

      // The browser decides which element gets the click when the press and the release are
      // on different elements, so this check needs a real pointer. The last step is a
      // tripwire for the 2.5.2 gap. When it fails, a release on the dialog cancels a press
      // on the backdrop: update Dialog/accessibility.md and knownGaps.json.
      test('2.5.2 Pointer Cancellation: a press in the dialog that ends on the backdrop keeps the dialog open, and the opposite drag closes it (known gap)', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/a11y-dialogs/DialogA11yInteraction');
        await page.getByRole('button', { name: 'Delete project' }).click();
        const dialog = page.locator('[role="dialog"]');
        await dialog.waitFor();
        const box = await dialog.boundingBox();
        const inDialog = { x: box.x + box.width / 2, y: box.y + 20 };
        const onBackdrop = { x: 10, y: 10 };
        const drag = async (from, to) => {
          // A drag selects text. On Linux, the next press then starts a native drag of that
          // selection, and the browser sends no click. Clear the selection first.
          await page.evaluate(() => window.getSelection().removeAllRanges());
          await page.mouse.move(from.x, from.y);
          await page.mouse.down();
          await page.mouse.move(to.x, to.y, { steps: 5 });
          await page.mouse.up();
        };

        try {
          await drag(inDialog, onBackdrop);
          // Wait longer than the exit transition.
          await page.waitForTimeout(400);
          if ((await dialog.count()) === 0) {
            throw new Error('A press in the dialog that ended on the backdrop closed the dialog');
          }

          await drag(onBackdrop, inDialog);
          await dialog.waitFor({ state: 'detached' });
        } finally {
          await page.mouse.move(0, 0);
          await page.evaluate(() => window.getSelection().removeAllRanges());
        }
      });

      // A tripwire for the 2.1.1 Keyboard gap. With `scroll="paper"`, DialogContent is the
      // scroll container, and it is not focusable. When this fails, the keyboard can scroll
      // the content: update Dialog/accessibility.md and knownGaps.json.
      test('known gap: the keyboard does not scroll text-only content with scroll="paper"', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/a11y-dialogs/DialogA11yScrollText');
        const content = () =>
          page.evaluate(() => {
            const node = document.querySelector('.MuiDialogContent-root');
            return { scrollTop: node.scrollTop, overflows: node.scrollHeight > node.clientHeight };
          });
        if (!(await content()).overflows) {
          throw new Error('DialogA11yScrollText no longer scrolls; add content to the fixture');
        }
        await focusDialog(page);
        // Try the keys from the dialog, then from the first tab stop.
        for (const key of ['ArrowDown', 'PageDown', 'Tab', 'ArrowDown', 'PageDown']) {
          // eslint-disable-next-line no-await-in-loop
          await page.keyboard.press(key);
        }
        await page.waitForTimeout(200);
        if ((await content()).scrollTop !== 0) {
          throw new Error('The keyboard scrolled the DialogContent; the gap may be fixed');
        }
      });

      test('2.1.1 Keyboard: the keyboard scrolls text-only content with scroll="body"', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/a11y-dialogs/DialogA11yScrollBody');
        await focusDialog(page);
        await page.keyboard.press('PageDown');
        await page.waitForFunction(
          () => document.querySelector('.MuiDialog-container').scrollTop > 0,
        );
      });
    });

    describe('Chip', () => {
      // A tripwire for the 1.4.4 Resize Text, 1.4.10 Reflow, and
      // 1.4.12 gaps: the label does not wrap, so text that fits ends with an ellipsis. When
      // this fails, Chip wraps its label: update Chip/accessibility.md and knownGaps.json.
      const ROUTE = '/a11y-chips/ChipA11yLongLabel';
      const truncated = (page, index) =>
        page.evaluate((i) => {
          const label = document.querySelectorAll('.MuiChip-label')[i];
          return label.scrollWidth > label.clientWidth + 1;
        }, index);
      const whiteSpace = (page, index) =>
        page.evaluate(
          (i) => getComputedStyle(document.querySelectorAll('.MuiChip-label')[i]).whiteSpace,
          index,
        );

      test('known gap: a label that fits at 100% is truncated at 200% text-only resize and with WCAG text spacing', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, ROUTE);
        if (await truncated(page, 0)) {
          throw new Error('ChipA11yLongLabel no longer fits at 100%; pick a shorter label');
        }
        // The spacing step has about 5 px of margin, so also pin the cause: the label does not wrap.
        if ((await whiteSpace(page, 0)) !== 'nowrap') {
          throw new Error('Chip label can wrap now; the gap may be fixed');
        }
        for (const css of [
          'html { font-size: 200% !important; }',
          '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
        ]) {
          // eslint-disable-next-line no-await-in-loop
          const style = await page.addStyleTag({ content: css });
          // Remove the style also when the check throws. The page is pooled, and
          // the style would change the tests that use the page later.
          try {
            // eslint-disable-next-line no-await-in-loop
            if (!(await truncated(page, 0))) {
              throw new Error(`Chip label no longer truncates with ${css}; the gap may be fixed`);
            }
          } finally {
            // eslint-disable-next-line no-await-in-loop
            await style.evaluate((node) => node.remove());
          }
        }
      });

      test('known gap: 200% page zoom from 640 to 320 CSS px truncates a long label', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await page.setViewportSize({ width: 640, height: 1024 });
        try {
          await renderFixture(page, ROUTE);
          if (await truncated(page, 1)) {
            throw new Error('ChipA11yLongLabel no longer fits at 640 CSS px');
          }
          await page.setViewportSize({ width: 320, height: 512 });
          if (!(await truncated(page, 1))) {
            throw new Error('Chip label no longer truncates at 320 CSS px; the gap may be fixed');
          }
          if (await truncated(page, 2)) {
            throw new Error('The multiline Chip workaround clips the label at 320 CSS px');
          }
        } finally {
          await page.setViewportSize(DEFAULT_VIEWPORT);
        }
      });
    });

    describe('Avatar', () => {
      // Deterministic clip check for 1.4.12 Text Spacing, which axe cannot cover.
      // Renders `LetterAvatars` and targets the two-character ("OP") avatar,
      // whose fixed 40px box with `overflow: hidden` is the only clipping risk.
      test('1.4.12 Text Spacing: initials stay visible under the WCAG overrides', async ({
        pooled,
      }) => {
        const { page } = pooled;
        await renderFixture(page, '/docs-components-avatars/LetterAvatars');
        const clipped = await page.evaluate(() => {
          const style = document.createElement('style');
          style.textContent =
            '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }';
          document.head.appendChild(style);
          const avatar = Array.from(document.querySelectorAll('.MuiAvatar-root')).find(
            (node) => node.textContent === 'OP',
          );
          if (!avatar) {
            throw new Error('LetterAvatars no longer renders an "OP" avatar');
          }
          const range = document.createRange();
          range.selectNodeContents(avatar);
          const text = range.getBoundingClientRect();
          const box = avatar.getBoundingClientRect();
          style.remove();
          return (
            text.left < box.left - 0.5 ||
            text.right > box.right + 0.5 ||
            text.top < box.top - 0.5 ||
            text.bottom > box.bottom + 0.5
          );
        });
        if (clipped) {
          throw new Error('Avatar initials are clipped under WCAG text-spacing overrides');
        }
      });
    });

    registerCssLayoutSuites({ test, renderFixture, routes });
    registerFocusVisibleSuites({ test, renderFixture, routes });
  });
}

/**
 * Registers the CSS-dependent WCAG criteria that axe cannot cover: they need a
 * real layout at a real viewport. Kept out of `main` so the suite can be
 * introduced independently of the harness it runs on.
 */
function registerCssLayoutSuites({ test, renderFixture, routes }) {
  /**
   * Reports the document's horizontal overflow after applying `css`, plus any
   * element whose own content escapes its box: `clipped` when the box hides its
   * overflow, `spilled` when it does not. These are the failure modes the
   * reflow, resize-text, and text-spacing criteria care about.
   */
  async function measureOverflow(page, css) {
    return page.evaluate((styleText) => {
      const style = document.createElement('style');
      style.textContent = styleText;
      document.head.appendChild(style);

      // Force layout before measuring.
      void document.documentElement.offsetHeight;

      const root = document.documentElement;
      const horizontalOverflow = root.scrollWidth - root.clientWidth;

      const escapes = (text, box) =>
        text.left < box.left - 0.5 ||
        text.right > box.right + 0.5 ||
        text.top < box.top - 0.5 ||
        text.bottom > box.bottom + 0.5;
      const hidesOverflow = (node) => {
        const { overflowX, overflowY } = window.getComputedStyle(node);
        return overflowX === 'hidden' || overflowY === 'hidden';
      };

      // These criteria are about losing *text*, so only elements that actually
      // render text count.
      const withText = Array.from(document.querySelectorAll('[class*="Mui"]')).filter((node) => {
        const { visibility, display } = window.getComputedStyle(node);
        // Deliberately hidden content — a collapsed Accordion panel — is not
        // clipped content: these criteria are about what is on screen.
        if (visibility === 'hidden' || display === 'none') {
          return false;
        }
        const box = node.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) {
          return false;
        }
        return node.textContent.trim() !== '';
      });

      // Measuring the text range rather than scrollWidth avoids flagging boxes
      // that deliberately clip decoration — a Switch root clipping its ripple
      // loses no content.
      const clipped = withText
        .filter(hidesOverflow)
        .filter((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return escapes(range.getBoundingClientRect(), node.getBoundingClientRect());
        })
        .map((node) => node.getAttribute('class'));

      // A box that shows its overflow hides no text, but text that leaves a
      // fixed-size box can land on a background that makes it unreadable — a
      // wrapped label above and below an extended Fab. Only the text nodes of
      // the element itself count: a positioned child, such as a floating label,
      // is outside its parent by design.
      //
      // The range measures line boxes, which are taller than the glyphs. One
      // line can thus be taller than a small fixed box while its glyphs stay
      // inside, such as the count in a Badge at a 200% text size. So above and
      // below the box, only text that wraps counts. To the left and right, any
      // text counts.
      const spilled = withText
        .filter((node) => !hidesOverflow(node))
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return Array.from(node.childNodes).some((child) => {
            if (child.nodeType !== Node.TEXT_NODE || child.textContent.trim() === '') {
              return false;
            }
            const range = document.createRange();
            range.selectNodeContents(child);
            const text = range.getBoundingClientRect();
            if (text.left < box.left - 0.5 || text.right > box.right + 0.5) {
              return true;
            }
            const lineTops = new Set(
              Array.from(range.getClientRects(), (line) => Math.round(line.top)),
            );
            return lineTops.size > 1 && escapes(text, box);
          });
        })
        .map((node) => node.getAttribute('class'));

      style.remove();
      return { horizontalOverflow, clipped: clipped.slice(0, 3), spilled: spilled.slice(0, 3) };
    }, css);
  }

  const TEXT_SPACING_CSS =
    '* { line-height: 1.5 !important; letter-spacing: 0.12em !important;' +
    ' word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

  CSS_LAYOUT_SUITES.forEach(({ component, route, skipCriteria = [], textOnlyResize = true }) => {
    // A slug only enters the demo bundle once its component is enrolled, so skip
    // entries this build doesn't contain rather than waiting for a fixture that
    // was never bundled. `routes` also leaves out routes below their React floor.
    if (!routes.includes(route)) {
      // The slug enters the bundle only when its component enrolls (see fixtures.js).
      describe(`${component} layout criteria`, () => {
        test.skip(`route not bundled or below its React floor: ${route}`, () => {});
      });
      return;
    }
    const covers = (criterion) => !skipCriteria.includes(criterion);

    describe(`${component} layout criteria`, () => {
      test.runIf(covers('1.4.10'))(
        '1.4.10 Reflow: no horizontal scrolling at 320 CSS pixels',
        async ({ pooled }) => {
          const { page } = pooled;
          await page.setViewportSize({ width: 320, height: 512 });
          try {
            await renderFixture(page, route);
            const { horizontalOverflow } = await measureOverflow(page, '');
            if (horizontalOverflow > 1) {
              throw new Error(
                `${component} overflows horizontally by ${horizontalOverflow}px at 320px wide`,
              );
            }
          } finally {
            await page.setViewportSize(DEFAULT_VIEWPORT);
          }
        },
      );

      // 200% page zoom halves the CSS viewport. It decides the 1.4.4 rating
      // (WCAG technique G142). The text-only check below is stricter.
      // 320 CSS px is 200% zoom from 640 px, so content lost at the 1.4.10 width also fails 1.4.4.
      test.runIf(covers('1.4.4'))(
        '1.4.4 Resize Text: content survives 200% page zoom',
        async ({ pooled }) => {
          const { page } = pooled;
          await page.setViewportSize({
            width: DEFAULT_VIEWPORT.width / 2,
            height: DEFAULT_VIEWPORT.height / 2,
          });
          try {
            await renderFixture(page, route);
            const { horizontalOverflow, clipped, spilled } = await measureOverflow(page, '');
            if (horizontalOverflow > 1) {
              throw new Error(
                `${component} overflows horizontally by ${horizontalOverflow}px at 200% page zoom`,
              );
            }
            if (clipped.length > 0) {
              throw new Error(
                `${component} clips its own content at 200% page zoom: ${clipped.join(', ')}`,
              );
            }
            if (spilled.length > 0) {
              throw new Error(
                `${component} text spills out of its box at 200% page zoom: ${spilled.join(', ')}`,
              );
            }
          } finally {
            await page.setViewportSize(DEFAULT_VIEWPORT);
          }
        },
      );

      test.runIf(covers('1.4.4') && textOnlyResize)(
        '1.4.4 Resize Text: content survives a 200% text-only resize',
        async ({ pooled }) => {
          const { page } = pooled;
          await renderFixture(page, route);
          const { horizontalOverflow, clipped, spilled } = await measureOverflow(
            page,
            'html { font-size: 200% !important; }',
          );
          if (horizontalOverflow > 1) {
            throw new Error(
              `${component} overflows horizontally by ${horizontalOverflow}px at 200% text size`,
            );
          }
          if (clipped.length > 0) {
            throw new Error(`${component} clips its own content at 200%: ${clipped.join(', ')}`);
          }
          if (spilled.length > 0) {
            throw new Error(
              `${component} text spills out of its box at 200%: ${spilled.join(', ')}`,
            );
          }
        },
      );

      test.runIf(covers('1.4.12'))(
        '1.4.12 Text Spacing: content survives the WCAG spacing overrides',
        async ({ pooled }) => {
          const { page } = pooled;
          await renderFixture(page, route);
          const { horizontalOverflow, clipped, spilled } = await measureOverflow(
            page,
            TEXT_SPACING_CSS,
          );
          if (horizontalOverflow > 1) {
            throw new Error(
              `${component} overflows horizontally by ${horizontalOverflow}px under the` +
                ' WCAG text-spacing overrides',
            );
          }
          if (clipped.length > 0) {
            throw new Error(
              `${component} clips its own content under the WCAG text-spacing overrides:` +
                ` ${clipped.join(', ')}`,
            );
          }
          if (spilled.length > 0) {
            throw new Error(
              `${component} text spills out of its box under the WCAG text-spacing overrides:` +
                ` ${spilled.join(', ')}`,
            );
          }
        },
      );
    });
  });

  // A tripwire for the Fab 1.4.4, 1.4.10, and 1.4.12 gap, and the proof that `spilled`
  // sees a label that leaves a fixed-height box. The fixture applies the WCAG
  // text spacing and the 200% text size itself. When this fails, the extended Fab
  // grows with its label: update Fab/accessibility.md and knownGaps.json.
  const FAB_LONG_LABEL_ROUTE = '/a11y-floating-action-button/FabA11yLongLabel';
  describe.runIf(routes.includes(FAB_LONG_LABEL_ROUTE))('Fab long label', () => {
    test('known gap: a label that wraps spills out of the extended Fab', async ({ pooled }) => {
      const { page } = pooled;
      await renderFixture(page, FAB_LONG_LABEL_ROUTE);
      const { spilled } = await measureOverflow(page, '');
      if (!spilled.some((className) => className.includes('MuiFab-root'))) {
        throw new Error('No label spills out of a Fab in FabA11yLongLabel; the gap may be fixed');
      }
    });
  });
}

/**
 * Makes the next Tab move focus to the first tab stop in `elm`.
 *
 * Tab moves from the sequential focus navigation starting point, and pooled
 * pages keep it between tests along with the rest of the document. An earlier
 * test can leave it after the fixtures: the devtools test clicks "Hide
 * devtools", which is then removed, and the next Tab moves focus out of the
 * page. Focusing an element moves the starting point to it, so focus `elm`
 * and blur it again. This also blurs whatever an earlier test left focused.
 *
 * @param {import('@playwright/test').ElementHandle} elm
 */
async function startTabNavigationAt(elm) {
  await elm.evaluate((element) => {
    element.setAttribute('tabindex', '-1');
    element.focus({ preventScroll: true });
    element.blur();
    element.removeAttribute('tabindex');
  });
}

/**
 * Registers 2.4.7 Focus Visible, which axe has no rule for and jsdom cannot
 * answer: several components carry a `skipIf(isJsdom())` unit test for it that
 * therefore never runs.
 *
 * The check is a pixel comparison rather than a computed-style diff because
 * MUI's focus indicator is usually the ripple — a child element that appears in
 * the DOM. Diffing styles on the control itself would miss it entirely.
 *
 * The `KeyboardRing` fixture repeats the check with `focusVisible: true` and
 * the ripple disabled. There the outline ring is the only possible pixel
 * change, so the themed variant asserts the ring itself.
 */
function registerFocusVisibleSuites({ test, renderFixture, routes }) {
  // TextField is absent: it has no ring, and the demo suite above already
  // covers its border-change indicator. Every Button variant is a target: the
  // fixture suppresses the contained focus shadow, so each variant passes only
  // through the ring.
  const RING_ROUTE = '/regression-FocusVisible/KeyboardRing';
  const FOCUS_RING_TARGETS = [
    { component: 'AccordionSummary', route: RING_ROUTE, selector: '.MuiAccordionSummary-root' },
    { component: 'Button (text)', route: RING_ROUTE, selector: '.MuiButton-text' },
    { component: 'Button (outlined)', route: RING_ROUTE, selector: '.MuiButton-outlined' },
    { component: 'Button (contained)', route: RING_ROUTE, selector: '.MuiButton-contained' },
    { component: 'Fab', route: RING_ROUTE, selector: '.MuiFab-root' },
    { component: 'Checkbox', route: RING_ROUTE, selector: '.MuiCheckbox-root' },
    { component: 'Chip', route: RING_ROUTE, selector: '.MuiChip-clickable' },
    { component: 'IconButton', route: RING_ROUTE, selector: '.MuiIconButton-root' },
    { component: 'Radio', route: RING_ROUTE, selector: '.MuiRadio-root' },
    { component: 'Switch', route: RING_ROUTE, selector: '.MuiSwitch-root' },
    { component: 'ToggleButton', route: RING_ROUTE, selector: '.MuiToggleButton-root' },
  ];

  /** An outline or ring can paint outside the control, so capture a padded box. */
  const PADDING = 8;

  async function shotAround(page, handle) {
    const box = await handle.boundingBox();
    return page.screenshot({
      animations: 'disabled',
      clip: {
        x: Math.max(0, box.x - PADDING),
        y: Math.max(0, box.y - PADDING),
        width: box.width + PADDING * 2,
        height: box.height + PADDING * 2,
      },
    });
  }

  /** Tab until the target (or something inside it) holds focus. */
  async function tabTo(page, selector, maxTabs) {
    for (let attempt = 0; attempt < maxTabs; attempt += 1) {
      // eslint-disable-next-line no-await-in-loop
      await page.keyboard.press('Tab');
      // eslint-disable-next-line no-await-in-loop
      const reached = await page.evaluate(
        (target) => document.activeElement?.closest(target) !== null,
        selector,
      );
      if (reached) {
        return true;
      }
    }
    return false;
  }

  function registerTarget({ component, route, selector }, title, maxTabs) {
    if (!routes.includes(route)) {
      return;
    }

    test(`${component} ${title}`, async ({ pooled }) => {
      const { page } = pooled;
      const testcase = await renderFixture(page, route);
      const handle = await testcase.$(selector);
      if (!handle) {
        throw new Error(`${component}: no element matched ${selector} on ${route}`);
      }

      await startTabNavigationAt(testcase);
      const unfocused = await shotAround(page, handle);
      if (!(await tabTo(page, selector, maxTabs))) {
        throw new Error(`${component}: could not reach ${selector} with the Tab key`);
      }
      const focused = await shotAround(page, handle);

      if (unfocused.equals(focused)) {
        throw new Error(
          `${component} looks identical focused and unfocused — no visible focus indicator`,
        );
      }
    });
  }

  FOCUS_VISIBLE_TARGETS.forEach((target) => {
    // Demo pages render tabbable elements this list does not know about, so
    // the tab budget is a fixed allowance.
    registerTarget(target, '2.4.7 Focus Visible: keyboard focus changes how the control looks', 12);
  });
  FOCUS_RING_TARGETS.forEach((target) => {
    // Every tab stop in the KeyboardRing fixture is a target, so the target
    // count bounds how far the target can sit from the start of the page.
    registerTarget(
      target,
      '2.4.7 Focus Visible: keyboard focus paints the theme.focusVisible ring',
      FOCUS_RING_TARGETS.length,
    );
  });
}

function createPagePool(factory) {
  const all = new Set();
  const available = [];

  return {
    async acquire() {
      const existing = available.shift();
      if (existing) {
        return existing;
      }
      const page = await factory();
      all.add(page);
      return page;
    },
    release(page) {
      available.push(page);
    },
    async closeAll() {
      const pages = Array.from(all);
      all.clear();
      available.length = 0;
      await Promise.all(pages.map((page) => page.close()));
    },
  };
}

await main();
