/** Only paths inside this app, so a link can't send someone elsewhere after signing in. */
export function safeNext(next: unknown) {
  return typeof next === "string" && /^\/(?![/\\])[\w\-/]*$/.test(next) ? next : "/groups";
}
