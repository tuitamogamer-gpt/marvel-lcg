import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";

const out = "output/setups";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 880 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const setup = () =>
  page.evaluate(() => JSON.parse(window.render_game_to_text()));
const campaign = () =>
  page.getByRole("heading", { name: "Campaigns", exact: true });
const table = () =>
  page.evaluate(() => localStorage.getItem("champions.save.v1"));
const dialog = page.getByRole("dialog", { name: "Saved setups" });
const scenario = page.getByRole("searchbox", { name: "Search scenarios" });
const seed = page.locator("#mission-seed");
const require = createRequire(import.meta.url);
async function audit(name) {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    });
    return result.violations.map(({ id, nodes }) => [
      id,
      nodes.map((n) => n.target),
    ]);
  });
  assert.deepEqual(violations, [], name);
}
async function capture(name) {
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  await page.screenshot({ path: out + "/" + name + ".png" });
}
try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await button("Play now").click();
  await button("Keep hand & begin").click();
  const original = await table();
  assert.ok(original);
  await page.reload();
  await button("3 heroes").click();
  await scenario.fill("Sabretooth");
  await scenario.press("Enter");
  await page.getByText("Robert Kelly setup", { exact: true }).click();
  await page.getByLabel("Robert Kelly starting damage").fill("0");
  await page
    .locator(".setting-line")
    .filter({ hasText: "Difficulty" })
    .getByRole("button", { name: "Expert", exact: true })
    .click();
  await button("Standard III").click();
  await seed.fill("007 Test");
  const before = await setup();
  assert.equal(before.selectedVillain, "Sabretooth");
  await button("Saved setups").click();
  await dialog.getByRole("textbox").fill("Team test");
  await button("Save setup").click();
  await button("Load Team test").waitFor();
  await capture("saved");
  await audit("saved setups");
  await button("Save setup").click();
  assert.match(await dialog.getByRole("alert").innerText(), /different name/);
  await page.keyboard.press("Escape");
  await button("Daily mission").click();
  await page.reload();
  await page.setViewportSize({ width: 320, height: 700 });
  await button("Saved setups").click();
  assert.ok(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await capture("saved-phone");
  await button("Load Team test").click();
  await dialog.waitFor({ state: "detached" });
  assert.deepEqual(await setup(), before);
  assert.equal(await seed.inputValue(), "007 Test");
  assert.equal(
    await page.getByLabel("Robert Kelly starting damage").inputValue(),
    "0",
  );
  assert.equal(
    await button("Standard III").getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(await table(), original);
  await button("Saved setups").click();
  await button("Delete Team test").click();
  await button("Cancel").click();
  await button("Delete Team test").click();
  await button("Confirm delete").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await button("Saved setups").click();
  assert.equal(await button("Load Team test").count(), 0);
  await page.keyboard.press("Escape");
  await button("Campaigns").click();
  await campaign().waitFor();
  assert.equal(await page.locator(".campaign-cover video").count(), 0);
  await capture("campaign-phone");
  await page.setViewportSize({ width: 1440, height: 970 });
  await capture("campaigns");
  await audit("campaigns");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(
    () => document.querySelector(".campaign-cover video")?.currentTime > 0,
  );
  await button("Choose team & decks").click();
  assert.equal(await table(), original);
  assert.deepEqual(errors, []);
  console.log(
    "Setup save, restore, delete, active game, campaign scene and accessibility passed.",
  );
} finally {
  await browser.close();
}
