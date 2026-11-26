# API Documentation

All protected endpoints require an `Authorization: Bearer <token>` header.

## Authentication
- `POST /api/register` - Creates user and issues JWT.
- `POST /api/login` - Authenticates user.
- `POST /api/logout` - Terminates session.
- `GET /api/user` - Fetches authenticated user profile.

## Businesses
- `GET /api/businesses` - Lists businesses owned by current user.
- `POST /api/businesses` - Registers a new business profile.
- `GET /api/businesses/:id` - Retrieves business details, documents, conflicts, and questions.
- `PUT /api/businesses/:id` - Updates business information.

## Documents & Research
- `POST /api/businesses/:id/documents` - Uploads documents and extracts text/entities.
- `POST /api/businesses/:id/research` - Executes web research and fact corroboration.
- `GET /api/businesses/:id/conflicts` - Retrieves detected conflicting facts.
- `POST /api/conflicts/:id/resolve` - Resolves a specific conflict.
- `GET /api/businesses/:id/questions` - Lists clarification questions.
- `POST /api/questions/:id/answer` - Answers a clarification question.

## AI Website Generation & Editing
- `POST /api/businesses/:id/generate` - Invokes Gemini AI to synthesize the complete website.
- `GET /api/websites` - Lists all user websites.
- `GET /api/websites/:id` - Gets full website data with ordered sections and themes.
- `PUT /api/websites/:id` - Updates website properties (e.g. title, theme preset).
- `PUT /api/sections/:id` - Saves manual edits to an individual section.
- `POST /api/sections/:id/regenerate` - Generates a refined preview of a section with AI.
- `POST /api/websites/:id/publish` - Publishes website to public URL.
- `POST /api/websites/:id/unpublish` - Reverts website to draft.

## Public Endpoint
- `GET /api/public/sites/:slug` - Public endpoint returning published website content.
