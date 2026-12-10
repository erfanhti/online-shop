# AGENTS.md — Guide for AI Agents (Codex / Claude / Copilot) on the Next Shop Project

This file is the primary entry point for any AI tool working on this repo. Read this file and the relevant docs under `docs/` before making any changes.

## Project Overview

Next Shop (نکست شاپ) is a Persian-language, full-stack e-commerce application built as a portfolio project. It has three main surfaces:

- **Storefront** — public store (`src/app/(home)`)
- **User Dashboard** — customer account area (`src/app/dashboard`)
- **Admin Panel** — store management (`src/app/panel`)

## Tech Stack (fixed — do not suggest alternatives)

| Layer         | Technology                              |
| ------------- | --------------------------------------- |
| Framework     | Next.js 16 (App Router) + React 19      |
| Language      | TypeScript                              |
| Database      | MongoDB + Mongoose                      |
| Auth          | NextAuth (JWT strategy)                 |
| Validation    | Zod                                     |
| Styling       | Tailwind CSS, Mobile First Design       |
| UI/UX libs    | react-hot-toast, Recharts, lucide-react |
| Image hosting | Cloudinary (unsigned upload preset)     |
| Email         | Resend + @react-email/components        |
| Payments      | Zarinpal (sandbox)                      |
| Rate limiting | Upstash Redis REST API                  |
| Tests         | Vitest + mongodb-memory-server           |

Do not propose replacing any of these (e.g. Prisma instead of Mongoose, React Hook Form instead of manual forms) unless explicitly asked.

## Non-negotiable Rules

1. **All user-facing text must be in Persian** (error messages, toasts, labels, UI copy). Code, variable names, and comments stay in English.
2. The UI is RTL (`dir="rtl"`, `lang="fa"`). The project font is Vazirmatn.
3. For displayed numbers, use `e2p` (English digits → Persian digits) and `sp` (thousands separator + Persian digits) from `src/utils/replaceNumbers.ts` instead of raw `toLocaleString`, except for dates.
4. **Server Components + Server Actions** are the default pattern. Keep API Routes for framework handlers, external webhooks/callbacks, cron endpoints, streaming endpoints, and independent client fetches (`api/search`, `api/categories`, signup).
5. Any data returned from Mongoose that is passed to a Client Component must be serialized with `JSON.parse(JSON.stringify(data))`.
6. All application files must be fully typed — see `docs/CODING-STYLE.md`.
7. Deliver incrementally: implement and confirm files one at a time with the user rather than generating everything at once.
8. If there is architectural/design ambiguity before implementation, ask — do not guess.

## Documentation Map

- `docs/ARCHITECTURE.md` — folder structure, data-fetching patterns, Server/Client flow
- `docs/DATABASE.md` — Mongoose models, relations, transaction notes
- `docs/CODING-STYLE.md` — TypeScript rules, naming conventions, form/action patterns
- `docs/BUSINESS-RULES.md` — order/payment/wallet/coupon logic that must never be violated
- `README.md` — setup, environment variables, available routes, and project commands

## Useful Commands

```bash
npm run dev     # start dev server (with increased heap size)
npm run build   # production build
npm run start   # run production build
npm test        # run the Vitest suite once
npm run test:watch # run Vitest in watch mode
npx tsc --noEmit # check TypeScript
```

There is no lint script currently defined. Tests live in `tests/`; use `npm test` to run them. The test setup aliases the `server-only` marker to `tests/server-only.ts`.

## Security and Server Boundaries

- Treat every exported function in a `"use server"` file as a remotely callable entry point. Authenticate, authorize, and validate input inside it.
- Keep implementation-only financial and fulfillment logic in `src/services/*` modules guarded by `import "server-only"`. Public Server Actions should be thin, authorized wrappers.
- Wallet balances must only be mutated through `src/services/walletService.ts`; order stock and coupon fulfillment must use `src/services/orderFulfillmentService.ts` from verified payment flows.
- Signup and password-reset rate limits use Upstash Redis. Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in local and deployed server environments. These flows fail closed if rate-limit storage is unavailable; never expose the token to client code or commit `.env`.
- For request IP checks behind Vercel, use the platform-provided `x-real-ip` header. Do not trust a client-supplied first `x-forwarded-for` value in production.
- Public order tracking reveals only the order status and status history; do not add customer, address, product, or payment details to that response.
- Escape all user-provided MongoDB regex input with `escapeRegex` and bound query lengths and result counts.

## Before Every Pull/Commit

- Make sure new imports inside `"use server"` files are at the top of the file, not mid-file (Next.js constraint).
- Make sure any new Server Action returns a well-defined type (e.g. `SimpleActionResult` or a specific interface) — never `any`.
- Preserve the typing of files you edit and add proper new types instead of downgrading anything to `any`.
- Run the relevant tests and `npx tsc --noEmit`; run `npm run build` for broad Next.js route/configuration changes. Do not claim verification that was not run.

## Toast and Server Action Results

When a Client Component displays a toast from a `useActionState` result, the result must include a unique `actionId?: string | null`. The Server Action should generate that id for every invocation, including validation and error responses.

Use `src/hooks/useActionToast.ts` to display these messages. It records consumed action ids in session storage so a result preserved by Next.js navigation or Router Cache is not displayed again after remounting.

Keep redirects, session updates, modal closing, and other business side effects in their existing effects; `useActionToast` is responsible only for toast notifications. Actions that display a toast directly inside an event handler do not need this `actionId` flow.

The `actionId` exists because `useActionState` stores the last action result; that result is state, not a one-time event. Next.js navigation and cached segments can preserve and replay that state, which otherwise causes duplicate toasts.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cache Components and loading boundaries

`next.config.ts` enables `cacheComponents: true`. New routes must keep request-time work behind a nested React `Suspense` boundary so the route can prerender a static shell and stream dynamic content.

- Reads of `cookies()`, `headers()`, `connection()`, `params`, and `searchParams` that may block prerendering belong in a nested async Server Component rendered inside `<Suspense>`. Pass promise-based `params`/`searchParams` into that component instead of awaiting them at the page or layout root.
- Every streaming boundary needs a meaningful Persian fallback. Reuse `PageSkeleton` or `LayoutSkeleton` from `src/components/skeletons`; add a new variant only when the existing page shapes do not fit. Keep skeletons RTL-aware, responsive, and accessible with `aria-hidden` where appropriate.
- Prefer fixing the boundary with `Suspense` and a matching skeleton. Do not add `export const instant = false` as a default workaround; use it only for an intentional, documented route opt-out.

## Environment variables

- `.env.example` documents required and optional environment variable names; never copy real secrets into documentation.
- Upstash REST credentials are needed for signup and password-reset rate limiting, and also enable cross-instance notification delivery. Production signup/password reset return a temporary service error when Redis credentials or Redis itself are unavailable.
- `CRON_SECRET` protects `/api/cron/cleanup`; Vercel Cron calls must carry the matching bearer secret.
