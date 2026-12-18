# QHSE Expert Lead Generation Agent

A separate Cloudflare Worker and private dashboard for researching potential corporate clients. It is isolated from the existing certificate Worker and must use its own KV namespace.

## Current capabilities
- Runs an automatic weekday lead-discovery cycle at 09:00 Baku time for Saudi Arabia, Qatar, the UAE and Oman using the Cloudflare Cron Trigger.
- Stores a compact report of the latest scheduled run in the dedicated KV namespace.
- Searches the web for EPC, Oil & Gas, engineering, construction and industrial companies using Brave Search.
- Uses Hunter.io Domain Search to discover publicly listed business email addresses and contact-role data.
- Retains discovery URLs and the source URLs Hunter provides for each email.
- Separates contacts whose published role/department appears relevant to QHSE, HSE, safety, quality, procurement, projects, operations or engineering.
- Adds a heuristic lead score and flags possible buying signals found in search-result titles/snippets: project awards, mobilization, HSE recruitment, tenders/prequalification, ISO/certification needs and expansion.
- Saves and deduplicates leads by company domain in a dedicated Cloudflare KV namespace.
- Private dashboard supports review and CSV export.

## Important interpretation limits
- A buying-signal flag means only that related words appeared in a search result. It is a research clue, not proof that the company is buying services or has an active tender.
- Lead score is a prioritization heuristic, not a probability of conversion.
- Hunter's verification value is displayed as returned; unknown or unverified addresses must not be treated as verified.
- Search results can include irrelevant companies or stale pages. Human review is required.
- The current version automatically researches leads on weekdays. It does not yet send emails, submit forms, contact people, create accounts or automate outreach.

## Deployment
1. Create a NEW Cloudflare KV namespace named QHSE_LEADS. Do not reuse the certificate service's CERTS namespace.
2. Replace the placeholder namespace ID in wrangler.toml with the new namespace ID.
3. From this directory run npm install.
4. Add Worker secrets (do not commit them):
   - wrangler secret put ADMIN_TOKEN (use a long random token)
   - wrangler secret put BRAVE_SEARCH_API_KEY
   - wrangler secret put HUNTER_API_KEY
5. Deploy with npm run deploy.
6. Test GET /api/health, then POST /api/search with an Authorization bearer token.
7. Open https://qhseexpert.com/leadgen/ and enter the Worker URL and admin token. The dashboard keeps the token in page memory only; it is not persisted after reload.


### GitHub Actions deployment (recommended)

A manual deployment workflow is available at `.github/workflows/deploy-leadgen-worker.yml`. After this pull request is merged into the repository's default branch:

1. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**.
2. Add these five repository secrets:
   - `CLOUDFLARE_API_TOKEN` — Cloudflare API token with permission to edit/deploy Workers for this account.
   - `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID.
   - `ADMIN_TOKEN` — a long, randomly generated dashboard/API token.
   - `BRAVE_SEARCH_API_KEY` — Brave Search API key.
   - `HUNTER_API_KEY` — Hunter.io API key.
3. In GitHub, open **Actions → Deploy QHSE Expert Lead Generation Worker → Run workflow**.
4. Run it manually. The workflow publishes only this Worker using this directory's Wrangler configuration and provisions the three application secrets on the Worker.

The workflow is manual-only; ordinary pushes do not deploy. Never paste secret values into issues, pull requests, source files or chat. Use a narrowly scoped Cloudflare API token rather than a Global API Key.

## API
- GET /api/health — public configuration status; never returns secrets.
- POST /api/search — authenticated JSON body: {"industry":"EPC contractors","country":"Oman","limit":10}.
- GET /api/leads — authenticated list of saved leads. Supports limit and KV cursor query parameters.
- DELETE /api/leads?domain=example.com — authenticated deletion.

## Security and compliance
- Keep all provider API keys and ADMIN_TOKEN in Cloudflare Worker secrets, never in GitHub or HTML.
- Attach only the dedicated LEADS KV namespace to this Worker.
- Review applicable privacy and electronic-marketing rules, respect opt-outs and do not use login-protected data or bypass access controls.
- Outbound email is not enabled yet. Zoho Mail authorization must be configured before any sending can occur.
- Before enabling sending, implement per-day limits, duplicate suppression, opt-out/suppression handling, delivery logging, and reply-aware follow-up controls. Do not send to unverified or opted-out addresses.
- Human approval is required before the first campaign is activated; after the user explicitly approves campaign rules, routine sending may follow those rules without repeated prompts.
\n\n## Geographic rollout\n\nThe weekday 09:00 Baku scheduled job processes three countries per run in strict phases: countries around Azerbaijan and the Caspian region first (Georgia, Armenia, Turkey, Russia, Iran, Kazakhstan, Turkmenistan, Uzbekistan), then the wider Middle East, then Europe. Its geographic cursor is persisted in KV, so each run continues where the previous run stopped.\n