# QHSEExpert AI Platform — foundation

This directory contains the first isolated application workspace for the QHSEExpert AI Platform.

## Current build

- Responsive workspace shell and navigation.
- Six module entry points: Risk Assessment, Method Statement, ISO Compliance, Tender Assistant, Training Builder and QHSE Assistant.
- Structured local draft composer with copy and TXT export.
- Explicit prototype labels and professional-review warnings.
- No writes to existing homepage, SEO page generator, certificate service or lead-generation Worker.

## Important implementation status

This is an interactive front-end prototype, not yet a production AI service. Drafts are assembled locally from structured templates; no model API is called, no user account is created, and no company document is uploaded or persisted.

## Production architecture planned

1. Authentication: Supabase Auth with tenant-aware company membership and role-based access.
2. Data: Supabase Postgres with row-level security; private object storage for company documents.
3. AI gateway: server-side Cloudflare Pages Function or isolated Worker. Provider credentials remain server-side secrets and are never shipped to browser code.
4. AI workflow: module-specific prompts, structured JSON outputs, document citations where source material is supplied, input/output limits, audit logging and tenant quotas.
5. Documents: versioned drafts, review/approval workflow, PDF/DOCX export and immutable activity history.
6. Billing: payment provider integration only after availability, legal entity and payout eligibility are confirmed for the company.

## Required configuration before live AI

- Supabase project URL and public anon key for the browser client.
- Supabase Auth providers and redirect URLs for qhseexpert.com.
- Server-side AI provider key and model selection, stored as Cloudflare secrets.
- Database schema, row-level security policies, private storage bucket and usage limits.
- Cloudflare Pages deployment configuration for the repository's existing production project.

Do not put service-role keys, AI provider keys, database passwords or Cloudflare admin tokens in frontend files or Git history.

## Deployment

The application is available at /ai/ after the feature branch is merged and the existing Cloudflare Pages project deploys the repository's main branch. This branch does not itself change the live website.
