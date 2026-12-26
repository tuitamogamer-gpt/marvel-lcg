import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const root = process.env.OUTPUT_DIR || "output/card-reader";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1366, height: 768 },
  reducedMotion: "reduce",
  hasTouch: true,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const dialog = page.locator(".card-inspector");
const body = dialog.locator(".inspect-content");
const cards = page.locator(".hand-card");
const play = button("Play card");
const previous = button("Previous card in hand");
const next = button("Next card in hand");

async function checkPosition(index) {
  const target = cards.nth(index);
  assert.equal(
    await dialog.getAttribute("aria-label"),
    (await target.getAttribute("aria-label")).slice("Inspect ".length),
  );
  assert.equal(
    await play.isEnabled(),
    await target.evaluate((node) => node.classList.contains("playable")),
  );
  assert.equal(
    await dialog.locator(".reader-controls b").innerText(),
    String(index + 1),
  );
  assert.equal(await dialog.locator(".secondary-button").count(), 0);
}

async function checkLayout(width, height) {
  await page.setViewportSize({ width, height });
  await dialog.locator("img").evaluate((img) => img.decode());
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await body.evaluate((node) => node.scrollWidth <= node.clientWidth),
  );
  for (const control of [previous, next, play, button("Close dialog")]) {
    assert.ok(
      await control.evaluate((button) => {
        const { x, y, width, height } = button.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);
        return (
          x >= 0 &&
          y >= 0 &&
          x + width <= innerWidth &&
          y + height <= innerHeight &&
          button.contains(hit)
        );
      }),
      `Controls reachable at ${width} × ${height}`,
    );
  }
  const issues = await dialog.evaluate(async (element) => {
    const result = await window.axe.run(element, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    });
    return result.violations.map((v) => v.nodes.map((n) => n.failureSummary));
  });
  assert.deepEqual(issues, []);
  await page.screenshot({ path: `${root}/hand-${width}.png` });
}

try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await button("Inspect Rhino card").click();
  await dialog.waitFor();
  assert.equal(await next.count(), 0);
  assert.equal(await play.count(), 0);
  await dialog.locator("img").hover();
  await page.waitForTimeout(350);
  assert.equal(await page.getByRole("tooltip").count(), 0);
  await page.screenshot({ path: `${root}/preview.png` });
  await page.keyboard.press("Escape");
  await button("Play your first mission").click();
  await button("Keep hand & begin").click();
  const settle = async () => {
    for (let n = 0; n < 24 && (await saved()).review; n++) {
      await button("Proceed").click();
    }
  };
  await settle();
  await page.getByRole("button", { name: /^Suit up/ }).click();
  await settle();
  const before = await saved();
  const count = await cards.count();
  await cards.first().click();
  await checkPosition(0);
  await page.keyboard.press("ArrowLeft");
  await checkPosition(count - 1);
  await next.click();
  await checkPosition(0);
  for (let i = 1; i <= count; i++) {
    await page.keyboard.press("ArrowRight");
    await checkPosition(i % count);
  }
  await page.addScriptTag({
    path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  });
  for (const [width, height] of [
    [1366, 768],
    [812, 375],
    [390, 844],
    [320, 568],
  ])
    await checkLayout(width, height);

  const cdp = await page.context().newCDPSession(page);
  const swipe = async (dx, dy) => {
    const { x, y, width, height } = await body.boundingBox();
    for (let i = 0; i <= 5; i++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : "touchMove",
        touchPoints: [
          { x: x + width / 2 + (dx * i) / 5, y: y + height / 2 + (dy * i) / 5 },
        ],
      });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  };
  await swipe(-97, 5);
  await checkPosition(1);
  await swipe(10, -115);
  await checkPosition(1);
  await previous.click();
  assert.equal(await body.evaluate((node) => node.scrollTop), 0);
  await page.keyboard.press("Escape");
  assert.ok(
    await cards.first().evaluate((el) => el === document.activeElement),
  );
  assert.deepEqual(await saved(), before);

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole("button", { name: /^Ready to play/ }).click();
  const filtered = await cards.count();
  assert.ok(filtered > 1 && filtered < count);
  await cards.last().click();
  await next.click();
  await checkPosition(0);
  await previous.click();
  await checkPosition(filtered - 1);
  await next.click();
  await play.click();
  await dialog.waitFor({ state: "hidden" });
  const result = await saved();
  assert.ok(
    result.prompt || result.review || result.player.hand.length < count,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Card reader passed hand filtering, keyboard, touch, Play and layout checks.",
  );
} finally {
  await browser.close();
}
