# QHSE Expert Lead Generation Agent

This is a separate Cloudflare Worker, isolated from the existing certificate Worker.

## Capabilities
- Searches for companies using Brave Search.
- Uses Hunter.io Domain Search to discover publicly available business email addresses.
- Retains company discovery URLs and email source URLs.
- Separates role-relevant contacts from other contacts.
- Stores leads in a dedicated Cloudflare KV namespace.
- Protects lead data and search endpoints with an admin bearer token.

## Safety and accuracy
- Never invents email addresses or guesses address patterns.
- Does not label an address verified unless the provider returns a verification status.
- Does not send emails, submit forms, contact people, or create accounts.
- Results are research leads for human review, not proof of buying intent.

## Deployment
1. Create a NEW Cloudflare KV namespace named QHSE_LEADS. Do not reuse the certificate CERTS namespace.
2. Replace the placeholder namespace ID in wrangler.toml.
3. From this directory run npm install.
4. Add Worker secrets:
   - wrangler secret put ADMIN_TOKEN (use a long random token)
   - wrangler secret put BRAVE_SEARCH_API_KEY
   - wrangler secret put HUNTER_API_KEY
5. Deploy with npm run deploy.
6. Test GET /api/health, then POST /api/search with an Authorization bearer token.

## API
- GET /api/health — public configuration status; never returns secrets.
- POST /api/search — authenticated JSON body: {"industry":"EPC contractors","country":"Oman","limit":10}.
- GET /api/leads — authenticated list of stored leads.
- DELETE /api/leads?domain=example.com — authenticated deletion.

## Important
The website is a GitHub Pages static site. Deploy this Worker separately and configure its URL in a future admin dashboard. Keep all API keys and the admin token in Cloudflare Worker secrets, never in GitHub, HTML, or browser storage. Check applicable privacy and electronic-marketing rules before outreach.
