# Architecture & System Design

## 1. System Overview
**AI BUILDS MY WEBSITE** is a full-stack SaaS platform designed for small and local businesses to create, customize, and publish websites grounded strictly in verified evidence.

```
┌────────────────────────────────────────────────────────┐
│                   React + TypeScript UI                │
│ (Landing, Dashboard, Onboarding, Studio Editor, Public)│
└───────────────────────────▲────────────────────────────┘
                            │ REST APIs / JSON / JWT
┌───────────────────────────▼────────────────────────────┐
│                    Node / Laravel API                  │
├────────────────────────────────────────────────────────┤
│ • DocumentExtractionService (PDF, OCR, Injections)     │
│ • BusinessResearchService (Search, Identity Corroborate)│
│ • GeminiService (Google Gemini API + Structured JSON)  │
│ • Database Layer (MySQL Schema + Failover Store)       │
└────────────────────────────────────────────────────────┘
```

## 2. Core Modules
- **Authentication**: JWT & Sanctum compatible token issuance with user data isolation.
- **Onboarding Wizard**: 5-step guided intake with file uploads and real-time job progress tracking.
- **Document Intelligence**: Safely parses text, checks MIME types, limits file size, and neutralizes prompt injections (`[REDACTED_INSTRUCTION]`).
- **Web Research & Identity**: Verifies business name, location, and social profile accessibility.
- **Section-Level AI Refinement**: Regenerates specific website sections with preview and accept/reject controls without overwriting verified facts.
- **Publishing & Version Snapshots**: Manages public URL routing (`/sites/:slug`) and historical revision rollbacks.
