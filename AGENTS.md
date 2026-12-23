# Agent guidelines

Refer to [VISION.md](VISION.md) for the project goals, who it's for and the wish list.

## Workflow

- All changes require a GitHub issue. If an issue does not exist, create it.
- All changes should be made on a feature branch, with a resulting pull request once done.
- Never change the main/`master` branch directly.
- Attach test evidence and screenshots to the pull request.

## Vercel and environments

- Use the Vercel CLI to set up project dependencies (databases, storage, other services) for development, preview and production.
- Do not use Neon or Docker, including for local development.
- For databases, use Cloudflare (Workers and its database products) or Google products.
- The agent manages environment variables on the user's behalf, through the Vercel CLI, in all three environments. Don't ask the user to set them by hand.
- Never commit environment variable values or print them in chat, issues or pull requests.
- The repository is public. Commit with a GitHub `noreply` address, and never put a real person's email or name in code, tests or screenshots.

## The app

A free Secret Santa for families, friends and teams. Next.js (App Router), TypeScript,
Tailwind, shadcn/ui, Drizzle, Better Auth, Cloudflare D1. Hosted on Vercel.

**Design system: [DESIGN.md](DESIGN.md). Read it before changing any page or component.**
Colours, type, spacing and corners come from its tokens.

### Commands

- `npm run dev`: run the app. Get the development settings first with `vercel env pull .env.local`.
- `npm test`: unit tests, in `src/**/*.test.ts`.
- GitHub runs lint, types and unit tests on every pull request. Keep the tests few: core functionality only.
- `npm run lint`
- `npm run db:generate`: write a migration after changing `src/lib/db/schema.ts`. Read it before applying.
- `npm run db:migrate`: apply migrations. `npm run build` does this first, so every deployment updates its own database.

### Rules the code depends on

- **Matches are secret.** Read them for display only through `getMyMatch`, which takes the signed-in
  person's id. Never log, count or export who drew whom, and send nothing about a match to the browser before
  the gift is opened. Organisers get no exception.
- The current person always comes from the session, never from a form, URL or request body.
- Server actions in `groups/actions.ts` start with `asMember` or `asOrganiser`.
- `db.transaction()` doesn't work over the database Worker. Use `db.batch()`, which is all-or-nothing.
- Joining, leaving and removing check "not drawn yet" inside the SQL statement, so they can't race the draw.
- Migrations only, never `drizzle-kit push`. Don't edit a migration that has been applied, or `auth-schema.ts`:
  regenerate that with `npx auth@latest generate --config src/lib/auth.ts --output src/lib/db/auth-schema.ts`.
- The app sends no email yet, so nothing may assume a password account's address is verified.
- Admins come from `ADMIN_EMAILS`, checked once when an account is created, and only for addresses Google has verified.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
