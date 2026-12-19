// Plays the whole story with several people in separate browsers.
// Needs the app on localhost:3000 with an EMPTY, disposable local database, and
// DATABASE_PROXY_URL / DATABASE_PROXY_TOKEN for that database. Uses Microsoft Edge.
// Pass a folder to save screenshots: node tests/e2e.mjs ./shots
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, devices } from "playwright-core";

const base = "http://localhost:3000";
const { DATABASE_PROXY_URL: dbUrl, DATABASE_PROXY_TOKEN: dbToken } = process.env;
assert(/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(dbUrl ?? ""), "Refusing to run against a database that isn't local");
const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });

const query = async (sql, params = []) => {
  const res = await fetch(new URL("/query", dbUrl), {
    method: "POST",
    headers: { Authorization: `Bearer ${dbToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ sql, params }),
  });
  const body = await res.json();
  assert(res.ok, JSON.stringify(body));
  return body.rows;
};
assert.equal((await query("select count(*) from user"))[0][0], 0, "The database must be empty");

const browser = await chromium.launch({ channel: "msedge" });
const problems = [];
let groupUrl, invite;
let passed = 0;
let blocked = false;
const check = async (name, fn) => {
  if (blocked) return;
  try {
    await fn();
    passed++;
    console.log(`  ok    ${name}`);
  } catch (error) {
    problems.push(name);
    if (!invite) blocked = true; // nothing else can work without a group
    console.log(`  FAIL  ${name}\n        ${String(error.message).split("\n").slice(0, 6).join("\n        ")}`);
  }
};

let people = 0;
async function visitor(phone = false) {
  const context = await browser.newContext({
    ...(phone ? devices["iPhone 13"] : { viewport: { width: 1100, height: 900 } }),
    defaultBrowserType: undefined,
    reducedMotion: "reduce",
    baseURL: base,
    // Each person gets their own address, as they would in real life.
    extraHTTPHeaders: { "x-forwarded-for": `10.0.0.${++people}` },
  });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/status of 4\d\d/.test(m.text()) && problems.push(`console: ${m.text()}`));
  return page;
}
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const confirm = async (page, open, yes) => {
  await button(page, open).click();
  await page.getByRole("alertdialog").getByRole("button", { name: yes, exact: true }).click();
};
const password = "correct-horse-battery";
const email = (name) => `${name.split(" ")[0].toLowerCase()}@example.test`;
async function signUp(page, name) {
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email(name));
  await page.getByLabel("Password").fill(password);
  await button(page, "Create account").click();
}
const addWish = async (page, text, url = "") => {
  await page.getByLabel("Add a wish").fill(text);
  await page.getByLabel("Link (optional)").fill(url);
  await button(page, "Add wish").click();
};
const wishFor = (name) => `secret wish of ${name}`;

const olive = await visitor();
const ben = await visitor(true);
const maria = await visitor(true);
const nikos = await visitor();
const eve = await visitor();

invite = "not yet";
await check("front page explains the app", async () => {
  await olive.goto("/");
  await olive.getByRole("heading", { level: 1 }).waitFor();
  await shot(olive, "01-front-desktop");
  await ben.goto("/");
  await shot(ben, "02-front-phone");
});
await check("signed out, private pages go to sign-in", async () => {
  for (const path of ["/groups", "/groups/new", "/settings", "/settings/system", "/settings/export"]) {
    await olive.goto(path);
    assert.match(olive.url(), /\/sign-in$/, path);
  }
});
invite = undefined;
await check("organiser signs up and starts a group", async () => {
  await olive.goto("/");
  await olive.getByRole("link", { name: "Start a group" }).click();
  await signUp(olive, "Olive Organiser");
  await olive.waitForURL(`${base}/groups/new`);
  await olive.getByRole("link", { name: "My groups" }).click();
  await olive.getByText("No groups yet").waitFor();
  await shot(olive, "03-no-groups");
  await olive.getByRole("link", { name: "Start a group" }).click();
  await olive.getByLabel("Group name").fill("Family Christmas");
  await olive.getByLabel("Budget").fill("About 20 euros");
  await olive.getByLabel("Gift exchange date").fill("2026-12-24");
  await button(olive, "Start the group").click();
  await olive.getByRole("heading", { name: "Family Christmas" }).waitFor();
  groupUrl = olive.url();
  invite = await olive.getByLabel("Invite link").inputValue();
  assert.match(invite, /^http:\/\/localhost:3000\/join\/[\w-]{22}$/);
  await olive.getByText("You need 2 more people").waitFor();
  assert.equal(await button(olive, "Draw names").count(), 0);
});
await check("invite page names the organiser but no members", async () => {
  await ben.goto(invite);
  await ben.getByRole("heading", { name: "Olive Organiser invited you to Family Christmas" }).waitFor();
  await shot(ben, "04-invite-phone");
});
for (const [page, name] of [[ben, "Ben Brother"], [maria, "Maria Cousin"], [nikos, "Nikos Uncle"]]) {
  await check(`${name} joins from the link`, async () => {
    await page.goto(invite);
    await page.getByRole("link", { name: "Join the group" }).click();
    await signUp(page, name);
    await button(page, "Join the group").click();
    await page.waitForURL(groupUrl);
    await page.getByText("Organised by Olive Organiser").waitFor();
    assert.equal(await button(page, "Draw names").count(), 0);
    assert.equal(await page.getByLabel("Invite link").count(), 0);
  });
}
await check("a member can leave before the draw, and come back", async () => {
  await confirm(nikos, "Leave this group", "Leave group");
  await nikos.waitForURL(`${base}/groups`);
  assert.equal((await nikos.goto(groupUrl)).status(), 404);
  await nikos.goto(invite);
  await button(nikos, "Join the group").click();
  await nikos.waitForURL(groupUrl);
  await nikos.getByText("Olive Organiser will draw the names").waitFor();
});
await check("a stranger can't open the group or the system page", async () => {
  await eve.goto("/sign-up");
  await signUp(eve, "Eve Stranger");
  await eve.getByText("No groups yet").waitFor();
  for (const path of [groupUrl, "/settings/system"]) {
    const res = await eve.goto(path);
    assert.equal(res.status(), 404, path);
    assert(!(await eve.content()).includes("Family Christmas"));
  }
  assert.equal(await eve.locator("footer").count(), 1, "one footer");
  await shot(eve, "05-not-found");
  const html = await (await eve.request.get(invite)).text();
  for (const name of ["Ben Brother", "Maria Cousin", "Nikos Uncle"]) assert(!html.includes(name), `${name} leaked`);
});
await check("wish lists: add, refuse a bad link, edit, remove", async () => {
  await addWish(maria, "Draft", "https://www.example.com/socks");
  await maria.getByText("See link (example.com)").waitFor();
  await button(maria, "Edit Draft").click();
  assert(await maria.getByLabel("Wish", { exact: true }).evaluate((e) => e === document.activeElement), "the cursor is in the wish");
  await maria.getByLabel("Wish", { exact: true }).fill(wishFor("Maria"));
  await button(maria, "Save wish").click();
  await maria.getByText(wishFor("Maria")).waitFor();
  await addWish(maria, "Trap", "javascript:alert(1)");
  await maria.getByText("Links should start with https://").waitFor();
  assert.equal(await maria.getByLabel("Add a wish").inputValue(), "Trap", "typed text is kept");
  await addWish(maria, "Mistake");
  await confirm(maria, "Remove Mistake", "Remove wish");
  await maria.getByText("Mistake", { exact: true }).waitFor({ state: "detached" });
  for (const [page, name] of [[olive, "Olive"], [ben, "Ben"]]) {
    await page.goto(groupUrl);
    await addWish(page, wishFor(name));
    await page.getByText(wishFor(name)).waitFor();
  }
  await shot(maria, "06-group-phone");
});
await check("before the draw, nobody can see anybody else's wishes", async () => {
  const html = await (await olive.request.get(groupUrl)).text();
  assert(html.includes(wishFor("Olive")) && !html.includes(wishFor("Maria")) && !html.includes(wishFor("Ben")));
});
await check("organiser keeps a couple apart, and only they see it", async () => {
  await olive.goto(groupUrl);
  await olive.getByLabel("First person").selectOption({ label: "Olive Organiser" });
  await olive.getByLabel("Second person").selectOption({ label: "Ben Brother" });
  await button(olive, "Keep apart").click();
  await olive.getByText("Olive Organiser and Ben Brother").waitFor();
  await shot(olive, "07-group-organiser");
  await olive.getByLabel("First person").selectOption({ label: "Olive Organiser" });
  await olive.getByLabel("Second person").selectOption({ label: "Maria Cousin" });
  await button(olive, "Keep apart").click();
  await olive.getByText("One of them is already in a couple.").waitFor();
  assert.equal((await query("select count(*) from couples"))[0][0], 1);
  assert(!(await (await ben.request.get(groupUrl)).text()).includes("Couples"));
});

const truth = async () =>
  Object.fromEntries(
    await query(
      "select gu.name, ru.name from matches x join members g on g.id = x.giver_id join user gu on gu.id = g.user_id join members r on r.id = x.receiver_id join user ru on ru.id = r.user_id",
    ),
  );
const everyone = [[olive, "Olive Organiser"], [ben, "Ben Brother"], [maria, "Maria Cousin"], [nikos, "Nikos Uncle"]];
const assertFair = (matches) => {
  const names = everyone.map(([, n]) => n).sort();
  assert.deepEqual(Object.keys(matches).sort(), names);
  assert.deepEqual(Object.values(matches).sort(), names);
  for (const [g, r] of Object.entries(matches)) assert.notEqual(g, r);
  assert(matches["Olive Organiser"] !== "Ben Brother" && matches["Ben Brother"] !== "Olive Organiser", "couple kept apart");
};

await check("two draws pressed at once still give one fair draw", async () => {
  const second = await olive.context().newPage();
  await nikos.goto(groupUrl); // stays open, out of date, for the next check
  for (const page of [olive, second]) {
    await page.goto(groupUrl);
    await button(page, "Draw names").click();
  }
  await shot(olive, "08-draw-dialog");
  await Promise.all([olive, second].map((p) => p.getByRole("alertdialog").getByRole("button", { name: "Draw names", exact: true }).click()));
  await olive.waitForTimeout(2500);
  await second.close();
  assertFair(await truth());
});
await check("after the draw, an out-of-date page can't be used to leave", async () => {
  await confirm(nikos, "Leave this group", "Leave group");
  await nikos.getByText("The names have already been drawn, so this can't change now.").waitFor();
  assert.equal((await query("select count(*) from members"))[0][0], 4);
});
await check("after the draw, the invite link is closed", async () => {
  await eve.goto(invite);
  await eve.getByText("this group is closed").waitFor();
});
await check("a sealed gift gives nothing away to the browser", async () => {
  const matches = await truth();
  const ids = Object.fromEntries(await query("select u.name, m.id from members m join user u on u.id = m.user_id"));
  for (const [page, name] of everyone) {
    const html = await (await page.request.get(groupUrl)).text();
    assert(html.includes("Open your gift"));
    const others = everyone.map(([, n]) => n).filter((n) => n !== name);
    for (const other of others) assert(!html.includes(wishFor(other.split(" ")[0])), `${name} can read ${other}'s wishes`);
    // The match must not stand out from the other members in the page's data.
    const count = (n) => html.split(ids[n]).length;
    const plain = others.filter((n) => n !== matches[name]).map(count);
    assert(plain.includes(count(matches[name])), `${name}'s page treats their match differently`);
    const file = await (await page.request.get("/settings/export")).json();
    assert.equal(file.groups[0].youAreBuyingFor, undefined);
  }
});
await check("everyone opens exactly their own match", async () => {
  const matches = await truth();
  for (const [page, name] of everyone) {
    await page.goto(groupUrl);
    if (name === "Maria Cousin") await shot(page, "09-sealed-phone");
    if (name === "Maria Cousin") await page.locator("main button[aria-hidden]").click(); // taps the box itself
    else await button(page, "Open your gift").click();
    await page.getByRole("heading", { level: 2, name: matches[name] }).waitFor();
    const html = await (await page.request.get(groupUrl)).text();
    for (const [, other] of everyone) {
      if (other === name || other === "Nikos Uncle") continue;
      assert.equal(html.includes(wishFor(other.split(" ")[0])), other === matches[name], `${name} and ${other}'s wishes`);
    }
    const file = await (await page.request.get("/settings/export")).json();
    assert.equal(file.groups[0].youAreBuyingFor, matches[name]);
  }
  await shot(maria, "10-match-phone");
  await shot(olive, "11-match-organiser");
});
await check("drawing again seals every gift and stays fair", async () => {
  await confirm(olive, "Draw again", "Draw again");
  await button(olive, "Open your gift").waitFor();
  assertFair(await truth());
  await ben.goto(groupUrl);
  await button(ben, "Open your gift").waitFor();
});
await check("deleting an account undoes the draw and tells the group", async () => {
  const sneaky = await nikos.request.post("/api/auth/delete-user", { data: {}, headers: { origin: base } });
  assert.equal(sneaky.status(), 400, "the server insists on the password");
  await nikos.goto("/settings/account");
  await button(nikos, "Delete my account").click();
  await nikos.getByLabel("Type your email to confirm").fill("wrong@example.test");
  await nikos.getByLabel("Password").fill(password);
  await button(nikos, "Delete my account for good").click();
  await nikos.getByText("That isn't the email on this account.").waitFor();
  await nikos.getByLabel("Type your email to confirm").fill(email("Nikos"));
  await button(nikos, "Delete my account for good").click();
  await nikos.waitForURL(`${base}/`);
  assert.equal((await query("select count(*) from user where email = ?", [email("Nikos")]))[0][0], 0);
  assert.equal((await query("select count(*) from matches"))[0][0], 0);
  await ben.goto(groupUrl);
  await ben.getByText("The draw was undone").waitFor();
});
await check("an impossible draw is explained", async () => {
  await olive.goto(groupUrl);
  await confirm(olive, "Draw names", "Draw names");
  await olive.getByText("there's no way for everyone to get someone").waitFor();
  assert.equal((await query("select count(*) from matches"))[0][0], 0);
  await button(olive, "Cancel").click();
});
await check("undoing a draw opens the group again", async () => {
  await confirm(olive, "Remove Olive Organiser and Ben Brother", "Remove couple");
  await olive.getByText("Olive Organiser and Ben Brother", { exact: true }).waitFor({ state: "detached" });
  await confirm(olive, "Draw names", "Draw names");
  await confirm(olive, "Undo the draw", "Undo the draw");
  await olive.getByLabel("Invite link").waitFor();
  assert.equal((await query("select count(*) from matches"))[0][0], 0);
});
await check("a removed person is out, and the old link stops working", async () => {
  await confirm(olive, "Remove Ben Brother", "Remove them");
  await olive.getByText("Who's in (2)").waitFor();
  assert.equal((await ben.goto(groupUrl)).status(), 404);
  assert.equal((await ben.goto(invite)).status(), 404);
  assert.notEqual(await olive.getByLabel("Invite link").inputValue(), invite);
});
await check("settings: rename, change password, see devices", async () => {
  await olive.goto("/settings");
  await olive.getByLabel("Name").fill("Olive Renamed");
  await button(olive, "Save name").click();
  await olive.getByText("Name saved.").waitFor();
  assert.equal(await olive.getByRole("link", { name: "Profile" }).getAttribute("aria-current"), "page");
  assert.equal((await query("select name from user where email = ?", [email("Olive")]))[0][0], "Olive Renamed");
  const other = await visitor();
  await other.goto("/sign-in");
  await other.getByLabel("Email").fill(email("Olive"));
  await other.getByLabel("Password").fill(password);
  await button(other, "Sign in").click();
  await other.getByRole("heading", { name: "My groups" }).waitFor();
  await olive.goto("/settings/security");
  await olive.getByText("This device").waitFor();
  await shot(olive, "12-security");
  await olive.getByLabel("Current password").fill(password);
  await olive.getByLabel("New password").fill(`${password}-2`);
  await button(olive, "Change password").click();
  await olive.getByText("Password saved.").waitFor();
  await other.goto("/groups");
  assert.match(other.url(), /sign-in/, "the other device was signed out");
});
await check("only the owner sees the system page, and it names no matches", async () => {
  await olive.goto("/settings/system");
  await olive.getByText("What's happened").waitFor();
  await olive.getByText("A deleted account deleted their account").waitFor();
  await olive.getByText("Maria Cousin signed up").waitFor();
  await shot(olive, "13-system");
  const html = await olive.content();
  assert(!html.includes(process.env.DATABASE_PROXY_TOKEN) && !html.includes(process.env.BETTER_AUTH_SECRET ?? "unset"));
  await maria.goto("/settings");
  assert.equal(await maria.getByRole("link", { name: "System" }).count(), 0);
});
await check("when the organiser leaves, the group passes on", async () => {
  await olive.goto(groupUrl);
  await confirm(olive, "Leave this group", "Leave group");
  await olive.waitForURL(`${base}/groups`);
  await maria.goto(groupUrl);
  await maria.getByText("You organise this group").waitFor();
  await confirm(maria, "Leave this group", "Leave group");
  await maria.waitForURL(`${base}/groups`);
  assert.equal((await query("select count(*) from groups"))[0][0], 0);
});
await check("links can't send people to another site after signing in", async () => {
  await eve.goto("/sign-in?next=//evil.example");
  assert.equal(eve.url(), `${base}/groups`);
});

await browser.close();
console.log(`\n${passed} passed, ${problems.length} problems`);
for (const p of problems) console.log(`  - ${p}`);
process.exit(problems.length ? 1 : 0);
