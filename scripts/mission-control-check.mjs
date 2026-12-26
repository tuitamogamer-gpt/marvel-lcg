import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const root = process.env.OUTPUT_DIR || "output/mission-control";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(15000);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const setup = () =>
  page.evaluate(() => JSON.parse(window.render_game_to_text()));
async function settle() {
  for (let i = 0; i < 24; i++) {
    if (!(await saved()).review) return;
    await button("Proceed").click();
  }
  throw new Error("Pending action did not settle");
}
async function capture(name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.querySelectorAll(".cover-card img"), (img) =>
        img.decode(),
      ),
    );
  });
  await page.screenshot({ path: `${root}/${name}.png` });
}
try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await button("Play now").waitFor();
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    const play = await button("Play now").boundingBox();
    assert.ok(play.y + play.height < 650, `Play button below fold at ${width}`);
    await capture(`lobby-${width}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await button("Inspect Rhino card").click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await button("View 40-card deck").click();
  const searchDeck = page.getByLabel("Search this deck");
  await searchDeck.fill("backflip");
  assert.equal(await page.locator(".setup-deck .deck-list button").count(), 1);
  await searchDeck.press("Enter");
  const reader = page.getByRole("dialog", { name: "Backflip", exact: true });
  await reader.waitFor();
  await page.keyboard.press("Escape");
  await reader.waitFor({ state: "detached" });
  assert.equal(await searchDeck.inputValue(), "backflip");
  assert.ok(await searchDeck.evaluate((el) => document.activeElement === el));
  await searchDeck.press("Escape");
  assert.equal(await searchDeck.inputValue(), "");
  await page.keyboard.press("Escape");
  await button("Customize").click();
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "mission-setup",
  );
  const query = page.getByRole("searchbox", { name: "Search scenarios" });
  await query.fill("nowhere 12345");
  await button("Show all scenarios").click();
  assert.equal((await setup()).selectedVillain, "Rhino");
  await query.fill("core set");
  assert.equal(await page.locator(".villain-tabs button").count(), 3);
  await page.getByLabel("Scenario challenge").selectOption("1");
  assert.equal(await page.locator(".villain-tabs button").count(), 1);
  await query.press("Escape");
  await query.fill("asteroid m");
  await query.press("Enter");
  assert.equal((await setup()).selectedVillain, "Magneto");
  await query.fill("Iron Man");
  await query.press("Enter");
  await button("Cut Off Support").click();
  await button("Negative Zone Prison").click();
  await query.fill("Captain America");
  await query.press("Enter");
  const schemes = page.locator(".setting-line").filter({
    hasText: /Stage [12] scheme/,
  });
  assert.deepEqual(
    await schemes.locator('button[aria-pressed="true"]').allTextContents(),
    ["Random", "Random"],
  );
  await query.fill("asteroid m");
  await query.press("Enter");
  await query.press("Escape");
  await button("Favorite selected hero").click();
  await button("3 heroes").click();
  await button("Standard III").click();
  await button("Added").click();
  await button("Daily mission").click();
  const daily = await setup();
  assert.equal(daily.team.length, 1);
  assert.match(await page.locator("#mission-seed").inputValue(), /^daily-/);
  if (await button("Original").count()) {
    assert.equal(await button("Original").getAttribute("aria-pressed"), "true");
    assert.equal(await button("Added").getAttribute("aria-pressed"), "false");
  }
  await button("Surprise me").click();
  assert.equal(await page.locator("#mission-seed").inputValue(), "");
  await button("Daily mission").click();
  assert.deepEqual(await setup(), daily);
  await page.reload();
  assert.equal(
    await button("Favorite selected hero").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#mission-seed").fill("101");
  await button("Play now").click();
  const firstHand = await saved();
  await page.locator(".selection-card").first().click();
  await button("Reset card selection").click();
  assert.equal(await page.locator(".selection-card.selected").count(), 0);
  assert.deepEqual(await saved(), firstHand);
  await button("Keep hand & begin").click();
  await settle();
  const before = await saved();
  await page.getByRole("button", { name: /^Suit up/ }).click();
  await settle();
  const after = await saved();
  assert.equal(after.player.form, "hero");
  await button("Undo").click();
  assert.deepEqual(await saved(), before);
  await button("Redo").click();
  assert.deepEqual(await saved(), after);
  await page.keyboard.press("Control+z");
  await button("Redo").waitFor();
  await page.keyboard.press("Control+Shift+z");
  await button("Redo").waitFor({ state: "hidden" });
  assert.deepEqual(await saved(), after);
  for (const [name, id] of [
    ["Night Train", "night-train"],
    ["Solar Eclipse", "eclipse"],
  ]) {
    await button("Customize table").click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: new RegExp(name) })
      .click();
    await button("Back to the game").click();
    assert.equal(
      await page.locator(".playmat").getAttribute("data-playmat"),
      id,
    );
    await capture(id);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const nav = page.getByRole("navigation", { name: "Table shortcuts" });
  for (const [name, id] of [
    ["Hero", "hero"],
    ["Villain", "villain"],
    ["Actions", "director"],
    ["Hand", "hand"],
  ]) {
    await nav.getByRole("button", { name }).click();
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "table-" + id,
    );
    const section = await page.locator("#table-" + id).boundingBox();
    assert.ok(section.y >= 0 && section.y < 650);
  }
  await capture("phone-hand");
  assert.deepEqual(await saved(), after);
  await page.reload();
  await page.locator(".resume-checkpoint").getByText("Hero phase").waitFor();
  await button("Play now").click();
  await button("Resume current mission").click();
  assert.deepEqual(await saved(), after);
  assert.equal(
    await page.locator(".playmat").getAttribute("data-playmat"),
    "eclipse",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Mission setup, daily reset, favorites, undo/redo, playmats, mobile navigation and resume passed.",
  );
} finally {
  await browser.close();
}
