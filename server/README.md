# Ask ATHAR integration

## Evidence and conversation flow

`knowledge.json` retains the original readiness catalog, legacy references, and law records. Its regional evidence indexes verified material separately from the existing 30 preparation IDs. `research-knowledge.json` is the versioned adapter for the six research projects. It contains 153 records and 83 source references. The 15 starter references are available for provenance only. Contributor status and review dates remain attached to the records. An independent source review promotes specific fields only when the original source supports them.

Ask ATHAR normalizes Arabic spelling and Palestinian dialect, resolves short answers against the previous question, and carries the confirmed service, variant, document type, locality, host country, jurisdiction, and requested fields into follow-ups. Local BM25 ranking operates within the relevant metadata. A bounded Gemini classification call can help resolve a vague request. Exact geographic, service and document-type checks precede exposure of any procedural fields.

When material information is missing and Search is enabled, the Worker can query Google Search through a separate Gemini model. Public service codes and other predefined dimensions form the request. The Worker checks grounding metadata and verifies quotations against the original allowlisted authority page. Region, document type, local office, field, and freshness are checked before returning a claim. Public official pages have a bounded short-lived cache. Raw search results, suggestions, and conversation text are outside that cache.

The answer writer receives scoped evidence and curated preparation suggestions in the user's language. When a requested official detail is missing, Gemini can assemble a guidance-only answer from approved, case-specific questions and actions. The Worker resolves advice selections and unchanged evidence directly. A separate verifier checks only factual paraphrases. The Worker rejects unknown claims, new numbers and links, incomplete checklists, and Arabic text in generated English replies. It preserves verified authority, contact, filing location, application wording, fees, and durations verbatim. An address used for inquiries stays separate from a filing office. Current fees, border rules, and service availability require their own evidence.

`conversation/ATHAR_Golden_Dataset.json` contains 70 question-and-answer examples across seven categories and 30 multi-turn exchanges in Palestinian Arabic. Retrieval uses the resolved service, variant, requested fields, and words from the latest turns. It supplies Gemini with up to two style examples per eligible public reply. Examples do not enter the evidence, provider verification, local wallet, citations, or government search. The same reply assembler prioritizes the current request for Gemini and fallback answers. Previous claim identifiers help it skip repeated contact details within the same transaction. When the requested fact is unavailable, the reply gives a short confirmation gap and a specific next step. Source links are grouped by URL and attached to the displayed guidance or evidence.

The readiness endpoint still serves all 30 existing catalog records. It also includes scoped public contact and filing guidance when a stable preparation mapping is available. Verified requirements for the exact procedure and filing jurisdiction control scoring. West Bank lost-ID preparation uses the published Cabinet checklist under the existing ID-002 plan ID. A guided preparation link can retain a stable service ID and mark its actual filing jurisdiction. It adds public guidance without inheriting requirements from another area or document type.

## Gemini settings

- Bind `GEMINI_API_KEY` in the **server** secret store for the runtime being tested. Sites production secrets and Cloud or Node preview secrets have separate bindings. Restart the intended local server after applying a secret. Keep the key out of Git, chat, browser code, and logs.
- In a managed Cloud environment that supplies an HTTP secret, run the Node adapter with `NODE_USE_ENV_PROXY=1` so Node uses the inherited proxy for the authorized Google API host.
- `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`. `GEMINI_FALLBACK_MODEL` defaults to `gemini-3.1-flash-lite`. Search is disabled unless `GEMINI_SEARCH_MODEL` is set to a separately validated model. Text generation keeps its own model and fallback. The assistant uses bounded attempts and provider cooldowns.
- Same-origin `POST /api/assistant` with `{"mode":"models","includeCandidates":true}` checks model metadata. Add `"probeSearch":true` for one fixed public Google Search probe. `searchPerformed` reports actual grounding metadata. `search.status` and attached sources distinguish a provider call from evidence that passed validation. Check Google's current billing rules and keep billing changes subject to owner approval. [Google Search grounding](https://ai.google.dev/gemini-api/docs/google-search)
- The chat marks `Gemini` when reviewed generated content is shown. `composition: guided` identifies generated suggestions, and `composition: hybrid` identifies an answer with generated evidence-backed sections. With provider limitations, a knowledge reply still uses the verified corpus and curated suggestions.
- A same-origin assistant request with `"trace":true` adds routing, retrieved public evidence, evidence gaps, and provider and Search status. The trace omits prompts, provider response bodies, secrets, and wallet data.

## Request reliability

- Clarifications, filing-region selections, short same-case field follow-ups and readiness routing use zero Gemini generation calls. An ordinary public answer usually uses one generation. Ambiguous routing, optional Search and factual paraphrase review can add calls. A turn is limited to four generation attempts including fallback calls. Unchanged official text and selected preparation suggestions skip model review.
- For each configured 3.5 or 3.1 Flash Lite model, ATHAR admits up to 12 starts per rolling minute, 480 per Pacific day, and 200,000 estimated text tokens per rolling minute. Each attempt, including a failed attempt, consumes a reservation. Unknown model overrides use conservative limits of 5 starts per minute, 18 per day and 100,000 estimated tokens per minute. Google reports the actual project-wide limits and remains authoritative.
- Deploy the SQL in `drizzle/0000_assistant_provider_usage.sql` with the Worker and bind its D1 database as `ATHAR_PROVIDER_BUDGET`. The hosted database coordinates quota reservations, leases for at most two ongoing provider calls per model, and provider cooldowns across isolates. It stores no questions, replies, device IDs, IP addresses or keys. The local Node adapter uses process-local budgets for development. If a configured D1 budget cannot be reached, the Worker uses its local evidence response.
- Each isolate runs two Gemini calls at a time. It admits up to eight queued requests for up to 400 ms and limits provider starts to 8 per anonymous browser session and 12 per IP per minute. An IP shared by multiple browsers can still use local replies. A separate backstop of 120 requests per IP per minute protects the HTTP endpoint. All isolate-local controls are best effort across isolates.
- Model cooldowns honor HTTP Retry-After and Google RetryInfo. An explicit daily-quota error pauses that model at least until its next Pacific reset. A failing model can yield to the other model once per phase. Local verified catalog sections are cached by public scope and public source-page caching remains bounded. Concurrent replays with the same request ID and payload share the same work. No chat replies enter the public evidence cache.

Grounding and text generation can have different quotas. `busy` indicates a grounding quota response, including a generic `RESOURCE_EXHAUSTED` message that links to billing help. `restricted` indicates that the provider explicitly required billing for grounding. `search_model_access_restricted` identifies a model the provider has made unavailable to new users, even if its metadata is listed. Search cooldowns preserve those distinctions and leave generation and verified knowledge available.

The browser sends up to three recent user turns and scoped routing context. The server masks ID-like text and email addresses where possible. Use synthetic documents in the demo and keep personal identifiers out of chat. Wallet matching, expiry dates, attachments, and saved preparations stay in the browser. The user controls wallet access, and a separate opt-in lets Gemini prioritize from anonymous status indicators. Revocation discards the local AI priority and hides the local report. Requests that already reached the provider can still finish there.

## Build, reproduce and evaluate

```sh
node server/build.mjs
node --test server/*.test.mjs
node server/qa/validate-fixtures.cjs /path/to/extracted/ATHAR_Integration_Package
```

Regenerate the index from the package when the source checks or package change. The compiler uses the JSON registry and keeps research notes, raw prompts, and expected test answers outside the runtime index.

```sh
node server/import-research.mjs /path/to/ATHAR_Master_Knowledge.json /path/to/ATHAR_Sources.json server/research-knowledge.json
```

The browser suite runs all five package regressions and additional conversations through the actual app. Install Playwright for browser QA and use its Chromium or set `CHROMIUM_PATH`. Set `ATHAR_FIXTURES_DIR` to the extracted package to check the exact regression utterances. The optional `PLAYWRIGHT_MODULE` selects a preinstalled Playwright module. Enable `ATHAR_REQUIRE_GROUNDING=1` when testing a deployment with verified Search access. The suite captures the answers, cited claims, source links, model flags, and latency for review.

```sh
ATHAR_URL=http://127.0.0.1:3000 ATHAR_REQUIRE_GEMINI=1 node server/qa/browser.cjs
```

`conversation/ATHAR_Heldout_Evaluation.json` stays outside the Worker bundle. Its browser checks assess the expected transaction context, citation, directness, reply length, and unsafe or irrelevant assertions. Run a subset by passing the scenario IDs. Use `ATHAR_TRACE=1` to record selected example IDs and the provider path. The report includes median and 95th percentile browser latency. For a qualitative review, read the complete answers for natural phrasing, off-topic repetition, accuracy, and usefulness alongside the measured checks.

```sh
ATHAR_URL=http://127.0.0.1:3000 ATHAR_TRACE=1 node server/qa/browser.cjs heldout-identity-gaza heldout-passport-west-bank
```

Run the separate reliability browser script to check the five-turn lost-ID dialogue, rapid submit behavior, and recovery from simulated offline, 429, 500, 502, timeout and invalid JSON shape responses. Use `NODE_USE_ENV_PROXY=1` where the execution environment requires its inherited HTTP proxy.

```sh
ATHAR_URL=http://127.0.0.1:3000 node server/qa/reliability.cjs
```

Check each factual assertion against its source, including the exact service, document type and place of filing. Keep production on the current release until those checks pass and the owner approves rollout. See [the evidence audit](knowledge-audit.md).
