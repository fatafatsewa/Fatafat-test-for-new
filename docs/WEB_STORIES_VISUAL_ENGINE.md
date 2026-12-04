# Adaptive Web Stories visual engine — staging

## Implemented
- Six distinct price-event page compositions, dedicated square white image stages, contained image rendering, separate branded gradients, large price typography, comparison cards, and buying checklist.
- Four noindex AMP fixtures: smartphone drop/hike, laptop drop and camera drop. Images are synthetic square white-background illustrations, not actual product photos.
- chooseVisual(product) selects square/wide/tall stage, brand palette metadata, transparency metadata and flags missing/low-resolution dimensions. Palette metadata is not yet applied dynamically in the fixture renderer.
- scripts/story-image-preprocess.py: offline, trusted local image inputs only. Pillow 12.x; EXIF orientation, image dimensions, alpha detection, exact-white whitespace bounding box, conservative crop with safety margin, lossless WebP derivative and content-addressed filename. Original never overwritten. No semantic background removal. White-on-white objects may need review; do not apply crop when visual validation fails.
- CI validates four AMP documents and synthetic image processing tests. No live publication or paid AI calls.

## Commands
```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'Pillow>=12,<13'
.venv/bin/python scripts/story-image-preprocess.py --self-test
.venv/bin/python scripts/story-image-preprocess.py --source /private/approved-image.png --output-dir /private/story-derivatives
mkdir -p /tmp/story-fixtures
node scripts/web-story-worker.mjs --self-test /tmp/story-fixtures
npx --yes amphtml-validator@1.0.38 /tmp/story-fixtures/*.html
```

## Required local Codex integration
Import the code into the actual Next.js, Laravel API and Laravel admin repositories, respecting AGENTS.md and existing approved staging workflow. Connect authorized catalog images and exact variant IDs; safely download through allowlisted storage/CDN, process in an isolated worker and publish derivatives to authorized asset storage. Preserve originals and verified image rights. Apply chooseVisual metadata to real renderer, including actual brand palettes and wide/tall/transparent layouts. Generate real portrait, landscape, square posters and actual official publisher logo. Add optional background removal only with reliable foreground preservation and fallback to the white card; no fabricated product detail. Add actual AMP-supported animations, accessible font sizing for long English/Nepali names, responsive mobile/desktop rendering and visual gates. Test 30 real authorized images if available, capture screenshots and compare against original renderer, verify image load, image bounding box, text clipping, contrast, tap navigation and performance. Validate actual emitted AMP before staging publication. Preserve all existing blog, price event, editorial and E-E-A-T controls. No production changes or main/master pushes.

## Scope limits
This preview does not fetch real catalog images, execute real production crop jobs, perform AI background removal, generate real posters, publish stories or validate browser visual appearance automatically. CI uses synthetic image fixtures. Test build success does not establish live Google eligibility or visual correctness. Complete these integrations in the actual backend, and report measured results and remaining issues.
