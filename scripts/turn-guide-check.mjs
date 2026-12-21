import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const root = process.env.OUTPUT_DIR || "output/turn-guide";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  reducedMotion: "reduce",
  viewport: { width: 1366, height: 768 },
});
page.setDefaultTimeout(12000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const button = (name) => page.getByRole("button", { name, exact: true });
const guide = page.getByRole("dialog", { name: "Turn guide", exact: true });

async function settle() {
  for (let i = 0; i < 30; i++) {
    if (!(await saved()).review) return;
    await button("Proceed").click();
  }
  throw new Error("The action did not settle.");
}
async function checkLayout(width, height) {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => document.fonts.ready);
  const fits = await guide.evaluate(
    (node) =>
      node.scrollWidth <= node.clientWidth &&
      node.getBoundingClientRect().right <= window.innerWidth,
  );
  assert.ok(fits, `Guide should fit at ${width}px`);
  await page.screenshot({ path: `${root}/guide-${width}.png` });
  const issues = await page.evaluate(async () => {
    const result = await window.axe.run(
      document.querySelector(".guide-modal"),
      {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      },
    );
    return result.violations.map((v) => ({
      id: v.id,
      messages: v.nodes.map((n) => n.failureSummary),
    }));
  });
  assert.deepEqual(issues, []);
}
try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await button("Play your first mission").click();
  await button("Keep hand & begin").click();
  await settle();
  const open = button("Turn guide");
  const before = await saved();
  await open.click();
  await guide.waitFor();
  await page.keyboard.press("Escape");
  await guide.waitFor({ state: "hidden" });
  assert.equal(await open.evaluate((b) => b === document.activeElement), true);
  assert.deepEqual(await saved(), before);

  await open.click();
  await guide.getByRole("button", { name: /^Suit up/i }).click();
  await settle();
  assert.equal((await saved()).player.form, "hero");
  await page.screenshot({ path: `${root}/table.png` });
  const now = await saved();
  await open.click();
  await guide.waitFor();
  const reasons = guide.locator(".guide-unavailable");
  await reasons.locator("summary").click();
  assert.equal(await reasons.locator("p").count(), 2);
  assert.equal(await reasons.locator("p").first().isVisible(), true);
  await reasons.locator("summary").click();
  await page.evaluate(
    await readFile(
      createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
      "utf8",
    ),
  );
  for (const [w, h] of [
    [1366, 768],
    [1000, 640],
    [390, 844],
    [320, 670],
  ])
    await checkLayout(w, h);
  await guide
    .getByRole("button", { name: /^Inspect / })
    .first()
    .click();
  await button("Play card").waitFor();
  await page.keyboard.press("Escape");
  assert.deepEqual(await saved(), now);
  await open.click();
  await guide.getByRole("button", { name: /^Attack/i }).click();
  await guide.waitFor({ state: "hidden" });
  assert.equal((await saved()).player.exhausted, true);
  assert.deepEqual(errors, []);
  console.log(
    "Turn guide passed keyboard, inspection, form change, attack, and 4 layout and accessibility checks.",
  );
} finally {
  await browser.close();
}
