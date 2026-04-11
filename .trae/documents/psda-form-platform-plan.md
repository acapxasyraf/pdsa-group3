# PSDA Form Platform Plan

## Summary

Build a new Next.js full-stack application for the Probability Statistic Data Analysis project. The first version will provide:

- A public respondent form for one active survey at a time
- Required respondent identity fields: name and email
- One submission per email for the active survey
- An admin area with simple login using environment-based credentials
- Admin workflows to upload a DOCX, review extracted questions, manually edit questions, publish the survey, view responses, inspect essential analytics, and export results as CSV and Excel
- Neon PostgreSQL as the database, accessed through Prisma

## Current State Analysis

- The repository at `/Users/acapxasyraf/Desktop/Source Code/UTM/PSDA/project-psda` is currently empty
- No existing framework, routes, database layer, UI system, or deployment configuration is present
- Because there is no current code to extend, the plan assumes a greenfield implementation
- The user has already chosen these key product and implementation decisions:
  - Next.js full-stack
  - One active survey at a time
  - Simple admin login
  - Question entry by both DOCX upload and manual editing
  - Essential analytics dashboard
  - One submission per email
  - CSV and Excel export
  - Prisma ORM
  - shadcn/ui with Tailwind CSS
  - DOCX upload followed by admin review before publish
  - Admin credentials stored in environment variables

## Assumptions & Decisions

- The app will use the Next.js App Router with TypeScript
- Styling will use Tailwind CSS and shadcn/ui components
- Database access will use Prisma against Neon PostgreSQL
- The provided Neon connection string will be stored in environment variables only and will not be committed to source control
- Respondents will not need accounts; only admins authenticate
- Admin authentication will use a custom credential flow:
  - compare submitted email/password against environment variables
  - create an HTTP-only signed session cookie
  - protect `/admin` routes with middleware
- DOCX ingestion will extract text into a review draft, not publish automatically
- Question editing for the first version will support common survey shapes:
  - short text
  - paragraph
  - single choice
  - multiple choice
  - numeric scale
- Analytics will focus on operational insights rather than advanced statistical modeling:
  - total submissions
  - completion progress
  - per-question response counts
  - basic chart summaries
- Export will include CSV and Excel for all responses of the active survey

## Proposed Changes

### 1. Bootstrap the application foundation

Create the base Next.js application and project tooling.

**Files to create**

- `package.json` — define Next.js, React, TypeScript, Prisma, Tailwind, shadcn/ui, validation, charting, DOCX parsing, CSV/Excel export, and auth/session dependencies
- `tsconfig.json` — TypeScript configuration for the app
- `next.config.ts` — Next.js configuration
- `postcss.config.js` and `tailwind.config.ts` — Tailwind setup
- `components.json` — shadcn/ui configuration
- `.gitignore` — exclude dependencies, build outputs, and local environment files
- `.env.example` — document required environment variables without secrets
- `README.md` — short setup and local run instructions

**Why**

- Establish a clean, maintainable full-stack baseline for a greenfield app
- Make local development, database access, and deployment setup consistent

**How**

- Initialize a Next.js App Router project with TypeScript
- Add Tailwind and shadcn/ui
- Add Prisma and define environment variable placeholders:
  - `DATABASE_URL`
  - `ADMIN_EMAIL`
  - `ADMIN_PASSWORD`
  - `SESSION_SECRET`

### 2. Define the database schema for surveys, questions, and submissions

Create a normalized Prisma schema that supports one active survey, draft question review, and response storage.

**Files to create**

- `prisma/schema.prisma` — core data model
- `prisma/seed.ts` — optional initial seed for a starter admin-facing survey state if needed

**Why**

- The application needs persistent survey definitions, parsed draft questions, respondent details, submissions, and answer records

**How**

- Model the following entities:
  - `Survey` — title, description, status, active flag, timestamps
  - `Question` — survey relation, order, label, type, required flag, config JSON
  - `QuestionOption` — option label/value for choice questions
  - `QuestionImportDraft` — raw parsed upload content before publish
  - `Submission` — survey relation, respondent name, respondent email, submitted timestamps
  - `Answer` — submission relation, question relation, typed value fields or JSON payload
- Enforce one submission per email per survey with a unique constraint
- Support one active survey through application logic and guarded update flow

### 3. Add shared server utilities and validation

Create reusable primitives for database access, auth, parsing, and validation.

**Files to create**

- `lib/db.ts` — Prisma client singleton
- `lib/auth.ts` — admin credential validation, cookie creation, session verification
- `lib/session.ts` — cookie options and session helpers
- `lib/docx-parser.ts` — convert uploaded DOCX text into structured draft question blocks
- `lib/export.ts` — transform stored responses into CSV and Excel files
- `lib/analytics.ts` — aggregate response counts and summary metrics
- `lib/validators/*.ts` — Zod schemas for login, survey publish, question editing, and response submission
- `types/survey.ts` — shared application types for rendered forms and admin editing

**Why**

- Keeps route handlers and page components small
- Reduces duplication across public and admin flows

**How**

- Use Prisma in server utilities only
- Use schema validation for all incoming form and API payloads
- Parse DOCX into editable drafts rather than directly into final published questions
- Generate exports from normalized submission and answer data

### 4. Build the public respondent flow

Create the public-facing survey experience.

**Files to create**

- `app/layout.tsx` — root layout and global providers
- `app/globals.css` — global styles
- `app/page.tsx` — landing page that loads the active survey or empty-state message
- `components/public/respondent-form.tsx` — dynamic form renderer
- `components/public/question-field.tsx` — per-question input renderer
- `components/public/submission-success.tsx` — success state

**Why**

- Respondents need a simple, reliable form entry experience with clear validation

**How**

- Load the currently active survey on the server
- Render respondent identity fields first: name and email
- Render dynamic question inputs based on stored question type
- Validate required fields client-side and server-side
- Show a helpful duplicate-submission message when the same email already answered the active survey

### 5. Build admin authentication and route protection

Create a minimal secure admin login flow.

**Files to create**

- `app/admin/login/page.tsx` — admin login page
- `app/api/auth/login/route.ts` — login handler
- `app/api/auth/logout/route.ts` — logout handler
- `middleware.ts` — protect `/admin` routes except login

**Why**

- Admin-only features must not be exposed publicly

**How**

- Compare submitted credentials against environment variables
- Set a signed HTTP-only cookie after successful login
- Redirect unauthenticated admin requests to `/admin/login`
- Provide logout by clearing the session cookie

### 6. Build admin question ingestion and survey management

Create the admin workflows for survey setup and publishing.

**Files to create**

- `app/admin/page.tsx` — dashboard entry page
- `app/admin/questions/page.tsx` — manage draft and published questions
- `app/admin/questions/upload/page.tsx` — DOCX upload and extraction screen
- `app/admin/questions/review/page.tsx` — review parsed questions before publish
- `components/admin/upload-dropzone.tsx` — DOCX upload UI
- `components/admin/question-editor.tsx` — manual question editing UI
- `components/admin/question-list.tsx` — ordered question management
- `app/api/admin/upload-docx/route.ts` — receive DOCX upload and create import draft
- `app/api/admin/questions/route.ts` — create/update manual questions
- `app/api/admin/publish/route.ts` — publish reviewed questions as the active survey

**Why**

- The product requires both DOCX-assisted setup and direct admin editing

**How**

- Upload DOCX, extract text, and convert it into draft question records
- Let the admin fix labels, required flags, types, and options before publish
- Support adding extra manual questions even if they were not present in the DOCX
- Publish replaces the currently active survey contents in a controlled way

### 7. Build response management, analytics, and exports

Create the admin data review area.

**Files to create**

- `app/admin/responses/page.tsx` — table of respondent submissions
- `app/admin/analytics/page.tsx` — summary cards and charts
- `components/admin/responses-table.tsx` — paginated or scrollable response list
- `components/admin/analytics-cards.tsx` — KPI cards
- `components/admin/question-chart.tsx` — charts for choice/count summaries
- `app/api/admin/responses/route.ts` — load responses
- `app/api/admin/analytics/route.ts` — load aggregated analytics
- `app/api/admin/export/csv/route.ts` — CSV export
- `app/api/admin/export/xlsx/route.ts` — Excel export

**Why**

- Admins need to inspect collected data and take it into analysis tools

**How**

- Show respondent identity, submission timestamp, and answer preview
- Aggregate totals and per-question distributions for essential analytics
- Generate downloadable CSV and Excel files from active survey responses

### 8. Add API surfaces for public form submission

Create the application routes needed by the public form and admin pages.

**Files to create**

- `app/api/survey/active/route.ts` — return the active survey payload
- `app/api/submissions/route.ts` — create respondent submission

**Why**

- Separates server actions and rendering from data submission and dashboard consumption

**How**

- Validate payloads with shared schemas
- Check survey availability and duplicate email constraints
- Persist submission and answers transactionally
- Return clear validation and error states for the UI

### 9. Add quality gates and verification assets

Prepare the project for safe iteration and handoff.

**Files to create**

- `eslint.config.*` or equivalent — lint rules aligned with the generated Next.js setup
- `tests/` or `__tests__/` files — focused tests for parser, validation, auth, and submission rules

**Why**

- The project needs a safety net for future survey changes and admin logic

**How**

- Add targeted unit tests for:
  - DOCX parsing draft conversion
  - response validation
  - duplicate email prevention logic
  - admin session validation
- Keep test coverage focused on high-risk logic instead of broad snapshot testing

## Verification Steps

After implementation, verify the build in this order:

1. Install dependencies and generate Prisma client
2. Configure environment variables locally without committing secrets
3. Run Prisma migration against Neon
4. Start the development server and verify:
   - public home page loads
   - admin login works with env credentials
   - protected admin routes redirect correctly when logged out
   - DOCX upload creates editable draft questions
   - manual question editing works
   - survey publish makes the questionnaire visible publicly
   - one submission per email is enforced
   - admin responses list shows submitted answers
   - analytics page shows totals and per-question summaries
   - CSV and Excel exports download correctly
5. Run linting and automated tests

## Delivery Sequence

Implement in this order to reduce risk:

1. App scaffold and base tooling
2. Prisma schema and database connection
3. Auth/session utilities and middleware
4. Public survey rendering and submission
5. Admin question management with manual entry
6. DOCX upload and review flow
7. Responses, analytics, and exports
8. Tests and final verification
