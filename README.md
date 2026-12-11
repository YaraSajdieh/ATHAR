# ATHAR | أثَر

ATHAR is an Arabic-first civic document organizer for a Palestinian civic-tech hackathon. It provides a document wallet, service and travel preparation plans, expiry reminders, and Ask ATHAR. This is an independent demo. Use synthetic documents only.

The advanced assistant development branch integrates the six-project research package, scoped preparation guidance, and a Gemini Search grounding pipeline. Publication is managed in Sites after the live evaluation gate.

## Run locally

Requires Node.js 24+ and npm. There are no third-party runtime dependencies.

```sh
npm ci
cp .env.example .env
npm start
```

Open <http://localhost:3000>. The demo wallet, plans, and reminders work with no key. To enable live Ask ATHAR responses, set `GEMINI_API_KEY` in your local `.env`. Restart after changing it. Alternatively, supply the variable through your shell or a hosting secret manager. To verify the configuration without revealing it, open Ask ATHAR and ask a question. The assistant reports when the provider is unavailable.

The demonstration login credentials are intentionally public and displayed in the app. They model a demo session and do not create an authenticated account or protect stored documents. Guest access is also supported.

## Structure

| Path | Contents |
|---|---|
| `dist/` | Checked-in Arabic RTL and English LTR frontend, routes, styles, imagery, and shared calculation code |
| `server/worker.mjs` | Worker runtime, same-origin assistant API, Gemini adapter, model fallback, request limits and response assembly |
| `server/knowledge.json` | Curated government procedural records and readiness catalog with official links, jurisdiction and verification dates |
| `server/research-knowledge.json` | Versioned research index with evidence status, jurisdiction, document class and source provenance |
| `server/assistant-search.mjs` | Gemini Google Search grounding and verification against original authority pages |
| `server/qa/` | Browser conversations and structural validation for the package fixtures |
| `dist/assistant-facts.js` | Deterministic calendar, expiry and checklist calculations shared between the browser and Worker |
| `server/build.mjs` | Builds the single Worker bundle at `dist/server/index.js` |
| `server/local.mjs` | Node HTTP adapter for local development and Replit |
| `dist/readiness-engine.js` | Jurisdiction checks, authorized wallet matching, and preparation scoring |
| `server/*.test.mjs` | Readiness tests and backend tests with mocked provider calls |
| `.openai/hosting.example.json` | Template for an optional, separately provisioned Sites deployment |

The app covers adding, finding, grouping and previewing documents, building service and travel checklists, calculating readiness, and surfacing reminders. Ask ATHAR retains conversational scope and retrieves the relevant official evidence using Arabic-aware lexical ranking and Gemini when needed. The Worker can check missing details with Google Search and validates generated sections before showing them. With separate consent, Gemini can also prioritize anonymous checklist findings. The configured defaults are `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite`. See [the assistant technical notes](server/README.md).

## Verify

```sh
npm ci
npm test
```

Tests build the Worker first and exercise routes, retrieval, expiry and readiness calculations, context, consent and redaction handling, model fallback, quotas, and duplicate requests. They use fixtures and require no key.

## Deploy a separate instance

### Replit

1. Import this repository or upload and extract its ZIP. Open the project root and run `npm ci`.
2. Set `GEMINI_API_KEY` through Replit Secrets if you need AI responses.
3. Run the project with `npm start`. The included Replit configuration maps port 3000. For a deployed instance, set `PUBLIC_ORIGIN` to its exact public HTTPS origin, without a path. This keeps the same-origin API check accurate behind the proxy.

### Cloudflare Workers

Run `npm ci` and `npm run build`. In your own Cloudflare account, create or select a Worker, then deploy the generated ES module with Wrangler. Replace `athar-your-instance` with the intended Worker name.

```sh
npx wrangler deploy dist/server/index.js --name athar-your-instance --compatibility-date 2026-12-10
npx wrangler secret put GEMINI_API_KEY --name athar-your-instance
```

### OpenAI Sites

Create a separate Site. Copy `.openai/hosting.example.json` to `.openai/hosting.json` and insert the **new Site's** project ID. Run the build, package the manifest and `dist/server/index.js`, and publish through Sites. Add `GEMINI_API_KEY` as a server secret and redeploy for it to take effect.

## Privacy and limitations

Documents, attachments, and plans are stored in the demo browser. The repository includes only source, synthetic fixtures, and public government references. Ask ATHAR sends bounded conversation text to Gemini. Wallet comparisons stay in the browser, and a separate opt-in permits sending anonymized finding indicators for prioritization. Family records and file contents are excluded from these requests. AI document image/PDF analysis is not integrated. Checklist completion does not establish official acceptance. Confirm current fees, applicability and procedures with the responsible authority.
