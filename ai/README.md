# QHSEExpert AI — document studio

The public entry point is `/ai/`; the authenticated workspace is `/ai/app/`.

## Implemented in the repository
- Separate AI Document Studio navigation link on the EN, RU and AZ homepages.
- Product landing page describing the QHSE workflow and module roadmap.
- Authenticated workspace UI using Supabase Auth.
- Company onboarding and organisation-scoped document library.
- Structured intake for Risk Assessment / JSA, Method Statement and Document Control Register.
- Server-side clarification gate before AI generation.
- Strict structured JSON output from the configured AI model.
- Basic completeness checks, editable drafts, revision history, review and role-checked approval.
- Browser DOCX/PDF export with built-in table-first layouts and client-template mapping for supported Risk Assessment, Method Statement and Document Control Register forms.
- Separate Cloudflare Worker API at `https://qhseexpert-ai-api.vugarhg.workers.dev`; it reuses the API handlers under `functions/api/` and applies CORS for qhseexpert.com.
- GitHub Actions deployment workflow for the API Worker.

## Deployment and acceptance status

The isolated Cloudflare Worker is deployed. The configuration endpoint recognises Cloudflare Workers AI and the OpenAI fallback; server-side credentials are transferred through encrypted GitHub Actions secrets. The additive Supabase AI schema and private `qhse-ai-templates` bucket have been applied to the intended `qhse-platform` project. The Document Control Register type was enabled with a separate additive migration.

The remaining production release gates are end-to-end generation and export tests using real client templates, tenant-isolation tests with separate organisations, role-based review/approval tests, and competent QHSE acceptance of representative documents. A successful CI syntax/SEO check is not a substitute for these tests. The step-by-step customer checklist is in `ai/ACCEPTANCE_TESTS.md`.

## Production configuration

Repository Actions secrets used by the deployment workflow:
- `QHSE_AI_SUPABASE_URL`
- `QHSE_AI_SUPABASE_ANON_KEY`
- Optional fallback: `QHSE_AI_OPENAI_API_KEY`
- Optional fallback model: `QHSE_AI_OPENAI_MODEL` (defaults to `gpt-4.1-mini`). Cloudflare Workers AI is the primary provider.

The deployment workflow syncs configured values to the Cloudflare Worker. Never place private keys in browser code or commit them to Git.

Applied additive migrations include `migrations/2026-12-21-document-control-type.sql`, `migrations/2026-12-21-cleanup-ai-rls-duplicate-policies.sql`, `migrations/2026-12-21-revoke-trigger-rpc-execute.sql` and `migrations/2026-12-21-set-helper-search-paths.sql`. Verify Supabase migration history before applying any SQL again.

## Product scope
The first release includes Risk Assessment / JSA, Method Statement and Document Control Register. ISO compliance, tender assistance, training builder and QHSE chat remain roadmap modules, not live services yet. ISO compliance, tender assistance, training builder and QHSE chat are roadmap modules, not live services yet.

All generated documents remain drafts for competent-person review. The system must never auto-approve, issue or certify a document.

## Quality and limits (Dec 2026)
- Review pass: if the completeness gate finds issues, the model is called a second time as a senior reviewer with the draft and the issue list; the revised draft is used only if it has no more issues than the first. Result is stored in `model_metadata.repair_pass`.
- Hierarchy-of-controls check: a risk register with 3+ scenarios must contain at least one elimination, substitution, engineering or isolation control.
- Limits: `AI_DAILY_ORG_LIMIT` (default 30 per organisation per day), `AI_HOURLY_USER_LIMIT` (default 8 per user per hour).
- Model: `WORKERS_AI_MODEL` (default Llama 3.3 70B). A stronger reasoning model can be set here without code changes.
- Tests: `node --test ai/tests/*.mjs`
