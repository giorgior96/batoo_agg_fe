# VPS Frontend Code Audit

## Source Reviewed

- `/home/giotti/batoo-fe/src`
- `/home/giotti/batoo-fe/public`
- `/home/giotti/batoo-fe/tailwind.config.js`
- `/home/giotti/batoo-fe/package.json`
- `/home/giotti/index.html`
- `/home/giotti/batoo_styles.css`
- `/home/giotti/app.js`

## Page Structure

The production reference UI is best represented by the static snapshot:

- `home-ocean`: animated ocean/wave background.
- `brandbar`: Batoo wordmark plus `SEARCH` product label.
- `search-screen`: centered home/search surface.
- `hero-title`: first viewport headline.
- `search-box`: rounded white search container.
- `search-line`: large textarea plus square blue search button.
- `filters`: pill-style filter controls with popovers.
- `workspace`: results area.
- `workspace-head`: result count/title area.
- `listing-view`: result list wrapper.
- `listing-card`: boat card.
- `boat-drawer` / `drawer-panel`: old detail interaction pattern.

The full `/home/giotti/batoo-fe/src` app is much broader than the currently supported backend: marketplace, account, compare, upload, broker storefront, CMS/magazine, AI search and old marketplace filters.

## CSS Architecture

The static CSS source is a single large file (`batoo_styles.css`, about 7,900 lines). It contains the correct visual language but also accumulated overrides and state selectors.

Visual tokens extracted:

- Font: `Apfel Grotezk`
- Ink: `#0f172b`
- Blue: `#121a54`
- Electric: `#0080ff`
- Aqua: `#9affff`
- Foam: `#f5faff`
- Paper: `#ffffff`
- Border line: `rgba(15, 23, 43, 0.12)`
- Main shadow: `0 24px 70px rgba(7, 16, 23, 0.12)`
- Search radius: `30px`
- Card radius: `16px`
- Drawer/detail radius in new route: `28px`

## Current Override Problems

- Many global `body:has(...)` rules couple UI state to DOM visibility.
- The static JS duplicates imperative app state in `app.js` and `batoo_app.js`.
- Search, filters, guided flow, buyer workspace, compare tray and drawer behavior are tightly coupled.
- Old result rendering builds HTML strings instead of typed components.
- Unsupported features leave dead selectors and event handlers in the bundle.
- The old app assumes client-side grouping and old data shapes that do not match the Rails API contract.
- The old `/home/giotti/batoo-fe` project includes dependencies not needed for this frontend scope.

## Assets Kept

- `fonts/ApfelGrotezk-*.woff2`
- `icons/batoo-logo.svg`
- `icons/batoo-logo-dark.svg`
- `images/boat-placeholder.png`

## Features To Keep Now

- Home page visual structure.
- Ocean/wave background.
- Brandbar and `SEARCH` product label.
- Large rounded search textarea.
- Supported filter controls:
  - year range
  - price range
  - length range
  - country
  - source
- Search result cards.
- Result count and sort.
- Pagination.
- Boat detail page using drawer visual language.
- Source/listing cards on detail.

## Features Postponed Or Removed

- Area buyer/workspace.
- Favorites/accounts.
- Saved searches.
- Compare.
- AI assistant/guided finder.
- Map search.
- Broker lead forms.
- Financing.
- Type/category filters not present in the backend.
- Market opportunity/deal badges.
- Old fake client-only ranking/deal fields.

## New Implementation Strategy

The new frontend keeps the VPS visual vocabulary and class names where useful, but splits CSS into:

- `tokens.css`
- `base.css`
- `layout.css`
- `home.css`
- `search.css`
- `filters.css`
- `cards.css`
- `detail.css`
- `responsive.css`

The frontend reads only clean boat entities from the Rails API. Search result cards do not fetch listings and do not reason about deduplication.
