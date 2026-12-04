# Fatafat Sewa Web Stories — staging handoff

## Implemented
- /web-stories: responsive discovery hub.
- /web-stories/price-drop-demo and /web-stories/price-hike-demo: standalone AMP documents with six pages, self-canonical and noindex. Illustrations and prices are explicitly synthetic test fixtures, not real offers.
- /content-studio: link to Web Stories hub.
- lib/web-stories.mjs: deterministic eligibility, price arithmetic, story draft content and fixture AMP renderer.
- scripts/web-story-worker.mjs: batch conversion of private editorial price events and approved product metadata into draft/exception JSON. Deduplicates event IDs within each run; output is replaced, not a live database or published feed.
- GitHub Actions: offline worker tests and official AMP HTML validator on both generated fixtures.

## Test locally
```sh
mkdir -p /tmp/story-fixtures
node scripts/web-story-worker.mjs --self-test /tmp/story-fixtures
npx --yes amphtml-validator@1.0.38 /tmp/story-fixtures/drop.html /tmp/story-fixtures/hike.html
```

## Real draft inputs
Use the private JSON review queue from scripts/editorial_worker.py. The second input is an authorized catalog metadata export: an array of objects containing exact variant_id, name, approved_selling_price (NPR decimal), approved (boolean), important (boolean from real business rules), image_rights_verified (boolean), image_url and product_url (HTTPS). These are operator-approved values, not AI guesses. Do not commit business exports or secrets to this public test repository.

```sh
node scripts/web-story-worker.mjs /private/review-queue.json /private/approved-products.json /private/story-drafts.json
```

Default eligibility: approved important product, exact variant, positive valid prices, current approved price matches event, correct direction, verified image rights and URLs; at least 5% or NPR 2,000 change. These defaults are proposed and should be configured by category on the actual backend. Historical event facts must remain accurate. The renderer currently renders test fixtures only; draft artifact is not publication-ready.

## Local Codex import
Import these changes into actual local Next.js storefront, Laravel API and Laravel admin repos after reading AGENTS.md. Do not replace existing blog or story features. Implement actual product price events, verified catalog export, variant mapping, real importance signals (sales/views/GSC), source evidence, per-category thresholds, event freshness and cooldown, persistent idempotency, durable story records and revisions. Replace fixture assets with approved product imagery and real publisher logo; generate distinct 3:4 posters and editorial visual templates. Adapt the AMP renderer to production story records, canonical URL, actual dates and metadata; validate AMP and Google content policies before every publication. Add authenticated admin controls, exception queue, manual/semi-auto/auto modes, price-event history, analytics, sitemap of eligible production stories, post-publication correction and rollback. Implement launches, stock, EMI and comparisons after validating real evidence. Price updates must not alter historical event prices misleadingly. Do not use AI for arithmetic. Use AI only for supported useful editorial content, with independent verification and budget controls. Avoid excessively commercial, repetitive or thin stories. Do not promise Google Search/Discover placement.

Official references:
- https://amp.dev/documentation/components/amp-story/
- https://developers.google.com/search/docs/appearance/enable-web-stories
- https://developers.google.com/search/docs/appearance/web-stories-content-policy

## Activation
Use authorized staging DB and persistent workers on existing VPS. Test price drop/hike through event, draft, verified product imagery, AMP validation, staging publish and revision. Test duplicate events, stale prices, invalid assets, low-value changes, accessibility, navigation, SEO and rollback. Keep production publishing disabled, staging noindex, main/master untouched. Deploy only to the existing test project/staging bundle. Report actual end-to-end test evidence, not just UI or build success. Live scheduler, actual catalog integration, new-launch/EMI/back-in-stock story automation, production poster generation, publishing API and analytics are not implemented in this preview.
