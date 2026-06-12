# Visual Direction Report

## Current Direction

The homepage now follows the premium Batoo search-engine brief rather than strict VPS visual parity. The visual system keeps the existing navy and white foundation, but the first screen is centered on intent-based search instead of a legacy marketplace layout.

## Implemented Now

- White and navy hero with a focused search-first composition.
- Natural-language search prompts for real buyer intent.
- Quick filters for budget, length, location, and advanced filters.
- Explore-by-need cards for common buying journeys.
- Long-scroll continuation with popular starts, market context, fresh listing highlights, model comparison, and broker CTA.
- Responsive layouts for desktop, tablet, and mobile breakpoints.

## Intentional Differences From VPS Snapshot

- The old full-screen blue ocean treatment is replaced by a quieter premium search layout.
- Homepage content now prioritizes discovery and decision support instead of reproducing a static landing page.
- Listing highlights use controlled placeholder imagery until real curated media is connected.
- Market metrics are presentation-ready placeholders and should be wired to backend data before production analytics claims are treated as final.

## Remaining Checks

- Capture desktop and mobile screenshots once the local dev server is running.
- Replace placeholder listing cards with live or curated listing data.
- Connect market insights to real backend endpoints when available.
- Review final copy with product/brand owner before launch.

## Backend Contract Gaps

- Fresh listings need an endpoint or server component contract for curated homepage data.
- Market insight metrics need source fields, update cadence, and validation rules.
- Model comparison needs a dedicated comparison route or structured search result mode.
