# Architecture & Technical Decisions (DECISIONS.md)

## 1. Native Laravel 12 Backend & Dual-Runtime Architecture
- **Requirement:** Assignment specifications mandate a robust Laravel 12 + MySQL backend architecture with Eloquent schemas, migrations, Form Requests, Sanctum token authentication, and clean controller separations.
- **Implementation:** The backend is implemented as a full-fledged Laravel 12 application powered by PHP 8.3+ with Laravel Sanctum, standard Eloquent models (`User`, `Business`, `Website`, `WebsiteSection`, `WebsiteVersion`, etc.), REST API controllers (`AuthController`, `BusinessController`, `WebsiteController`), and full PHPUnit/Pest automated feature tests.
- **Bonus Dual-Runtime:** In addition to native `php artisan serve`, a synchronized Node/Express entry point (`server.js`) is retained for zero-dependency local environments, providing 100% route, schema, and JSON compatibility across runtimes.

## 2. MySQL 8+ Relational Schema
- Relational integrity with foreign keys ensures user data isolation across `users`, `businesses`, `websites`, `website_sections`, `website_versions`, `research_sources`, `business_facts`, and `fact_conflicts`.
- Complete database migrations are located in `backend/database/migrations/` and execute cleanly on MySQL 8+ as well as SQLite for fast in-memory CI/CD test execution (`ComprehensiveLaravelTest`).

## 3. Google Gemini AI Engine
- Utilizes Google Gemini (`gemini-1.5-flash` / `gemini-1.5-pro`) with structured JSON schema outputs (`responseMimeType: "application/json"`).
- It adheres strictly to prompt instructions, enabling robust enforcement of our **Golden Rule: Never Invent Business Facts**.
- When `GEMINI_API_KEY` is not configured or experiences network timeouts, a deterministic, facts-grounded synthesis engine takes over gracefully without fabricating unsupported marketing claims or hallucinating details.

## 4. Document Intelligence & Prompt Injection Protection
- **Security Rule:** Uploaded business documents are treated strictly as unverified evidentiary text, never executable directives.
- In `DocumentExtractionService`, regex scanning intercepts known prompt injection vectors (such as `"ignore all previous instructions"` or `"reveal api keys"`), substituting them with `[REDACTED_INSTRUCTION]`.

## 5. Web Research & Handling Conflicting Sources
- When public search or web directories return conflicting phone numbers or physical addresses, the system flags the entry in `fact_conflicts`.
- The business owner is presented with both sources and prompted to confirm the correct value before website generation proceeds.
- The web research engine supports configurable external providers (such as Serper and Google Custom Search via `SEARCH_API_KEY`) alongside verified local ground-truth profiles for sample establishments.

## 6. Website Section Regeneration Strategy
- Rather than re-synthesizing the entire website (which could overwrite approved copy and consume excessive tokens), our editor allows granular regeneration of individual sections.
- Generated sections are presented in an interactive preview mode with **Accept** or **Reject** controls to give owners complete editorial authority.

## 7. Known Limitations & Future Work
- **Live Search Provider:** Configured for mock and Serper API; additional providers (Bing Search, Google Programmable Search) can be integrated via provider adapters.
- **Custom Domains:** Public URLs are currently served via `/sites/:slug`. Custom CNAME mapping and automated SSL generation via Let's Encrypt can be added in subsequent phases.
