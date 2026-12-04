# Hybrid editorial automation — staging handoff

Read EDITORIAL_AUTOMATION.md first. This preview extends the existing editorial_worker.py with a bounded AI drafting adapter, editorial_hybrid.py. No provider is called from the Vercel browser. Automatic publishing is not implemented or enabled.

## Provider setup
Use a dedicated least-privilege staging worker account, with no production, Git write, payment or database publishing credentials. Verify supported Codex CLI login, installed version and subscription usage policies from current official OpenAI documentation. Run Codex in read-only mode in an isolated directory with untrusted fact text only. Disable unnecessary tools, MCP connectors, hooks and agent networking at the sandbox/account level before activation. Never copy session tokens or use undocumented authentication. If unattended subscription access is unsupported, stop and request a supported configuration. OpenAI API is an explicit separately billed alternative, not an automatic fallback. Set the API key in the private worker environment, not source control or Vercel public variables. Configure actual monetary spend alerts/limits in the API account before using paid mode; local limits only count attempts. The adapter is not a hard dollar cap.

## Verification and dry run
```sh
python3 scripts/editorial_worker.py --self-test
python3 scripts/editorial_hybrid.py --self-test
python3 scripts/editorial_hybrid.py --bundle /private/facts.json --provider codex --db /private/editorial.sqlite --output /private/draft.json
```

The fact bundle is created by an authorized editor or a future independent research/evidence pipeline. This synthetic example is for validation only:
```json
{"task_id":"TEST-001","topic":"Synthetic technology fixture","editor_reviewed":true,"environment":"staging","facts":[{"id":"F1","claim":"Synthetic fact one","source_url":"https://example.com/one","checked_at":"2026-01-01T00:00:00Z","verified":true},{"id":"F2","claim":"Synthetic fact two","source_url":"https://example.org/two","checked_at":"2026-01-01T00:00:00Z","verified":true}]}
```

After passing dry-run checks and configuring the dedicated worker, invoke with EDITORIAL_STAGING_ONLY=1 and --execute. Explicitly select --provider codex or --provider openai --model <supported-model>. Defaults: two attempts/day, 60/month Nepal time, counted across both providers in the same persistent database. Keep one private database per installation; do not reset it to evade limits. Use --retry-failed only after investigating a recorded failure. Interrupted reservations require operator reconciliation; do not rerun blindly. No automatic paid fallback. Import the resulting review artifact in /content-studio. UI settings export is a proposal, not server configuration.

## Local Codex implementation checklist
1. Read AGENTS.md and inspect the actual local Next.js storefront, Laravel API and Laravel admin repositories. Preserve existing features, URLs, records and workflow.
2. Reuse/adapt the staging worker and hybrid adapter; integrate real authenticated editorial APIs, persistent jobs, evidence review, publication state, revision history and approval roles. Never assume legacy news endpoints are the current blog API.
3. Verify permitted feeds (GadgetByte as discovery only), authoritative manufacturer/distributor sources, catalog product/variant IDs and approved prices. Build independent research jobs and a documented fact ledger. Do not copy competitor content.
4. Use deterministic price change events and product-linked article components to synchronize approved prices, EMI, stock and visible structured data. Implement idempotency, stale-event handling, duplicate-topic prevention and price history.
5. Build monthly planning from actual Search Console/catalog/content-gap evidence. Limit publishing by quality, not a fixed quota. Validate article originality, facts, evidence citations, HTML sanitization, author, canonicals, schema, dates, sitemap and cache revalidation.
6. Add real admin controls for draft-only/verified publishing, provider settings, job pause, budget, source permissions, retries, failures, rollback and logs. Keep automatic publishing off until explicitly approved.
7. Run scheduler on existing authorized staging VPS, with persistent private DB, single-instance lock, reviewed feed intervals, low privilege and health checks; never put persistent jobs in Vercel ephemeral filesystem. Test actual end-to-end job execution and failure recovery.
8. Test provider authentication and quota behavior; do not claim that a Plus subscription is unlimited or guaranteed for unattended work. If blocked, report exact issue, never bypass access controls.
9. Run unit, integration, security and browser regression tests. Commit separate feature branches only; deploy the existing staging bundle and Vercel preview only. No production, main/master merge or automatic live publication.

## Remaining limitations
This code validates structural evidence references, not factual truth, source independence or originality. The provider adapters are not authenticated or live-tested here. News detection uses approved feed configs and pricing uses approved snapshot exports; no current Laravel backend write adapter exists yet. Existing preview UI uses temporary session state and manual file import/export. No real scheduler or automatic publication is active.
