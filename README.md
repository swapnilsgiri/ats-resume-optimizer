# ATS Resume Optimizer

Production-ready MVP for matching resumes to job descriptions, showing an ATS score, previewing an AI rewrite, and unlocking a downloadable optimized PDF through Razorpay.

## Tech Stack

- Next.js App Router with TypeScript
- TailwindCSS
- Next API routes on Node.js runtime
- OpenAI Chat Completions API with `gpt-4o-mini`
- `pdf-parse` for PDF parsing and `mammoth` for DOCX parsing
- Razorpay orders and signature verification
- `pdf-lib` for PDF generation
- Vitest unit tests

## Setup

```bash
npm install
cp .env.example frontend/.env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

```bash
OPENAI_API_KEY=sk...
OPENAI_MODEL=gpt-4o-mini
RAZORPAY_KEY_ID=rzp_test...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test...
APP_SECRET=replace-with-a-long-random-secret
MOCK_AI_REWRITE=false
```

For local UI testing without OpenAI billing, set:

```bash
MOCK_AI_REWRITE=true
```

Razorpay test mode credentials are still required for the full payment flow.

## User Flow

1. Visit the landing page and open the analyzer.
2. Upload a PDF or DOCX resume under 2MB.
3. Paste a job description and click `Analyze`.
4. Review ATS score, matched keywords, missing keywords, suggestions, and a partial rewrite preview.
5. Pay Rs. 149 through Razorpay.
6. After successful verification, view the full rewrite and download the optimized PDF.

## Architecture

- `/frontend` contains the Next.js app, pages, components, API routes, and browser helpers.
- `/services` contains parsing, text cleanup, keyword extraction, scoring, AI rewrite, and analysis orchestration.
- `/backend` contains Razorpay integration, encrypted paywall payloads, signed download tokens, and PDF generation.
- `/tests` contains focused unit tests for keyword matching, scoring, analysis, and payment verification.

The app is stateless. The full optimized resume is encrypted into `lockedPayload` after analysis. Payment verification decrypts it only after Razorpay signature and order checks pass, then returns a short-lived download token.

## Commands

```bash
npm run dev
npm run build
npm run typecheck
npm test
```

## Deployment

This repo is Vercel-compatible. Set the environment variables in Vercel, then deploy the root project. The included `vercel.json` points Vercel at the Next.js frontend workspace.
