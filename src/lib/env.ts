// Where this copy of the app lives. Preview deployments have no fixed address,
// so they use the one Vercel gives them.
const isPreview = process.env.VERCEL_ENV === "preview";
const vercelUrls = [process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL]
  .filter(Boolean)
  .map((host) => `https://${host}`);

export const appUrl = (
  (isPreview ? vercelUrls[0] : undefined) ??
  process.env.APP_URL ??
  process.env.BETTER_AUTH_URL ??
  "http://localhost:3000"
).replace(/\/$/, "");

export const trustedOrigins = isPreview ? vercelUrls : [appUrl];

// Google only accepts redirects to addresses registered in advance, which
// rules out previews.
export const googleEnabled =
  !isPreview && Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
