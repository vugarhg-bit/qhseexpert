# QHSEExpert AI — deployment and configuration

## Current deployment architecture
- Static product landing page: `https://qhseexpert.com/ai/`.
- Authenticated workspace: `https://qhseexpert.com/ai/app/`.
- Separate API Worker: `https://qhseexpert-ai-api.vugarhg.workers.dev`.
- The Worker routes `/api/config`, `/api/ai/generate` and `/api/ai/documents`, and permits browser requests only from the QHSEExpert website origins.
- The Worker imports the tested request handlers from `functions/api/`. The repository's static website deployment does not itself execute those files as Pages Functions.

## What is already deployed
The latest isolated Cloudflare Worker deployment completed successfully on 21 December 2026 (GitHub Actions run `50817313897`). The Worker script is live at the workers.dev endpoint. The deployment workflow transfers configured server-side credentials to encrypted Cloudflare Worker secrets; never expose their values in repository files or browser code. The Worker can generate through its Cloudflare Workers AI binding, with the OpenAI API key as a supported fallback. The public configuration endpoint reports readiness only when Supabase credentials and at least one AI provider are available.

## Required GitHub Actions secrets
Open repository Settings → Secrets and variables → Actions and add:
- `QHSE_AI_SUPABASE_URL` — Supabase project URL.
- `QHSE_AI_SUPABASE_ANON_KEY` — Supabase publishable/anon key.
- `QHSE_AI_OPENAI_API_KEY` — optional server-side fallback if OpenAI generation is used; Cloudflare Workers AI is the primary configured provider.
- `QHSE_AI_OPENAI_MODEL` — optional fallback model; defaults to `gpt-4.1-mini`.

After adding the secrets, run the **Deploy QHSEExpert AI API Worker** workflow from GitHub Actions. The workflow transfers the values to encrypted Cloudflare Worker secrets. Never paste keys into this document, the website, or Git.

## Supabase setup
1. Connect the intended Supabase project and verify it is the correct production project.
2. The base AI schema, Document Control type, and follow-up RLS/security cleanups have been applied to the main `qhse-platform` project. Migration history includes `20261221135633` (`add_document_control_document_type`), `20261221140305` (`cleanup_ai_rls_duplicate_policies`), `20261221140344` (`revoke_public_execute_on_trigger_functions`) and `20261221140418` (`set_search_path_on_existing_trigger_helpers`). Verify this history before making any further schema changes.
3. Set the Supabase Site URL to `https://qhseexpert.com` and add `https://qhseexpert.com/ai/app/` to allowed redirect URLs.
4. Enable email confirmation and an appropriate password policy.
5. Test two independent user accounts and prove that one organisation cannot access another organisation's projects or documents.
6. Verify role-based approval with an owner/approver account and a non-approver account.

The additive migration creates the AI organisations/projects/documents/version/audit/template metadata required by the workspace, with row-level security. It also creates the private `qhse-ai-templates` Storage bucket with an 8 MB DOCX/PDF upload limit and organisation-scoped object policies. Verify the deployed project and migration history before applying any additional SQL.

## Workspace behaviour
- Structured intake for Risk Assessment / JSA, Method Statement and Document Control Register.
- Six visible format choices, reusable organisation templates, DOCX placeholder support, automatic table-header mapping for supported Risk Assessment, Method Statement and Document Control Register templates, and manual column mapping review.
- Missing required information triggers targeted clarification questions.
- AI drafts use a strict JSON schema and minimum completeness checks.
- Drafts can be edited, revised, submitted for review and approved by an authorised role.
- DOCX/PDF export is performed in the browser using version-pinned libraries from esm.sh.

## Security review notes

- Duplicate permissive RLS policies on the AI version/audit tables were removed; AI insert policies now wrap `auth.uid()` in scalar subqueries.
- Direct RPC execution was revoked from trigger-only functions (`handle_new_user`, `queue_reports_on_completion`, `rls_auto_enable`, `start_trial`). Their database triggers remain attached.
- Explicit search paths were set on the existing `photo_org_id` and `touch_updated_at` helpers.
- The remaining anonymous SECURITY DEFINER RPC is `get_shared_report(token)`, which is used for public share links and checks token hash, expiry and revocation.
- Existing authenticated SECURITY DEFINER RPCs remain for established organisation, invitation, billing and reporting workflows; review these individually rather than revoking them wholesale.
- Supabase leaked-password protection is still disabled. Enable it in Authentication → Settings → Password Security before public launch.
- Some performance/RLS lint warnings remain on legacy tables; the AI-specific duplicate-policy warning is cleared.

## Release gate and limitations
The live AI service must not be marketed as production-ready until authentication and tenant isolation are tested with separate organisations, and real task scenarios and client-template exports pass competent QHSE review. The Supabase security review no longer reports duplicate AI RLS policies or mutable search paths for the reviewed helper functions; remaining legacy SECURITY DEFINER and leaked-password-protection findings still require a controlled review. Risk scoring must follow the supplied company matrix; legal and client requirements must be independently verified. The system must never auto-issue or represent AI output as certified.
