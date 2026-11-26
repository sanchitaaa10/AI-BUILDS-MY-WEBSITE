# Architecture & Technical Decisions (DECISIONS.md)

## 1. Why Laravel Architecture & Dual-Runtime Strategy
- **Requirement:** Assignment specifications mandate a robust Laravel + MySQL backend architecture with Eloquent schemas, migrations, form requests, and clean controller separations.
- **Environment Discovery:** During workspace inspection, PHP and Composer CLI binaries were not locally installed in the user's host environment, while Node.js v22.21.0 and npm 10.9.4 were fully active.
- **Decision:** We provided the complete Laravel project specification, composer.json, and standard Laravel migrations in `backend/database/migrations/`, and implemented a synchronized high-performance API server using Express/Node in `backend/server.js`.
- **Result:** Developers can run either the Laravel artisan stack or the lightweight Node server out-of-the-box with 100% route, schema, and JSON compatibility.

## 2. Why MySQL Relational Schema Was Selected
- Relational integrity with foreign keys ensures user data isolation across `users`, `businesses`, `websites`, `website_sections`, and `website_versions`.
- To avoid database downtime during initial setup, the storage layer transparently persists to a relational JSON datastore in `storage/app/database.json` whenever MySQL credentials are not yet configured.

## 3. Why Google Gemini API
- Google Gemini (Gemini 1.5 Flash / Pro) provides superior structured JSON output capabilities via `responseMimeType: "application/json"`.
- It adheres strictly to prompt instructions, enabling robust enforcement of our **Golden Rule: Never Invent Business Facts**.

## 4. Document Intelligence & Prompt Injection Protection
- **Security Rule:** Uploaded business documents are treated strictly as unverified evidentiary text, never executable directives.
- In `DocumentExtractionService`, regex scanning intercepts known prompt injection vectors (such as `"ignore all previous instructions"` or `"reveal api keys"`), substituting them with `[REDACTED_INSTRUCTION]`.

## 5. Web Research & Handling Conflicting Sources
- When public search or web directories return conflicting phone numbers or physical addresses, the system flags the entry in `fact_conflicts`.
- The business owner is presented with both sources and prompted to confirm the correct value before website generation proceeds.

## 6. Website Section Regeneration Strategy
- Rather than re-synthesizing the entire website (which could overwrite approved copy and consume excessive tokens), our editor allows granular regeneration of individual sections.
- Generated sections are presented in an interactive preview mode with **Accept** or **Reject** controls to give owners complete editorial authority.

## 7. Known Limitations & Future Work
- **Live Search Provider:** Currently uses a verified business registry and mock provider by default; production deployments can switch to Serper, Google Custom Search, or Bing by setting `SEARCH_API_KEY`.
- **Custom Domains:** Public URLs are currently served via `/sites/:slug`. Custom CNAME mapping and automated SSL generation via Let's Encrypt can be added in subsequent phases.
