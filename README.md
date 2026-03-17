### Event Manager Dashboard

**Tech stack**
- **Frontend**: Next.js (App Router, TypeScript, Tailwind CSS)
- **Backend**: Express.js + PostgreSQL (Neon) with raw SQL via `pg`

### Running locally

- **Backend**
  - Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to your Neon connection string.
  - Apply the schema from `backend/sql/schema.sql` to your database.
  - From `backend`:
    - `npm install`
    - `npm run dev` (starts on port `4000` by default)

- **Frontend**
  - From `frontend`:
    - `npm install`
    - Create `.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000`
    - `npm run dev` (Next dev server on port `3000`)

### Core flows

- **Create event**: Form on the main dashboard uses `POST /api/events`.
- **List events**: Events list uses `GET /api/events` with search, location filter, and date sort.
- **Delete event**: Delete button uses `DELETE /api/events/:id`.
- **Event by id + apply**: Selecting an event loads details and an apply form using `POST /api/events/:id/apply`.
- **Owner dashboard**: Participants panel calls:
  - `GET /api/events/:id/participants`
  - `DELETE /api/events/:id/participants/:registrationId` with a cancel reason in the body.

### System design (high level)

- **Frontend**
  - Single-page dashboard in `app/page.tsx`.
  - Uses fetch with `NEXT_PUBLIC_API_BASE_URL` to talk to the backend REST API.
  - Tailwind CSS for minimal, responsive UI.

- **Backend**
  - Request handling in Express with separate layers:
    - `routes/` – route definitions for events and participants.
    - `controllers/` – validation and HTTP concerns (uses `zod` for request validation).
    - `models/` – raw SQL queries for events, participants, and registrations.
  - PostgreSQL connection via `pg` pool in `src/db.js`.
  - Tables:
    - `events` – core event metadata (given schema).
    - `participants` – basic participant info (name, email).
    - `event_registrations` – join table with `status` and optional `cancel_reason`.


