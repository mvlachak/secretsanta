/** The longest name the forms accept. The server cuts anything longer. */
export const MAX_NAME = 50;

export const cleanName = (name: string) => [...name.trim()].slice(0, MAX_NAME).join("").trim() || "Someone";

/**
 * Only an address its owner has proved is theirs counts. Google proves it.
 * Signing up with a password doesn't, because we send no email.
 */
export function isListedAdmin(user: { email: string; emailVerified?: boolean | null }, list = "") {
  const admins = list.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  return user.emailVerified === true && admins.includes(user.email.toLowerCase());
}
