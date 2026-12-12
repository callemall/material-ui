---
title: 'RFC draft: Menu successor with submenu support'
description: A proposal for a Base UI-backed Menu successor, with submenu support and Material UI customization.
---

# RFC draft: Menu successor with submenu support

<p class="description">This is a draft for maintainer review, not an approved release plan. Please add review comments on this file.</p>

Suggested issue title: `[RFC] Menu: Base UI-based successor with submenu support`

The sections match `.github/ISSUE_TEMPLATE/3.rfc.yml`. Docs: [Menu v2](/material-ui/react-menu2/), [API reference](/material-ui/api/menu-2/), and [Upgrade to Menu v2](/material-ui/migration/upgrade-to-menu-v2/). Companion experiments: [playground](/experiments/menu2-playground/), [recipes](/experiments/menu2-recipes/).

## What's the problem?

Material UI's `Menu` does not support submenus. [#11723](https://github.com/mui/material-ui/issues/11723) tracks the request since 2018. The v0.x component had nested menus, but the v1 rewrite removed them.

The [Menubar docs](https://mui.com/material-ui/react-menubar/) show how to compose Base UI submenus. Users have asked for a packaged component instead ([#48336](https://github.com/mui/material-ui/issues/48336)). Copied examples and community packages do not provide a submenu API that Material UI maintains and tests.

We propose a Base UI-backed successor with Material visuals and full theme support. The current `Menu` stays stable. This integration also tests rules for future Material UI components built on Base UI; it does not commit every component to the same API shape.

## What are the requirements?

1. **Correct behavior at any nesting depth:** trigger semantics, RTL-aware arrow keys, Escape that closes one level, focus return to the parent item, and typeahead at each level ([Submenu](/material-ui/react-menu2/#submenu), [Accessibility](/material-ui/react-menu2/#accessibility)).
2. **Pointer support:** hover-open delays and safe diagonal travel from a trigger to its submenu ([Submenu](/material-ui/react-menu2/#submenu)).
3. **Positioning:** flip at boundaries, track the anchor, and limit the popup to the available space ([Positioned menu](/material-ui/react-menu2/#positioned-menu)).
4. **Material presentation and customization:** shared styles, `sx`, utility classes, root composition, slots, and theme `defaultProps`/`styleOverrides`/`variants`.
5. **Low cost for existing users:** preserve the classic API and behavior. Keep Base UI out of bundles that do not use the successor. Measure the classic subpath and barrel import costs separately ([Bundle cost](#bundle-cost)).
6. **Familiar API where possible:** document changed behavior and features with no direct replacement.
7. **Related menu features:** checkbox and radio items, labeled groups, and hover-open.
8. **Maintained behavior:** reuse Base UI's focus, dismissal, and positioning logic.
9. **Normal Material UI integration:** standard imports, tooling, theming, and tests. Users must not need a separate Base UI installation ([Why a new menu component](/material-ui/react-menu2/#why-a-new-menu-component)).

## What are our options?

### Option A: Add submenus to the existing Menu

We reject this option. Submenus need changes across the `Menu`, `Popover`, and `Modal` stack, or a separate behavior path in the existing API. This adds risk for existing users and duplicates the coordinated menu tree that Base UI already supplies. [Why it's a new component](/material-ui/migration/upgrade-to-menu-v2/#why-its-a-new-component) lists the stack problems and the three earlier attempts.

### Option B: Leave it as copy-paste docs code

Useful as an example, but not the end state. Users still own the integration, updates, tests, and theme contract.

### Option C: Wait for the next major

This delays the feature and API feedback. An unstable successor lets us test the proposal without replacing the current `Menu`.

### Option D: A successor built on Base UI, shipped as public unstable (proposed)

[Base UI Menu](https://base-ui.com/react/components/menu) supplies submenu navigation, hover intent, focus return, typeahead, and collision handling. Material UI supplies presentation, customization, and the public API. This reduces new behavior code, but does not remove integration work. We must test the composed result and document the differences.

## Proposed solution

Build on the [proof of concept](https://github.com/mui/material-ui/pull/48663) and [companion experiment](https://github.com/mui/material-ui/pull/48823).

Ship under `Unstable_` while the API settles, with one component per subpath ([Introduction](/material-ui/react-menu2/#introduction)). The classic `Menu` keeps its API ([Menu v2](/material-ui/react-menu2/)).

The team chose [explicit root, trigger, and popup components](#api-shape-explicit-root-trigger-and-popup) to separate behavior from the rendered surfaces. Detached triggers and horizontal `orientation` stay outside the initial release.

### Rules for Base UI-backed components (Menu is the first)

- **Customization:** use the `render` and slot contract of Menu2 ([Render and root slots](/material-ui/react-menu2/#render-and-root-slots)).
- **Slot handling:** use `useSlot` for item, group, label, and separator roots and the popup list. At Base UI render boundaries, reuse `appendOwnerState`, `resolveComponentProps`, and Material UI's `mergeSlotProps`. Use Base UI's `mergeProps` for behavioral props and compose refs. Keep adapters local until another integration needs them. They filter Material props from host elements, combine state classes, infer native buttons, and prevent duplicate keyboard activation.
- **Style reuse:** do not reuse code from the classic `Menu`, `MenuList`, or `MenuItem`. Copy their styles where Menu2 needs them. General components, such as `Paper`, `Divider`, and `ButtonBase`, stay. Menu2 renders no List components, so the List theme keys do not reach it ([Update the theme keys](/material-ui/migration/upgrade-to-menu-v2/#7-update-the-theme-keys)).
- **Composition:** build menus only from Menu2 parts. Compose other components through `render` on a part ([Introduction](/material-ui/react-menu2/#introduction)).
- **Presentation:** retain `disableGutters` and `divider`. Omit the visual-only `selected` prop; checkbox and radio items express checked state ([Update the items](/material-ui/migration/upgrade-to-menu-v2/#6-update-the-items)).
- **Density:** Menu2 has no dense mode ([Check the removed props](/material-ui/migration/upgrade-to-menu-v2/#9-check-the-removed-props)). `unstable_enhanceDensity` sizes the Menu2 items, indicators, group labels, and inset separators on its scale, with the item height and text start of the classic MenuItem.
- **Dependency:** make `@base-ui/react` a direct dependency of `@mui/material` (`^1.9.0`). Review version updates rather than auto-merge them. Test the upstream states that the integration uses, including checked indicators, starting and ending transitions, and resolved placement. Version 1.9.0 includes the menu tree fix and the transition state fix for retained menus, so Menu2 needs no local patch.
- **Theme state:** keep `Mui-*` classes and `ownerState` as the Material customization contract. Internal animation and placement styles can use Base UI attributes. [Render and root slots](/material-ui/react-menu2/#render-and-root-slots) lists the state that each callback receives.
- **API boundary:** explicitly pick the forwarded root, trigger, and positioner props. Review new upstream props and changes to exposed types; this is not complete type isolation. Keep Base UI's callback names and signatures: `onOpenChange(open, eventDetails)`, `onCheckedChange(checked, eventDetails)`, and `onValueChange(value, eventDetails)`.
- **Tooling and tests:** use API generation and `describeConformance` for rendered parts. Root components have behavior tests; popup conformance tests target the menu surface. Test behavior differences and the integration boundary as well as the individual parts.

### API shape: explicit root, trigger, and popup

`Menu2` and `Menu2Submenu` own behavior and render no element. Each contains an explicit trigger and popup. `Menu2Popup` and `Menu2SubmenuPopup` combine Portal, Positioner, Popup, Paper, Grow, and a list `div`. This exposes the composition boundary, and callers do not assemble each internal layer. [Introduction](/material-ui/react-menu2/#introduction) lists the parts.

`Menu2SubmenuTrigger` is a separate part, so one DOM node is never both an item and a submenu trigger. It costs one public component and theme key, but gives the trigger one behavioral owner. An alternative would make a generic item change its behavior by context; this proposal keeps that distinction explicit ([Submenu](/material-ui/react-menu2/#submenu)).

The [Customization](/material-ui/react-menu2/#customization) section of the Menu v2 page defines the customization contract. [Trigger](/material-ui/react-menu2/#trigger) and [Without a trigger](/material-ui/react-menu2/#without-a-trigger) cover the root trigger and the controlled pattern with an external anchor.

### Known issues

- **Containers inside clipping ancestors:** a `container` inside a positioned element that clips its overflow, such as the Dialog paper, clips the menu. Menu2 keeps the `absolute` default, because a fixed popup follows page scroll only through anchor tracking ([Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog)).
- **Scroll lock limits:** Menu2 uses the Modal scroll lock, so it has the limits of Dialog. It does not lock a page where `html` scrolls the viewport, and it can restore an old body overflow or padding at close; a separate change can fix both for every Modal. A Dialog with `disableScrollLock` blocks the lock of a menu above it and keeps the lock of a controlled menu below it until the Dialog closes; the open [PR #49915](https://github.com/mui/material-ui/pull/49915) fixes this case ([Backdrop](/material-ui/react-menu2/#backdrop)).
- **Menus outside a dialog:** a Dialog focus trap takes focus from a `Menu2Popup` outside the Dialog in the React tree, because Menu2 does not join the modal stack. The classic Menu joins it, so the `anchorEl` pattern with the menu outside the Dialog regresses. A separate change can add the open menu to the modal stack ([Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog)).
- **Retained menus in dialogs:** with the default portal container, a `keepMounted` `Menu2Popup` inside a kept-mounted Dialog can stay under `aria-hidden="true"`, because the Material modal manager hides it. Automatic integration is deferred ([Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog)).
- **Open menus after a nested dialog:** with the default portal container, an open `Menu2Popup` inside a Dialog keeps `aria-hidden="true"` after a nested Dialog closes. The Material modal manager hides the menu portal while the nested Dialog is open. The portal is outside the parent Dialog, so it stays hidden. The same modal stack change fixes this ([Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog)).
- **Tooltips on disabled items:** disabled items get no pointer events, so a Tooltip on a disabled item opens on keyboard focus only. After [PR #48613](https://github.com/mui/material-ui/pull/48613) merges, Menu2 items will set `focusableWhenDisabled`, and hover will open the Tooltip ([Item](/material-ui/react-menu2/#item)).
- **Trigger click on a modal menu:** the internal layer covers the trigger, so a second trigger click closes the menu with `outside-press`, not `trigger-press` as in Base UI ([Keep the menu open](/material-ui/react-menu2/#keep-the-menu-open)).
- **Popup owner state:** popup `slotProps` and theme callbacks get the requested `side` and `align`, not the values after a collision flip ([Render and root slots](/material-ui/react-menu2/#render-and-root-slots), [open question 1](#open-questions)).
- **Column offsets:** inset group labels, inset separators, and the checkbox and radio indicators use fixed offsets for the default 36px column. They do not follow a changed `startAdornment` width; a shared CSS variable can follow in a separate PR ([Shared theme styles](/material-ui/react-menu2/#shared-theme-styles)).
- **Base UI parts outside the API:** Menu2 does not expose the `Menu.Arrow` part, the filter parts (`Menu.FilterProvider` and `Menu.Input`), or the `onItemHighlighted` callback. It has no standalone list ([Static menu lists](/material-ui/migration/upgrade-to-menu-v2/#static-menu-lists)).
- **Focus guards:** while a menu is open, Base UI renders focus guards next to its trigger, and sibling selectors near the trigger can match them ([Trigger](/material-ui/react-menu2/#trigger)). An upstream discussion of guard placement remains separate work.

### Compatibility

Menu2 is not a drop-in replacement. The [upgrade guide](/material-ui/migration/upgrade-to-menu-v2/) maps the classic props, slots, and theme keys, and lists the [behavior changes](/material-ui/migration/upgrade-to-menu-v2/#behavior-changes) and the features with no direct replacement. [Why you should upgrade](/material-ui/migration/upgrade-to-menu-v2/#why-you-should-upgrade) lists what Menu2 adds.

### Decisions

These choices are proposed for maintainer review.

| Topic              | Decision and limit                                                                                                                                                                                                                                                                                                                              |
| :----------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Animation          | Grow by default. Base UI owns mounting and completion. Compatible transition components or CSS remain options ([Transitions](/material-ui/react-menu2/#transitions)).                                                                                                                                                                           |
| Ripple             | Keep ButtonBase as the default item root, not a nested interactive child. Forward `disableRipple` only when supplied, so theme defaults apply. Items set `defaultMuiPrevented`, which `useButtonBase` honors since [PR #49850](https://github.com/mui/material-ui/pull/49850), so Base UI alone owns Enter and Space activation.                |
| Elevation          | Keep the popup's `elevation` prop, default 8, with a root slot override ([Slots](/material-ui/react-menu2/#slots)).                                                                                                                                                                                                                             |
| Modality           | Menu2 passes `modal={false}` to Base UI and implements `modal` with Material UI parts: the Modal scroll lock through the shared `ModalManager` instance, so a menu and a Modal share one lock, and an internal click layer. Hover-opened menus and `modal={false}` have neither.                                                                |
| Backdrop           | No slot or theme key reaches the internal layer: `slots.backdrop: null` removes only the visual `backdrop` slot. That slot is click-through, and submenus have none. To let outside clicks through, use `modal={false}` ([Backdrop](/material-ui/react-menu2/#backdrop)).                                                                       |
| Imperative actions | Keep Base UI's `actionsRef`, which exposes `close()` and `unmount()`. There is no `action.updatePosition()` equivalent ([Update the positioning props](/material-ui/migration/upgrade-to-menu-v2/#4-update-the-positioning-props)).                                                                                                             |
| Theme and refs     | Trigger, item, group, label, and separator refs target `HTMLElement`; element-specific refs belong on their render elements. Popup refs target the `HTMLDivElement` surface. Behavioral roots have no DOM ref ([Slots](/material-ui/react-menu2/#slots)).                                                                                       |
| Item descriptions  | Use Material UI Tooltip for supplementary text or images, without links, buttons, or other controls ([Item](/material-ui/react-menu2/#item)). Preview Card is outside the initial release.                                                                                                                                                      |
| Context menu       | Menu2 doesn't support context menus, because they need their own accessibility behavior and touch long-press ([Context menus](/material-ui/migration/upgrade-to-menu-v2/#context-menus)).                                                                                                                                                       |
| Behavior defaults  | Keep Base UI behavior unless an integration requirement needs a change. Material UI adds start alignment, submenu offsets, and Grow. A submenu overlaps its parent by 4px and starts 8px above its trigger for the list padding. Collisions can change the resolved placement.                                                                  |
| Initial highlight  | Keep Base UI's pointer-open behavior, so no item is ready for an accidental Enter. This differs from the APG on purpose; the classic behavior needs a local focus override ([The initial highlight](/material-ui/migration/upgrade-to-menu-v2/#the-initial-highlight)).                                                                         |
| Open tint on close | An open submenu trigger gets the `action.hover` tint. Hover-driven closes clear the tint when exit starts; other closes keep it through exit, so no gap shows before focus returns. An internal ending state clears the tint when exit ends or the popup unmounts, with no timer or public API. `Mui-open` and `open` follow the logical state. |
| Focus outline      | With `theme.focusVisible`, the outline can follow the pointer after keyboard navigation: Base UI moves focus on hover, and the browser can keep `:focus-visible` (confirmed in Chromium). The classic Menu keeps the outline on the keyboard-selected item. Accept this difference; add no local focus override.                                |
| Item press focus   | An item press that closes the menu focuses the trigger at once, as in classic Menu. A Dialog that the item opens saves the trigger as its return target. A `finalFocus` on `Menu2Popup` other than `true` skips this ([Open a dialog](/material-ui/react-menu2/#open-a-dialog)).                                                                |
| Final focus target | A ref or function `finalFocus` and the item press focus apply only when focus is on the body or in the menu tree. In Base UI, `finalFocus` also takes focus from an outside element, such as a Dialog field.                                                                                                                                    |
| Forced colors      | `enhanceHighContrast` styles the Menu2 item parts, adornments, and indicators. Disabled cues take precedence over highlight styling.                                                                                                                                                                                                            |
| Item adornments    | Items take `startAdornment`, `endAdornment`, and `inset` in place of `ListItemIcon`, `ListItemText`, and a shortcut `Typography` child. `inset` is opt-in. The API takes priority over classic parity ([Update the items](/material-ui/migration/upgrade-to-menu-v2/#6-update-the-items)).                                                      |
| Theme types        | Required: the standard theme types include the `MuiMenu2*` entries, so apps need no extra import. A TypeScript program that imports Material UI loads about 150 more declaration files from Menu2, Base UI, and Floating UI, also without Menu2. With a `lib` older than ES2020, it also loads the `es2020.intl` lib.                           |

### Resolved review questions

Keep the numbering for existing review references. "Resolved" means chosen in this proposal, not release-complete.

1. ✅ **Context menu:** see the Context menu row in [Decisions](#decisions).

2. ✅ **Accessibility ownership:** Base UI supplies semantics and interaction; Material UI remains responsible for the composed result, styles, and public customization.

   The default light-theme focus tint has approximately 1.3:1 contrast against white. Matching the classic item does not resolve the [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) gap. A library-wide state-style review remains separate work. Under `theme.focusVisible`, the item uses the classic inset ring instead of the focus tint; the inset avoids clipping in a scrolling popup. For the outline after pointer movement, see the Focus outline row in [Decisions](#decisions).

   Dedicated axe fixtures check open, nested, and non-modal menus. In the non-modal fixture, axe reports an `aria-hidden-focus` failure for Base UI's focus guards. The open and nested fixtures report this rule as incomplete. Since axe-core 4.14.1, `aria-valid-attr-value` passes in all three fixtures. The fixtures skip assertions only for `aria-hidden-focus`, and `menu2.a11y.json` records the results. Interaction tests check keyboard opening, Tab navigation, reference IDs, and the trigger's label and expanded state.

   For manual screen-reader checks, use NVDA with Firefox, and VoiceOver with Safari. Record the browser and screen-reader versions, then check:

   - The trigger announces its name, menu-button role, and expanded state.
   - Enter, Space, ArrowDown, and ArrowUp announce the expected first or last item.
   - Escape returns focus to the trigger. Tab and Shift+Tab leave the items without stopping on a hidden focus guard.

3. ✅ **Other defaults:** retain Base UI behavior with the documented Material presentation choices.

4. ✅ **SSR, client directive, and refs:** public modules have `'use client'`. The trigger can render on the server, but the portal popup is client-rendered, including with `defaultOpen` or `keepMounted`. [Slots](/material-ui/react-menu2/#slots) describes the ref targets.

5. ✅ **Base UI API exposure:** see the API boundary rule in [Rules for Base UI-backed components](#rules-for-base-ui-backed-components-menu-is-the-first) and the release scope in [Proposed solution](#proposed-solution).

6. ✅ **Open parent tint:** see the Open tint on close row in [Decisions](#decisions). A new color token would be a separate design choice.

7. ✅ **Explicit composition:** use the [root, trigger, and popup API](#api-shape-explicit-root-trigger-and-popup), with one behavioral owner per trigger. A Material Menubar remains separate work.

8. ✅ **TypeScript minimum:** Material UI supports TypeScript 5 and later ([#49323](https://github.com/mui/material-ui/pull/49323)). This supports the `const` type parameters in Base UI declarations.

### Open questions

These need a maintainer decision before the API is stable.

1. **`render` state shape:** on every part, `render` receives the Base UI state of its part, unchanged. The Material props, such as `divider`, `disableGutters`, and `inset`, are only in `ownerState` ([Render and root slots](/material-ui/react-menu2/#render-and-root-slots)).
   - Gains: one rule for all parts, and the Base UI docs and types apply to `render`.
   - Costs: `render` does not see values from theme `defaultProps`, and one element has two state shapes.
   - Alternative: pass `ownerState`, the props plus the live state, to `render` on every part. The popup `ownerState` would then also need the live `open` state.
   - Proposed answer: keep the Base UI state in `render`. Material values reach `slotProps` and the theme callbacks through `ownerState`.

2. **Classic theme keys:** Menu2 parts render classic components. The separator renders `Divider`, the popup surface `Paper`, and the item roots `ButtonBase`. The `MuiDivider`, `MuiPaper`, and `MuiButtonBase` theme defaults and styles also reach the Menu2 parts, for example `MuiDivider.defaultProps.variant`. Menu2 resolves the `MuiDivider` variant, so an inset from this default lines up with the Menu2 items.
   - Gains: an existing theme for these components also styles Menu2.
   - Costs: a theme change for a classic component also changes Menu2, and Menu2 must adjust values that do not fit, such as the 72px List inset.
   - Alternative: separate the Menu2 parts from these keys, as Menu2 already does for `MuiMenu` and `MuiMenuItem`. Theme authors then style Menu2 only through the `MuiMenu2*` keys.
   - Proposed answer: keep the connection, as the classic Menu does with `Paper` and `ButtonBase`. Then global defaults, such as `MuiButtonBase.defaultProps.disableRipple`, also apply to Menu2.

### Rollout plan

1. **Review the proposal:** the benchmark results and the API experiment are ready for maintainer feedback.
2. **Prepare an unstable release:** target a v9 minor release after review; [PR #48823](https://github.com/mui/material-ui/pull/48823) names the version.
   - Verify the built package with the supported TypeScript versions, including Menu2 and its theme types.
   - Keep the generated PropTypes and API docs aligned with the public components, and the public demos and upgrade guide aligned with the final API and behavior decisions.
   - Validate accessibility in open and nested menus with the [review checklist](#resolved-review-questions). Record known inherited gaps; shared styles are not proof of compliance.
   - Refresh the [bundle measurements](#bundle-cost). Run the release checks, including browser and visual regressions and the `nightly` CircleCI workflow for React 17, React 18, and React next. Historical results do not validate the release revision.
3. **Stabilize after feedback:** remove `Unstable_` when the API settles. Replacing the classic `Menu` requires a separate migration and release decision.

## Resources and benchmarks

- [Proof of concept #48663](https://github.com/mui/material-ui/pull/48663) and [experiment #48823](https://github.com/mui/material-ui/pull/48823).
- Main requests: [nested menus #11723](https://github.com/mui/material-ui/issues/11723), [packaged Menubar #48336](https://github.com/mui/material-ui/issues/48336), and [nested menu docs #45790](https://github.com/mui/material-ui/issues/45790).
- [Base UI Menu](https://base-ui.com/react/components/menu), [release history](https://base-ui.com/react/overview/releases), and [initial-focus discussion](https://github.com/mui/base-ui/issues/2143).
- A browser benchmark compared the classic Menu and Menu2 in one desktop configuration, not on every device or assistive technology. The Menu2 tests check the Menu2 results, and [Behavior changes](/material-ui/migration/upgrade-to-menu-v2/#behavior-changes) lists the differences.

### Bundle cost

These measurements compare `3e83283e29` with the merge base `653f16ade0`, with the same installed dependencies and build tools. Both revisions use production ESM builds, Node.js 24.16.0, Vite 8.4.0, and gzip level 9. React, React DOM, `@emotion/react`, and `@emotion/styled` are external. The Menu2 measurements include Base UI 1.9.0. These are import bundles, not complete applications. Sizes use decimal kB.

Each menu case includes Button. The table uses component subpath imports, and the Menu2 imports use the `Unstable_` prefix. The classic case adds Menu and MenuItem, and the Menu2 case adds Menu2, Menu2Trigger, Menu2Popup, and Menu2Item. The submenu case also adds Menu2Submenu, Menu2SubmenuTrigger, and Menu2SubmenuPopup. The high-contrast case adds `enhanceHighContrast` from `@mui/material/styles` to the classic imports, and the density case adds `unstable_enhanceDensity`.

| Imports                             | Minified kB | Gzip kB |
| :---------------------------------- | ----------: | ------: |
| Classic Menu, merge base            |     128.374 |  41.189 |
| Classic Menu, this PR               |     128.752 |  41.294 |
| Classic + high contrast, merge base |     137.613 |  43.081 |
| Classic + high contrast, this PR    |     140.803 |  43.654 |
| Classic + density, merge base       |     162.938 |  48.307 |
| Classic + density, this PR          |     168.550 |  49.866 |
| Menu2                               |     243.929 |  80.382 |
| Menu2 with submenu                  |     253.173 |  83.004 |
| Classic Menu and Menu2              |     273.467 |  89.628 |
| Classic Menu and Menu2 with submenu |     282.688 |  92.219 |

The classic subpath case grows by **105 B gzip**, and named barrel imports grow by **98 B gzip**. This growth comes from the `ModalManager` scroll lock that Menu2 shares with Modal. Button-only imports stay within 4 B gzip through either import path. With `enhanceHighContrast`, the classic case grows by **573 B gzip**, which includes the new Menu2 styles in the helper. With `unstable_enhanceDensity`, it grows by **1,559 B gzip**, which includes the new Menu2 styles and the Menu2 indicator icons in the helper. None of these classic-only cases retains Base UI or Floating UI modules. These are total PR costs for the measured imports, not a guarantee for every classic component.

Menu2 is not a size reduction: it costs **39.088 kB gzip** more than the classic case. Adding Menu2 alongside classic Menu costs **48.334 kB gzip** in this fixture, and submenu support adds **2.622 kB gzip** to the Menu2 case. Application results depend on the components and dependencies already in use.

To repeat the comparison, run `pnpm -r --filter @mui/material... build`, then `pnpm exec node test/bundle-size/menu2.mjs`. The script also accepts a path to a baseline Material package build; use the same installed dependencies for that build. It checks the retained module graph and fails if classic imports include Base UI or Floating UI code, or if the selected Material build is not used. Two runs of each revision produced identical results. Repeat the check on the release revision.
