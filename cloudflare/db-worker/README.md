# Database Worker

The app runs on Vercel and its data lives in Cloudflare D1. This Worker is the
only way between the two: it accepts SQL over HTTPS from callers holding the
secret token. There is one Worker and one database each for `development`,
`preview` and `production`.

Vercel holds two variables per environment:

- `DATABASE_PROXY_URL`: the Worker's address
- `DATABASE_PROXY_TOKEN`: matches the Worker's `DB_TOKEN` secret. Server-side
  only; never expose it to the browser.

Run from this folder:

    npx wrangler deploy --env development

Test from the project root:

    vercel env run -e development -- node cloudflare/db-worker/test.mjs

Vercel doesn't let the preview and production tokens be read back. To test
those, generate a new token and set it in both places first.
