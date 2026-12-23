# 🎁 Secret Santa

[![CI](https://github.com/mvlachak/secretsanta/actions/workflows/ci.yml/badge.svg)](https://github.com/mvlachak/secretsanta/actions/workflows/ci.yml)

A free Secret Santa for families, friends and teams, dressed up as a cosy 8-bit game.
Share a link, write wish lists, and draw names without anyone seeing more than their
own match.

**[Try it live](https://secretsanta-psi-inky.vercel.app)**

![The front page: a pixel-art gift above the words "Secret Santa, and the secret stays secret", with a snowy village below](docs/screenshots/front.png)

> I built this by following a tutorial by [Leon van Zyl](https://www.youtube.com/@leonvanzyl),
> working with Claude Code. The 8-bit look is my own original design.
> [More on who did what](#credits).

## What it does

- **Groups and invite links.** Start a group, set a budget and a date, and send one link.
- **Wish lists.** Only the person who draws you sees yours.
- **A fair draw.** Everyone gives one gift and gets one. Couples can be kept apart.
- **A gift to open.** Your match stays wrapped until you open it.
- **Your data is yours.** Download it or delete your account from Settings.
- **Made for phones,** with email or Google sign-in.

| Joining | Before opening | After opening |
| :---: | :---: | :---: |
| <img src="docs/screenshots/invite.png" width="240" alt="An invitation to join a group, on a phone"> | <img src="docs/screenshots/sealed.png" width="240" alt="A wrapped pixel-art gift with a button to open it"> | <img src="docs/screenshots/match.png" width="240" alt="The opened gift, showing who to buy for and their wish list"> |

<details>
<summary>What the organiser sees</summary>

![The organiser's page, with the draw, invite link, wish list, members and couples](docs/screenshots/group.png)

</details>

## How matches stay secret

- The app reads a match for display in one place, which only accepts the signed-in person's own id.
- Organisers get no exception. They can't look up anyone else's match.
- Nothing about a match reaches the browser before the gift is opened.
- The activity log records that a draw happened, never who drew whom.
- Joining and leaving are checked inside the database, so nobody can slip in during a draw.

Whoever runs a copy of the app can still open its database, and the
[privacy page](https://secretsanta-psi-inky.vercel.app/privacy) says so.

## How it's built

```mermaid
flowchart LR
  Browser -->|HTTPS| App["Next.js app<br>on Vercel"]
  App -->|SQL with a secret token| Worker["Cloudflare Worker"]
  Worker --> DB[("Cloudflare D1")]
  App -.->|optional sign-in| Google
```

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Drizzle, Better Auth and Cloudflare D1.
The artwork is drawn in code from rows of characters, in [`src/components/pixel`](src/components/pixel).

## Run your own copy

You need Node.js 22.18 or newer, and a free Cloudflare account for the database.

1. Install the packages:

   ```bash
   git clone https://github.com/mvlachak/secretsanta.git
   cd secretsanta
   npm install
   ```

2. Create a D1 database, put its name and id in
   [`wrangler.jsonc`](cloudflare/db-worker/wrangler.jsonc), then deploy the
   [database Worker](cloudflare/db-worker/README.md) and give it a `DB_TOKEN` secret.
3. Copy `.env.example` to `.env.local` and fill it in.
4. Create the tables and start the app:

   ```bash
   node --env-file=.env.local scripts/migrate.ts
   npm run dev
   ```

Then open http://localhost:3000.

To see the System page, put your Google address in `ADMIN_EMAILS` before you first sign
in with Google.

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests |
| `npm run lint` | Code style |
| `npm run typecheck` | Types |
| `npm run build` | Updates the database, then builds for production |

## More

- [VISION.md](VISION.md): what it's for
- [DESIGN.md](DESIGN.md): how it looks, and why
- [AGENTS.md](AGENTS.md): rules for working on the code, for people and AI agents
- [SECURITY.md](SECURITY.md): how to report a problem privately

## Credits

- **[Leon van Zyl](https://www.youtube.com/@leonvanzyl)** made the tutorial this project
  follows. His own version is [secret-santa-tutorial](https://github.com/leonvanzyl/secret-santa-tutorial).
- **The 8-bit look** is my own original design: the pixel characters, gift, snowy village,
  colours and [design system](DESIGN.md).
- **Claude Code** helped write the code.
- The fonts are [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) and
  [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next).

This is a personal project, not an official part of the tutorial.
