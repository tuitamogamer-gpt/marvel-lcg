import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";
const root = "output/team-features";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 850 },
  reducedMotion: "reduce",
});
const button = (name) => page.getByRole("button", { name, exact: true });
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = process.env.BASE_URL || "http://127.0.0.1:5174";
const records = Array.from({ length: 8 }, (_, i) => ({
  id: "example-" + i,
  date: new Date(2026, 0, 20 - i).toISOString(),
  heroes:
    i % 2
      ? [{ heroId: "iron_man", aspect: "aggression" }]
      : [
          { heroId: "spider_man", aspect: "justice" },
          { heroId: "captain_marvel", aspect: "aggression" },
        ],
  villainId: i % 2 ? "klaw" : "rhino",
  difficulty: i % 3 ? "standard" : "expert",
  round: 3 + i,
  seed: i + 5,
  heroic: 0,
  outcome: i === 1 || i === 4 ? "lost" : "won",
}));
async function capture(name, selector) {
  await page.evaluate(() => document.fonts.ready);
  if (selector) {
    const region = page.locator(selector).first();
    assert.ok(
      await region.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      name + " overflow",
    );
    await region.screenshot({ path: root + "/" + name + ".png" });
  } else await page.screenshot({ path: root + "/" + name + ".png" });
}
async function audit() {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
    });
  const errors = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      })
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  assert.deepEqual(errors, []);
}
async function settle() {
  for (let i = 0; i < 28; i++) {
    const game = await saved();
    if (!game.review || game.activePlayerId !== game.players[0].id) return;
    await page.locator("button[data-proceed]:visible").last().click();
  }
  throw Error("Review did not settle");
}
try {
  page.setDefaultTimeout(18000);
  await page.goto(base, { timeout: 90000, waitUntil: "domcontentloaded" });
  await button("Play now").waitFor({ timeout: 60000 });
  await page.evaluate(
    (history) =>
      localStorage.setItem("champions.history.v1", JSON.stringify(history)),
    records,
  );
  await page.reload({ timeout: 60000 });
  await button("Mission records").click();
  await button("Win rates").click();
  await page.getByLabel("Compare by").selectOption("Aspect");
  assert.equal(await page.locator(".win-rates tbody tr").count(), 2);
  await capture("rates", ".records-modal");
  await audit();
  await button("Awards").click();
  assert.equal(await page.locator(".award-board li").count(), 8);
  await capture("awards", ".records-modal");
  await audit();
  await page.setViewportSize({ width: 320, height: 720 });
  await button("Challenges").click();
  await capture("phone", ".records-modal");
  await audit();
  await button("Load weekly").click();
  assert.match(await page.locator("#mission-seed").inputValue(), /^weekly-/);
  await page.reload();
  await button("View 40-card deck").click();
  await page.locator(".draw-odds summary").click();
  await page.locator(".odds-controls select").first().selectOption("multi");
  await page.locator(".odds-controls select").last().selectOption("2");
  await page.getByLabel("Cards drawn").fill("40");
  const before = page.getByLabel("Before mulligan", { exact: true });
  const after = page.getByLabel("After one mulligan", { exact: true });
  assert.equal(await before.innerText(), "100%");
  assert.equal(await after.innerText(), "100%");
  await page.getByLabel("Cards drawn").fill("6");
  assert.ok(
    parseFloat(await after.innerText()) > parseFloat(await before.innerText()),
  );
  await page.getByLabel("Mulligan limit").fill("0");
  assert.equal(await before.innerText(), await after.innerText());
  await button("Reset to opening hand").click();
  assert.equal(await page.getByLabel("Mulligan limit").inputValue(), "6");
  await capture("odds", ".draw-odds");
  await audit();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 850 });
  await page
    .getByRole("button", { name: /Card library/i })
    .first()
    .click();
  await page.locator(".local-library>summary").click();
  const input = page.getByLabel("Import local cards or artwork");
  const file = {
    name: "custom.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify([
        { name: "Example card", code: "custom01", text: "Private test entry." },
      ]),
    ),
  };
  const image = {
    name: "63022.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    ),
  };
  await input.setInputFiles([file, image]);
  await page.getByText("Imported 2 card faces.", { exact: true }).waitFor();
  await page.reload();
  await page
    .getByRole("button", { name: /Card library/i })
    .first()
    .click();
  await page.locator(".local-library>summary").click();
  await page.getByText(/Example card · custom01/).click();
  await page.getByText("Private test entry.").waitFor();
  assert.equal(
    await page.locator(".private-faces img[src^='blob:']").count(),
    1,
  );
  await capture("import", ".local-library");
  page.on("dialog", (d) => d.accept());
  await button("Remove local entry").click();
  await page.getByText("Removed custom01.").waitFor();
  for (const hero of ["Elektra", "Iron Fist"]) {
    await page.reload();
    await page.getByLabel("Search playable heroes").fill(hero);
    await page.locator(".hero-tile").filter({ hasText: hero }).first().click();
    await button("Play now").click();
    await button("Keep hand & begin").click();
    await settle();
    const s = await saved();
    assert.equal(s.heroId, hero.toLowerCase().replace(" ", "_"));
    if (hero === "Elektra") assert.equal(s.elektra.ninja.length, 6);
    await page
      .locator(
        hero === "Elektra"
          ? '[aria-label="Ninja deck and boost cards"]'
          : '[aria-label="Chi counters"]',
      )
      .waitFor();
    await capture(s.heroId);
    await page.evaluate(() => localStorage.removeItem("champions.save.v1"));
  }
  await page.reload();
  await button("2 heroes").click();
  await page.locator(".bot-setup button").click();
  await page.locator("#mission-seed").fill("54");
  await capture("teammates", "#mission-setup");
  await button("Play now").click();
  await button("Keep hand & begin").click();
  await settle();
  await page.waitForFunction(() => {
    const g = JSON.parse(localStorage.getItem("champions.save.v1"));
    return g?.phase === "player" && g.activePlayerId === g.players[0].id;
  });
  await settle();
  await button("End hero turn").click();
  await settle();
  await page.locator(".bot-controls.acting").waitFor();
  await button("Pause AI").click();
  await button("Resume AI").waitFor();
  await capture("paused");
  await button("Resume AI").click();
  await page.waitForFunction(
    () => {
      const g = JSON.parse(localStorage.getItem("champions.save.v1"));
      return g?.activePlayerId === g?.players[0].id || g?.phase === "villain";
    },
    {},
    { timeout: 45000 },
  );
  assert.deepEqual(errors, []);
  console.log(
    "Records, achievements, weekly setup, draw odds, private files, both pack starts and AI handoff passed.",
  );
} catch (e) {
  await page.screenshot({ path: root + "/error.png" });
  console.error(errors);
  throw e;
} finally {
  await browser.close();
}
