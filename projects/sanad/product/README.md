# Sanad

Sanad (سند) is a bilingual (English and Arabic) web application that guides beginners through practical repair, build, maintenance, and learning projects using verified documentation, clear safety rules, and step-by-step instructions.

## Requirements

- **Node.js 24 LTS** (see `.nvmrc`)
- **Microsoft Edge** (used for browser end-to-end tests)

## Setup

1. Install exact dependencies without running package install scripts:

   ```bash
   npm ci --ignore-scripts
   ```

2. Create a local environment file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` to add your settings (such as `BETTER_AUTH_SECRET` and `GEMINI_API_KEY`). The app runs without a Gemini API key, and AI features explain what is missing.

## Build and run

```bash
npm run build
npm start
```

For local development with hot reload:

```bash
npm run dev
```

## Checks

Run the standard verification suite (type generation + TypeScript check, ESLint, and Vitest unit tests):

```bash
npm run check
```

Individual commands:

- `npm run typecheck` — Next.js route type generation and TypeScript check
- `npm run lint` — ESLint checks
- `npm run test` — Vitest unit tests
- `npm run build` — Production Next.js build
- `npm run e2e` — Playwright end-to-end tests in Edge across phone, tablet, and desktop viewports
