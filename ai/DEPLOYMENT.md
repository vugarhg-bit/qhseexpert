# QHSEExpert AI — deployment and configuration

## Included in this release branch
- `functions/api/config.js`: exposes only the Supabase URL/public anon key and reports missing server configuration.
- `functions/api/ai/generate.js`: authenticated Cloudflare Pages Function; verifies the Supabase user and organisation membership, checks required intake fields, asks for missing information, calls the OpenAI Responses API with a strict JSON schema, applies basic completeness gates, and stores the draft/version/audit event using the user's JWT and Supabase RLS.
- `functions/api/ai/documents.js`: tenant-scoped document list, revision save, submit-for-review and role-checked approval actions.
- `ai/app/index.html`: sign-up/sign-in, company onboarding, structured Risk Assessment and Method Statement intake, clarification prompts, editable JSON, history, review/approval and DOCX/PDF export.
- `ai/supabase-production-migration.sql`: organisation onboarding RPC, tenant-scoped tables/RLS and approval safeguards. Review the SQL and run it in the intended Supabase project before opening the application.

## Required external configuration (not committed to Git)
Configure these Cloudflare Pages environment variables/secrets for the production project:
- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_ANON_KEY` — Supabase publishable/anon key (safe to expose to authenticated browser clients under RLS).
- `OPENAI_API_KEY` — server-side secret; never put this in frontend code or Git.
- `OPENAI_MODEL` — optional model override; default is `gpt-4.1-mini`.

The AI provider account must have API access and billing enabled. Cloudflare Pages must deploy from the repository root so the `functions/` directory is detected. Redeploy after adding variables.

## Supabase setup
1. Confirm this is the correct production Supabase project and take a backup.
2. Review and apply `ai/supabase-production-migration.sql` in the Supabase SQL Editor or as a tracked migration.
3. Confirm Auth email confirmation, password policy, allowed redirect URLs and site URL for `https://qhseexpert.com`.
4. Confirm the organisation tables and RLS policies are enabled. Do not expose a service-role key.
5. Test with two separate accounts and verify that neither can read the other's organisations, projects or documents.

## Open the application
After the Pages deployment and external configuration are complete:
- `https://qhseexpert.com/ai/app/` — authenticated document workspace.
- `https://qhseexpert.com/api/config` — public configuration health response. It must never return secret values.

## Important limitations and release gate
This is an integration implementation, not proof of a production deployment. It cannot become operational until the project owner configures the external Cloudflare secrets and applies the Supabase migration. The repository connector does not provide access to the user's Cloudflare or Supabase project, so those external steps cannot be truthfully claimed as completed here.

DOCX and PDF are generated in the browser using version-pinned libraries loaded from esm.sh; internet access is required for export. The current generation endpoint uses the OpenAI Responses API. Quality checks enforce structured output and minimum completeness, but they do not replace competent QHSE review, independent risk scoring, legal research or client-specific verification. Never auto-issue generated documents.
