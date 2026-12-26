import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
async function proceed() {
  for (let i = 0; i < 30 && (await saved()).review; i++)
    await button("Proceed").click();
}

try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await button("Play your first mission").click();
  await button("Keep hand & begin").click();
  await proceed();
  await page.getByRole("button", { name: /^Suit up/ }).click();
  await proceed();
  await page.locator(".hand-play").first().click();
  const before = await saved();
  assert.equal(before.prompt.kind, "payment");
  const sources = page.locator(".payment-source");
  const keep = page.locator(".resource-keep");
  const suggest = button("Suggest resources");
  const confirm = button("Confirm payment");
  const undo = button("Undo payment edit");
  const reset = button("Reset payment selections");
  const tray = page.locator(".spend-tray button");

  await sources.first().click();
  await suggest.click();
  assert.equal(await tray.count(), 2);
  await undo.click();
  assert.equal(await tray.count(), 1);
  await keep.first().click();
  assert.ok(await sources.first().isDisabled());
  assert.equal(await tray.count(), 0);
  await suggest.click();
  assert.equal(await sources.first().getAttribute("aria-pressed"), "false");
  assert.equal(await tray.count(), 2);
  assert.ok(await confirm.isEnabled());
  await page.locator(".resource-zoom").nth(2).click();
  await button("Back to payment").click();
  assert.equal(await tray.count(), 2);
  await tray.first().click();
  assert.ok(await confirm.isDisabled());
  await undo.click();
  assert.equal(await tray.count(), 2);
  await reset.click();
  assert.equal(await tray.count(), 0);
  assert.ok(await sources.first().isEnabled());
  await undo.click();
  assert.ok(await sources.first().isDisabled());
  for (let i = 1; i < (await keep.count()) - 1; i++) await keep.nth(i).click();
  assert.ok(await suggest.isDisabled());
  assert.ok(await confirm.isDisabled());
  assert.match(
    await page.locator(".payment-summary").innerText(),
    /Release a kept/,
  );
  await reset.click();
  await suggest.click();

  // Playing a card and spending two single-resource cards removes three
  // physical cards from this tutorial hand. Inspecting is reversible.
  await page.locator(".payment-hand-toggle").click();
  const preview = page.locator(".payment-hand-preview button");
  assert.equal(await preview.count(), before.player.hand.length - 3);
  await preview.first().click();
  await button("Back to payment").click();
  assert.ok(
    await preview.first().evaluate((el) => document.activeElement === el),
  );
  await page.locator(".payment-hand-toggle").click();
  await page.locator(".payment-source:not(.selected)").first().click();
  const overpaid = await tray.allTextContents();
  assert.equal(overpaid.length, 3);
  await button("Trim excess").click();
  assert.equal(await tray.count(), 2);
  assert.ok(await confirm.isEnabled());
  await page.keyboard.press("Control+z");
  assert.deepEqual(await tray.allTextContents(), overpaid);
  await undo.click();
  assert.equal(await tray.count(), 2);

  await page.evaluate(
    await readFile(require.resolve("axe-core/axe.min.js"), "utf8"),
  );
  for (const [width, height] of [
    [1280, 720],
    [768, 710],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    const modal = page.locator(".payment-modal");
    assert.ok(await modal.evaluate((m) => m.scrollWidth <= m.clientWidth + 1));
    const box = await confirm.boundingBox();
    assert.ok(box && box.y >= 0 && box.y + box.height <= height);
    const violations = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    );
    assert.deepEqual(violations, []);
  }
  assert.deepEqual(await saved(), before);
  await confirm.click();
  assert.equal((await saved()).stats.cardsPlayed, 1);
  assert.deepEqual(errors, []);
  console.log(
    "Payment editing, four viewport and accessibility checks, and confirmation passed.",
  );
} finally {
  await browser.close();
}
