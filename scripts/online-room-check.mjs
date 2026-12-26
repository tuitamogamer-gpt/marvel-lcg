import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createServer } from "vite";
import assert from "node:assert/strict";
import { resolve } from "node:path";

// Two real browser contexts, separate device storage, and the same API as
// the deployed game. Run locally without touching a user's private library.
const output = "output/online-room";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
process.env.ACCOUNTS_DB_PATH = resolve(".accounts", "online-room-check.sqlite");
for (const key of [
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "KV_REST_API_URL",
  "KV_REST_API_TOKEN",
  "ACCOUNTS_ORIGIN",
  "VERCEL",
])
  delete process.env[key];
const server = await createServer({
  mode: "room-test",
  envDir: false,
  server: {
    host: "127.0.0.1",
    port: 5292,
    strictPort: false,
    hmr: false,
    watch: null,
  },
  logLevel: "warn",
});
let browser;
const errors = [];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const state = (page) =>
  page.evaluate(() => JSON.parse(window.render_game_to_text()));
const revision = async (page, previous) =>
  page.waitForFunction(
    (n) => JSON.parse(window.render_game_to_text()).revision > n,
    previous,
  );

async function check(page, name) {
  await page.screenshot({ path: `${output}/${name}.png` });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  assert.equal(overflow, false, name);
  await page.evaluate(axe);
  const violations = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      })
    ).violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((n) => n.target),
    })),
  );
  assert.deepEqual(violations, [], name);
}

async function advance(page, target) {
  const n = (await state(page)).revision;
  await target.click();
  await revision(page, n);
}

async function settle(page) {
  for (let i = 0; i < 10; i++) {
    const proceed = page.locator("button[data-proceed]:visible").last();
    if (!(await proceed.isVisible())) return;
    await advance(page, proceed);
  }
  throw Error("Reviews did not settle");
}

try {
  await server.listen();
  const url = server.resolvedUrls.local[0];
  browser = await chromium.launch({ headless: true });
  const hostContext = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const host = await hostContext.newPage();
  // Exercise both clipboard paths without touching the system clipboard.
  await host.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          if (window.blockCopy) throw new Error("Clipboard denied");
          window.copiedText = text;
        },
      },
    });
  });
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  let joins = 0;
  for (const device of [host, guest]) {
    device.setDefaultTimeout(30000);
    device.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    device.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("404"))
        errors.push(m.text());
    });
    device.on("request", (request) => {
      if (
        request.method() === "POST" &&
        request.url().endsWith("/api/account") &&
        request.postDataJSON().action === "room.join"
      )
        joins++;
    });
    await device.goto(url + "?via=test#mission-setup", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await button(device, "Online co-op").click({ timeout: 60000 });
    assert.equal(new URL(device.url()).hash, "#mission-setup");
  }
  await check(guest, "01-phone-join");
  await button(host, "Add a second hero").click();
  await check(host, "02-host");
  const secondTab = await hostContext.newPage();
  await secondTab.goto(url, { waitUntil: "domcontentloaded" });
  await button(secondTab, "Online co-op").waitFor();
  await button(host, "Create room").click();
  await host.locator(".co-op-invite strong").waitFor();
  await button(secondTab, "Resume online co-op").waitFor();
  const code = await host.locator(".co-op-invite strong").textContent();
  await button(host, "Copy invite link").click();
  await host.getByText("Invite link copied", { exact: true }).waitFor();
  const invite = await host.evaluate(() => window.copiedText);
  assert.equal(invite, url + "#join=" + code.replaceAll("-", ""));
  await button(host, "Copy code").click();
  await host.getByText("Code copied", { exact: true }).waitFor();
  assert.equal(await host.evaluate(() => window.copiedText), code);
  await host.setViewportSize({ width: 320, height: 812 });
  await host.evaluate(() => {
    window.blockCopy = true;
  });
  await button(host, "Copy invite link").click();
  const fallback = host.getByLabel("Copy this link manually");
  await fallback.waitFor();
  assert.equal(await fallback.inputValue(), invite);
  assert.ok(
    await fallback.evaluate(
      (input) =>
        input.selectionStart === 0 && input.selectionEnd === input.value.length,
    ),
  );
  await check(host, "02b-manual-copy");
  await host.setViewportSize({ width: 1280, height: 900 });
  await host.evaluate(() => {
    window.blockCopy = false;
  });
  const previousSeat = await host.evaluate(() =>
    localStorage.getItem("champions.private-room.v1"),
  );
  const differentCode = code.startsWith("F") ? "111111111111" : "FFFFFFFFFFFF";
  await secondTab.goto(url + "#join=" + differentCode);
  await button(secondTab, "Dismiss invite").waitFor();
  assert.equal(new URL(secondTab.url()).hash, "");
  assert.equal(
    await secondTab.evaluate(() =>
      localStorage.getItem("champions.private-room.v1"),
    ),
    previousSeat,
  );
  await button(secondTab, "Dismiss invite").click();
  await secondTab.close();

  // Opening a shared link in-page and as a fresh navigation must never
  // claim a hero until the user explicitly presses Join room.
  await guest.goto(url + "?via=test" + new URL(invite).hash);
  await guest.getByText("You’re invited", { exact: true }).waitFor();
  assert.equal(guest.url(), url + "?via=test");
  assert.equal(await guest.getByLabel("Invite code").inputValue(), code);
  await button(guest, "Other room options").click();
  await guest.goto(invite, { waitUntil: "domcontentloaded" });
  await guest.getByText("You’re invited", { exact: true }).waitFor();
  assert.equal(guest.url(), url);
  assert.equal(await guest.getByLabel("Invite code").inputValue(), code);
  assert.equal(
    await guest.evaluate(() =>
      localStorage.getItem("champions.private-room.v1"),
    ),
    null,
  );
  await check(guest, "02c-phone-invitation");
  assert.equal(joins, 0);
  await button(guest, "Join room").click();
  await guest.locator(".co-op-watch").waitFor();
  assert.equal(joins, 1);
  await check(guest, "03-phone-waiting");
  await button(host, "Keep hand & begin").waitFor();
  await advance(host, button(host, "Keep hand & begin"));
  await settle(host);
  await button(guest, "Keep hand & begin").waitFor();
  await advance(guest, button(guest, "Keep hand & begin"));
  await settle(guest);
  await host.getByText("Your move", { exact: true }).waitFor();
  await settle(host);
  await button(host, "End hero turn").waitFor();
  await check(host, "04-desktop-turn");
  await advance(host, button(host, "End hero turn"));
  await settle(host);
  await guest.getByText("Your move", { exact: true }).waitFor();
  await settle(guest);
  const n = (await state(guest)).revision;
  await guest.reload({ waitUntil: "domcontentloaded" });
  await button(guest, "Resume online co-op").click();
  await button(guest, "End hero turn").waitFor();
  assert.equal((await state(guest)).revision, n);
  assert.equal((await state(guest)).seat, 1);
  await check(guest, "05-rejoined");
  guest.once("dialog", (d) => d.accept());
  await button(guest, "Leave room").click();
  await host.locator(".co-op-invite strong").waitFor();
  host.once("dialog", (d) => d.accept());
  await button(host, "Close room").click();
  await button(host, "Create room").waitFor();
  for (const device of [host, guest]) {
    assert.equal(
      await device.evaluate(() => localStorage.getItem("champions.save.v1")),
      null,
    );
    assert.equal(
      await device.evaluate(() =>
        JSON.parse(localStorage.getItem("champions.private-room.v1")),
      ),
      null,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed online co-op host, private links, clipboard fallback, seat preservation, explicit join, remote actions, handoff, reload, seat release, closure, seven layout and accessibility checks.",
  );
} finally {
  await browser?.close();
  await server.close();
}
