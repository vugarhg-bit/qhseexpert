# QHSEExpert AI — deployment and configuration

## Current deployment architecture
- Static product landing page: `https://qhseexpert.com/ai/`.
- Authenticated workspace: `https://qhseexpert.com/ai/app/`.
- Separate API Worker: `https://qhseexpert-ai-api.vugarhg.workers.dev`.
- The Worker routes `/api/config`, `/api/ai/generate` and `/api/ai/documents`, and permits browser requests only from the QHSEExpert website origins.
- The Worker imports the tested request handlers from `functions/api/`. The repository's static website deployment does not itself execute those files as Pages Functions.

## What is already deployed
The Cloudflare Worker deployment succeeded on 21 December 2026. The Worker script is live on workers.dev. The API is not configured yet: the deployment log explicitly reported that none of the `QHSE_AI_*` GitHub Actions secrets were present. No Supabase or OpenAI credentials were deployed.

## Required GitHub Actions secrets
Open repository Settings → Secrets and variables → Actions and add:
- `QHSE_AI_SUPABASE_URL` — Supabase project URL.
- `QHSE_AI_SUPABASE_ANON_KEY` — Supabase publishable/anon key.
- `QHSE_AI_OPENAI_API_KEY` — server-side OpenAI API key with API billing enabled.
- `QHSE_AI_OPENAI_MODEL` — optional; defaults to `gpt-4.1-mini`.

After adding the secrets, run the **Deploy QHSEExpert AI API Worker** workflow from GitHub Actions. The workflow transfers the values to encrypted Cloudflare Worker secrets. Never paste keys into this document, the website, or Git.

## Supabase setup
1. Connect the intended Supabase project and verify it is the correct production project.
2. Review and apply `ai/supabase-production-migration.sql`.
3. Set the Supabase Site URL to `https://qhseexpert.com` and add `https://qhseexpert.com/ai/app/` to allowed redirect URLs.
4. Enable email confirmation and an appropriate password policy.
5. Test two independent user accounts and prove that one organisation cannot access another organisation's projects or documents.
6. Verify role-based approval with an owner/approver account and a non-approver account.

The migration creates organisations, memberships, projects, documents, document versions and audit events with row-level security. It does not yet create a private file-upload bucket.

## Workspace behaviour
- Structured intake for Risk Assessment / JSA and Method Statement.
- Missing required information triggers targeted clarification questions.
- AI drafts use a strict JSON schema and minimum completeness checks.
- Drafts can be edited, revised, submitted for review and approved by an authorised role.
- DOCX/PDF export is performed in the browser using version-pinned libraries from esm.sh.

## Release gate and limitations
The live AI service is not ready for customers until the credentials are configured, the migration is applied, authentication and tenant isolation are tested, and real task scenarios pass competent QHSE review. Risk scoring must follow the supplied company matrix; legal and client requirements must be independently verified. The system must never auto-issue or represent AI output as certified.
