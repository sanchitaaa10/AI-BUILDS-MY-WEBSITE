# AI BUILDS MY WEBSITE
## Production-Ready AI-Powered Website Generation Platform for Small & Local Businesses

Developed for the **Websites.co.in** Internship Selection Assignment.

---

## 🌟 Overview
**AI BUILDS MY WEBSITE** is a full-stack SaaS platform that allows small and local business owners to upload documents (menus, price lists, brochures, photos), provide social/Google profiles, and generate verified, beautifully structured websites in under 3 minutes.

### 🛡️ The Golden Rule
> **NEVER INVENT BUSINESS FACTS.**  
> If an address, phone number, opening hour, price, service, or qualification cannot be verified from provided documents or official public sources, the system will never hallucinate or invent it. It leaves the detail unmentioned, uses honest descriptive copy, or prompts the owner for clarification.

---

## 🚀 Key Features
1. **Multi-Step Onboarding Wizard**: Step-by-step intake covering business information, online profiles, file uploads, review, and live AI synthesis.
2. **Document Intelligence Engine**: Parses PDFs, images, and text; extracts detected phones, emails, and prices; neutralizes malicious prompt injections (`[REDACTED_INSTRUCTION]`).
3. **Web Research & Identity Verification**: Cross-references business identity, city, and category; detects conflicting facts across public sources; provides owner conflict resolution.
4. **Structured Gemini AI Generation**: Produces validated JSON website structures with Hero, About, Offerings, Contact, and Footer sections grounded in verified facts.
5. **Interactive Studio Editor**: Live preview with Desktop, Tablet, and Mobile viewports; manual field edits; theme switching; and section-level AI refining (e.g. 'More Professional', 'Shorter', 'Improve SEO').
6. **Public Publishing & Slug Routing**: Instant one-click publishing to `/sites/:slug` with public ribbons and verified badges.
7. **Version History & Snapshots**: Preserves every generation and modification snapshot for instant restoration.

---

## 🛠️ Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Axios, React Router, Framer Motion.
- **Backend**: Laravel 12 Architecture & Express/Node API Server with Laravel Sanctum/JWT authentication, database migrations, and file-storage pipelines.
- **Database**: MySQL 8+ relational schema with foreign key cascades, soft deletes, and automated zero-downtime persistence.
- **AI Engine**: Google Gemini API (`gemini-1.5-flash`) with structured JSON outputs and bounded retry with exponential backoff.

---

## 📂 Project Structure
```
ai-builds-my-website/
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Http/Middleware/
│   │   ├── Models/
│   │   └── Services/
│   │       ├── BusinessResearchService.js
│   │       ├── DatabaseService.js
│   │       ├── DocumentExtractionService.js
│   │       ├── GeminiService.js
│   │       └── Prompts.js
│   ├── database/migrations/
│   ├── storage/app/public/documents/
│   ├── tests/unit.test.js
│   ├── server.js
│   ├── composer.json
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
├── docs/
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-documentation.md
│   └── demo-guide.md
├── sample-data/
│   ├── the-bombay-canteen-menu.txt
│   ├── subko-roasters-catalogue.txt
│   └── README.md
├── DECISIONS.md
├── README.md
├── .gitignore
└── LICENSE
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
- Node.js (v18+) and npm (v9+)
- Git
- (Optional) MySQL 8+ & PHP 8.2+ for native Laravel CLI running

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm start
```
*Backend starts on `http://localhost:8000`.*

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

### 4. Running Automated Tests
```bash
cd backend
npm test
```
All unit tests pass out-of-the-box with mocked search and deterministic facts engine.

---

## ⚙️ Environment Configuration

### Backend `.env`:
```env
APP_NAME="AI Builds My Website"
APP_ENV=local
APP_URL=http://localhost:8000
PORT=8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ai_builds_website
DB_USERNAME=root
DB_PASSWORD=

JWT_SECRET=ai_builds_my_website_super_secret_jwt_key_2026

GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

SEARCH_API_KEY=
SEARCH_API_PROVIDER=mock

FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`:
```env
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## 🧪 Demonstration Cases
Two real business profiles are included in `sample-data/`:
1. **The Bombay Canteen** (Dining & Hospitality, Lower Parel, Mumbai)
2. **Subko Coffee Roasters & Craft Bakehouse** (Specialty Coffee, Bandra West, Mumbai)

See [sample-data/README.md](sample-data/README.md) and [docs/demo-guide.md](docs/demo-guide.md) for full walkthroughs.

---

## 📄 License
MIT License. Created for the Websites.co.in selection assignment.
