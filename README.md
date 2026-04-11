# PSDA Form Platform

A Next.js full-stack application for Probability Statistic Data Analysis data collection.

## Features

- Public respondent form with required name and email
- One active survey at a time
- One submission per email for the active survey
- Admin login with environment-based credentials
- DOCX upload with question extraction and review workflow
- Manual draft editing and publish flow
- Responses dashboard with CSV and Excel export
- Essential analytics for counts and per-question distributions

## Environment

Create a local `.env` file based on `.env.example` and set:

- `DATABASE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

## Local Development

Install dependencies:

```bash
npm install
```

Generate Prisma client:

```bash
npm run prisma:generate
```

Run the latest migration:

```bash
npm run prisma:migrate -- --name init
```

Seed the initial draft survey:

```bash
npx tsx prisma/seed.ts
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` for the public form and `http://localhost:3000/admin` for the admin area.

## Verification

Run the quality checks:

```bash
npm run lint
npm run test
npm run build
```
