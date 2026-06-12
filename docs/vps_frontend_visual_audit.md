# VPS Frontend Visual Audit

Source references available locally:

- `/home/giotti/index.html`
- `/home/giotti/batoo_styles.css`
- `/home/giotti/batoo_results_desktop.png`
- `/home/giotti/ui_mobile_home_placeholder.png`
- `/home/giotti/ui_audit_mobile_sheet_fixed.png`

## Reproduce Now

- Batoo mark plus `SEARCH` wordmark.
- Deep navy home page with a large first-viewport headline.
- Large rounded search bar with filter icon on the left and navy search button on the right.
- Light search/results background.
- Results page with top search bar, compact filters, model/category chips where data supports it, count, sort and card grid.
- Boat cards with 8px radius, image area, identity/title, year/length/country, price and source/listing metadata.
- Mobile filters as a full-width bottom sheet style surface.
- Restrained navy/white/foam palette.

## Postpone

- Guided search/AI assistant.
- Favorites, area buyer, compare, saved searches.
- Opportunity/deal badges and market-discount copy.
- Boat type filters not supported by the current Rails API.
- Model variant chips unless produced by the backend later.
- Broker lead/contact workflows.

## Visual Tokens

- Navy: `#111958`
- Ink: `#10183f`
- Electric blue: `#0080ff`
- Foam background: `#f4f9ff`
- Paper: `#ffffff`
- Muted text: `#6f7898`
- Border: `rgba(17, 25, 88, 0.12)`
- Radius:
  - cards: `8px`
  - large controls: `999px`
  - filter sheet controls: `24px`
- Shadow: soft, low contrast, large blur.
- Typography: system sans with heavy display weights, zero letter spacing.
- Buttons: navy fill for primary, white/foam surfaces for secondary.
