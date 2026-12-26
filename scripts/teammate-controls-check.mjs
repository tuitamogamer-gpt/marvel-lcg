import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const output = "output/teammate-controls";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 850 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const controls = page.getByRole("group", { name: "AI teammate controls" });
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
async function settle() {
  for (let i = 0; i < 24; i++) {
    const game = await saved();
    if (!game.review || game.activePlayerId !== game.players[0].id) return;
    await page.locator("button[data-proceed]:visible").last().click();
  }
  throw Error("Human review did not settle");
}
async function check(name) {
  await controls.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const rect = await controls.boundingBox();
  assert.ok(
    rect && rect.x >= 0 && rect.x + rect.width <= page.viewportSize().width + 1,
    name,
  );
  assert.ok(
    await controls.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
    name,
  );
  for (const control of await controls.getByRole("button").all()) {
    await control.click({ trial: true });
  }
  await page.screenshot({ path: output + "/" + name + ".png" });
  const problems = await page.evaluate(async () =>
    (
      await window.axe.run(".bot-controls", {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      })
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  assert.deepEqual(problems, []);
}
try {
  page.setDefaultTimeout(12000);
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174", {
    timeout: 90000,
    waitUntil: "domcontentloaded",
  });
  await button("Play now").waitFor({ timeout: 60000 });
  await page.addScriptTag({
    path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  });
  await button("2 heroes").click();
  await page.locator(".bot-setup button").click();
  await page.locator("#mission-seed").fill("54");
  await button("Play now").click();
  await button("Keep hand & begin").click();
  await settle();
  await page.waitForFunction(() => {
    const g = JSON.parse(localStorage.getItem("champions.save.v1"));
    return g?.phase === "player" && g.activePlayerId === g.players[0].id;
  });
  await settle();
  await check("ready");
  const speed = controls.getByRole("button", { name: /AI speed/ });
  assert.match(await speed.innerText(), /Normal/);
  await speed.click();
  await speed.click();
  assert.match(await speed.innerText(), /Relaxed/);
  await button("End hero turn").click();
  await settle();
  await page.locator(".bot-controls.acting").waitFor();
  await button("Pause AI").click();
  await button("Step").waitFor();
  assert.match(await controls.innerText(), /Next/);
  await check("paused");
  await page.setViewportSize({ width: 320, height: 720 });
  await check("phone");
  const before = await saved();
  await button("Step").press("Enter");
  await button("Resume AI").waitFor();
  const after = await saved();
  assert.notDeepEqual(after, before);
  await speed.click();
  await speed.click();
  assert.match(await speed.innerText(), /Fast/);
  await page.waitForTimeout(1000);
  assert.deepEqual(await saved(), after);
  // Prompt and review dialogs trap keyboard focus. Controls must remain
  // reachable together with the player's own choices on the narrow layout.
  const checked = new Set();
  for (let i = 0; i < 25; i++) {
    await settle();
    const game = await saved();
    if (game.activePlayerId === game.players[0].id) break;
    const kind = game.review ? "review" : game.prompt?.kind;
    if (kind && !checked.has(kind)) {
      await page.locator('[role="dialog"] .bot-controls').waitFor();
      await check(kind);
      if (kind === "payment") {
        await page.setViewportSize({ width: 720, height: 320 });
        await check("landscape");
        await button("Confirm payment").scrollIntoViewIfNeeded();
        const rect = await button("Confirm payment").boundingBox();
        assert.ok(rect && rect.y >= 0 && rect.y + rect.height <= 321);
        await page.setViewportSize({ width: 320, height: 720 });
      }
      checked.add(kind);
    }
    if (checked.has("review") && checked.has("payment")) break;
    await button("Step").click();
  }
  assert.ok(checked.has("review") && checked.has("payment"));
  await button("Resume AI").click();
  await page.locator(".bot-controls.acting").waitFor();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await button("Resume AI").waitFor();
  const paused = await saved();
  await page.waitForTimeout(950);
  assert.deepEqual(await saved(), paused);
  await page.reload({ timeout: 60000, waitUntil: "domcontentloaded" });
  await page.locator(".resume-mission").click({ timeout: 60000 });
  await button("Resume AI").waitFor();
  assert.match(await speed.innerText(), /Fast/);
  assert.equal((await saved()).review?.id, paused.review?.id);
  await button("Resume AI").click();
  await page.waitForFunction(
    () => {
      const g = JSON.parse(localStorage.getItem("champions.save.v1"));
      return g?.activePlayerId === g.players[0].id || g?.phase === "villain";
    },
    {},
    { timeout: 45000 },
  );
  assert.deepEqual(errors, []);
  console.log("AI controls passed on desktop, mobile and during decisions.");
} catch (error) {
  await page.screenshot({ path: output + "/error.png" });
  console.error(
    errors,
    await controls.innerText({ timeout: 1000 }).catch(() => ""),
  );
  throw error;
} finally {
  await browser.close();
}
