# AICRM

- **Live Frontend:** [https://aicrm-gray.vercel.app/](https://aicrm-gray.vercel.app/)
- **Live Backend API:** [https://aicrm-backend-46c2.onrender.com](https://aicrm-backend-46c2.onrender.com)

AICRM is a full-stack AI-enhanced CRM application built as a modern SaaS sales productivity tool. It combines a React + Vite frontend with an Express + MongoDB backend, plus AI-powered lead summaries, email drafting, and sales insights using Google Gemini.

## What this project does

AICRM helps sales teams manage leads, contacts, tasks, notes, and pipeline activity in one place. Key capabilities include:

- User authentication with email/password and JWT session support
- Lead management with CRUD operations, filters, search, and bulk actions
- Contact management and note tracking for customer records
- Task tracking with open/completed status
- Visual pipeline board with drag-and-drop lead stages
- Dashboard analytics for revenue, conversion, lead activity, and pipeline health
- AI features for lead summaries, sales insights, and email draft generation
- Secure backend APIs with role-aware request handling and centralized error handling

## Project structure

- `backend/`: Express API server, MongoDB models, authentication, AI controller, analytics controller, and route definitions
- `frontend/AICRMDashboard/`: React app built with Vite, Tailwind-style UI components, routes, and page screens for dashboard, leads, contacts, pipeline, tasks, notes, and settings

## Technology stack

- Frontend:
  - React 19
  - Vite
  - React Router DOM
  - Tailwind CSS / utility-first styling
  - dnd-kit for drag-and-drop pipeline
  - Recharts for charts and analytics
  - Axios for API requests
  - React Hook Form for form handling
  - Sonner for toast notifications

- Backend:
  - Node.js + Express
  - MongoDB + Mongoose
  - JWT authentication
  - bcrypt for password hashing
  - dotenv for environment management
  - Morgan logging
  - Google Gemini AI integration via `@google/genai`

## Local setup

### Backend

1. `cd backend`
2. `npm install`
3. Create a `.env` file with keys like:
   - `MONGO_URI`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL`
   - `CLIENT_URL`
4. `npm run dev`

### Frontend

1. `cd frontend/AICRMDashboard`
2. `npm install`
3. `npm run dev`

## API response handling

The backend uses standard HTTP status codes to make API responses predictable.

- `200 OK` - Successful read or update operation
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid or missing input
- `401 Unauthorized` - Authentication is required or invalid
- `403 Forbidden` - Authenticated user does not have permission
- `404 Not Found` - Requested resource does not exist
- `500 Internal Server Error` - Unexpected server-side error

Error responses include a message describing what went wrong so the frontend can handle failures appropriately.

## Lead pagination

`GET /api/leads` returns 25 leads per page by default. It supports `page`, `limit` (maximum 100), `status`, `priority`, `source`, `search`, `sortBy`, and `sortOrder` query parameters. For example:

```text
GET /api/leads?page=2&limit=25&status=Qualified&sortBy=updatedAt&sortOrder=desc
```

The response includes the current `leads`, a `pagination` object with the filtered result total and page count, and a `summary` with owner-wide totals used by the Leads page. Set `includeSummary=false` when retrieving additional pages for bulk consumers that do not need those totals. Invalid filters, sort fields, and page sizes return `400`.

## Notes

- The backend exposes authenticated routes under `/api/*`.
- AI routes require valid Gemini configuration and API access.
- The frontend uses `/login` and `/register` for authentication, with protected app pages behind an authenticated layout.

## Useful commands

- Backend: `npm run dev` (hot reload with nodemon)
- Backend tests: `npm test`
- Frontend: `npm run dev` (Vite development server)
- Frontend build: `npm run build`

---

AICRM is a polished example of a modern CRM application combining sales workflow features with AI-assisted intelligence and analytics.