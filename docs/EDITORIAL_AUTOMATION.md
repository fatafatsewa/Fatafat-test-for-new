# Editorial automation staging handoff

## Implemented
The standard-library Python 3.9+ worker at scripts/editorial_worker.py collects metadata from operator-approved RSS/Atom feeds, stores deduplicated research tasks in SQLite, generates a seven-topic monthly starter plan, and compares approved variant-level NPR catalog snapshots to detect price drops/hikes. It exports a review queue. No live database, article, or selling-price writes are implemented.

## Run and validate
From a staging-only server checkout:
`python3 scripts/editorial_worker.py --self-test`
Keep the database, source configuration, approved catalog snapshot and output outside the Git checkout and webroot, with restricted filesystem permissions.

Sources JSON example (disabled until terms, robots and endpoint are confirmed):
```json
[{"name":"GadgetByte Nepal","feed_url":"https://www.gadgetbytenepal.com/feed/","enabled":false,"permission_verified":false}]
```
Do not assume this feed exists. Use a verified permitted feed URL; no scraping fallback. Configure only trusted public source endpoints; the configuration is administrator-only. No redirects are followed. Source metadata is a discovery signal, not verified facts.

Snapshot JSON example (synthetic, never submit as real):
```json
{"currency":"NPR","approved":true,"observed_at":"2026-12-04T05:00:00+00:00","products":[{"variant_id":"TEST-SKU-1","name":"Fixture product","approved_selling_price":"10000.00"}]}
```
Export actual approved variant IDs, prices and timestamp from the current staging catalog; the first snapshot establishes baseline. Do not create artificial price changes or use competitor prices.

```sh
python3 scripts/editorial_worker.py --db /path/to/private/editorial.sqlite --sources /path/to/private/sources.json --snapshot /path/to/private/catalog.json --export /path/to/private/review-queue.json
```
Use only after local self-tests and staging validation. A single-instance cron or timer on the existing VPS can run this command every 15 minutes after the source rate limits and permissions are reviewed. Ensure snapshot generation precedes the run, use a lock such as flock to prevent overlap, and alert on nonzero exit. Vercel preview is only the UI, not persistent worker hosting.

## Pending production-quality integrations
Current Laravel backend/admin sources, actual blog read/write contracts, authentication, approved catalog export, persistent staging database and scheduler, AI provider credentials and spend controls, independent evidence verification, revision/rollback, blog/product ID mapping, publishing quality gate, SEO and cache revalidation. Integrate only with the actual current repositories. Do not use legacy Laravel 6 contracts by assumption. Keep publishing disabled until all of these are tested and approved.

## Rollback
Stop the worker timer, retain the private SQLite database for audit, and revert the isolated feature branch preview. No production data should be modified by this worker.
