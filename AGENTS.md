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
