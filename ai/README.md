# QHSEExpert AI — document studio

The public entry point is `/ai/`; the authenticated workspace is `/ai/app/`.

## Implemented in the repository
- Separate AI Document Studio navigation link on the EN, RU and AZ homepages.
- Product landing page describing the QHSE workflow and module roadmap.
- Authenticated workspace UI using Supabase Auth.
- Company onboarding and organisation-scoped document library.
- Structured intake for Risk Assessment / JSA and Method Statement.
- Server-side clarification gate before AI generation.
- Strict structured JSON output from the configured AI model.
- Basic completeness checks, editable drafts, revision history, review and role-checked approval.
- Browser DOCX/PDF export.
- Separate Cloudflare Worker API at `https://qhseexpert-ai-api.vugarhg.workers.dev`; it reuses the API handlers under `functions/api/` and applies CORS for qhseexpert.com.
- GitHub Actions deployment workflow for the API Worker.

## Not yet production-ready
The API Worker is deployed, but the production credentials are not configured. The last deployment run confirmed that the GitHub Actions secrets below are currently absent. The Supabase migration has not yet been applied or verified against the intended project. Therefore sign-up, generation, saving and approvals are not yet operational.

## Production configuration
Add these repository Actions secrets:
- `QHSE_AI_SUPABASE_URL`
- `QHSE_AI_SUPABASE_ANON_KEY`
- `QHSE_AI_OPENAI_API_KEY`
- Optional: `QHSE_AI_OPENAI_MODEL` (defaults to `gpt-4.1-mini`).

The deployment workflow syncs these to the Cloudflare Worker when run. Never place private keys in browser code or commit them to Git.

Apply and review `supabase-production-migration.sql` in the intended Supabase project, configure Auth URLs, and test tenant isolation with two separate users before customer launch.

## Product scope
The first release is intentionally focused on Risk Assessment / JSA and Method Statement. ISO compliance, tender assistance, training builder and QHSE chat are roadmap modules, not live services yet.

All generated documents remain drafts for competent-person review. The system must never auto-approve, issue or certify a document.
