import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const out = "output/mission-records";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 850 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const dialog = page.getByRole("dialog", { name: "Mission records" });
const matches = dialog.locator(".record-match");
const select = (type) => dialog.getByLabel("Filter records by " + type);
const open = async () => {
  await button("Mission records").click();
  await dialog.waitFor();
  await dialog.locator(".city-scene img").evaluate((img) => img.decode());
};
const capture = async (name) => {
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await dialog.evaluate((d) =>
      [
        d,
        ...d.querySelectorAll(".records-body,.record-overview,.record-form"),
      ].every((el) => el.scrollWidth <= el.clientWidth + 1),
    ),
  );
  await page.screenshot({ path: out + "/" + name + ".png" });
};
const audit = async () => {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
    });
  const violations = await page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    });
    return report.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]);
  });
  assert.deepEqual(violations, []);
};
const save = () =>
  page.evaluate(() => localStorage.getItem("champions.save.v1"));
const records = Array.from({ length: 13 }, (_, i) => ({
  id: "result-" + i,
  date: new Date(Date.UTC(2026, 3, 22 - i)).toISOString(),
  heroes:
    i % 2
      ? [{ heroId: "iron_man", aspect: "aggression" }]
      : [
          { heroId: "spider_man", aspect: "justice" },
          { heroId: "iron_man", aspect: "aggression" },
        ],
  villainId: i % 2 ? "klaw" : "rhino",
  round: i + 1,
  seed: 1500 + i,
  ...(i === 0 && {
    stats: {
      damageDealt: 39,
      damageTaken: 6,
      threatRemoved: 11,
      threatPlaced: 9,
      cardsPlayed: 8,
      enemiesDefeated: 5,
    },
  }),
  outcome: i % 3 ? "won" : "lost",
  difficulty: i % 2 ? "expert" : "standard",
  heroic: 0,
}));
try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await open();
  await dialog.getByText("No completed missions yet").waitFor();
  await page.waitForFunction(
    () => document.querySelector(".records-modal video")?.currentTime > 0,
  );
  await capture("empty");
  await page.keyboard.press("Escape");
  await button("Play now").click();
  await button("Keep hand & begin").click();
  const original = await save();
  assert.ok(original);
  await page.evaluate(
    (r) => localStorage.setItem("champions.history.v1", JSON.stringify(r)),
    records,
  );
  await page.reload();
  await open();
  await matches.first().waitFor();
  assert.equal(await matches.count(), 13);
  assert.equal(await dialog.locator("dd").first().innerText(), "62%");
  await dialog.locator(".record-bars button").last().click();
  assert.equal(await matches.first().getAttribute("aria-expanded"), "true");
  assert.equal(
    await dialog.locator(".result-stats dd").first().innerText(),
    "39",
  );
  await capture("records");
  await audit();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await dialog.locator("video").waitFor({ state: "detached" });
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 600 : 860 });
    await capture("records-" + width);
  }
  await audit();
  await select("hero").selectOption("spider_man");
  assert.equal(await matches.count(), 7);
  await select("difficulty").selectOption("expert");
  assert.equal(await matches.count(), 0);
  await button("Show all missions").click();
  await select("villain").selectOption("klaw");
  assert.equal(await matches.count(), 6);
  await matches.last().click();
  assert.equal(await dialog.locator(".result-stats").count(), 0);
  await button("Load setup").click();
  await dialog.waitFor({ state: "detached" });
  assert.equal(await page.locator("#mission-seed").inputValue(), "1511");
  const state = await page.evaluate(() =>
    JSON.parse(window.render_game_to_text()),
  );
  assert.equal(state.selectedVillain, "Klaw");
  assert.equal(state.selectedHero, "Iron Man");
  assert.equal(await save(), original);
  await page.route("**/api/account", (route) =>
    route.fulfill({
      json: {
        storage: "local",
        user: {
          id: "tester",
          username: "tester",
          displayName: "Tester",
          createdAt: records[0].date,
        },
        library: {
          decks: [],
          missions: records.slice(0, 2).map((r, i) => ({
            ...r,
            updatedAt: r.date,
            outcome: i ? "won" : "active",
          })),
        },
      },
    }),
  );
  await page.reload();
  await open();
  await matches.first().waitFor();
  assert.equal(await matches.count(), 1);
  await matches.first().click();
  assert.equal(await button("Load setup").count(), 0);
  assert.equal(
    await page.getByRole("region", { name: "Recent missions" }).count(),
    0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Mission records, filters, chart, playback, guest replay, account isolation, phone layouts and accessibility passed.",
  );
} finally {
  await browser.close();
}
