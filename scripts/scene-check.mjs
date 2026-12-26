import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const out = "output/scenes";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
const clips = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("request", (request) => {
  if (request.url().endsWith(".mp4")) clips.push(request.url());
});
const button = (name) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
async function settle() {
  for (let i = 0; i < 30; i++) {
    if (!(await saved()).review) return;
    await button("Proceed").click();
  }
  throw new Error("Too many pending steps");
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
  await page.goto(url);
  const clip = page.locator(".city-scene video");
  await button("Pause animation").click();
  await page.waitForFunction(
    () => document.querySelector(".city-scene video")?.paused,
  );
  assert.ok(await clip.evaluate((v) => v.muted && !v.loop && v.videoWidth > 0));
  await button("Continue animation").click();
  await button("Replay animation").waitFor();
  await capture("golden-hour");
  await button("Replay animation").click();
  await button("Pause animation").waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await clip.waitFor({ state: "detached" });
  const requests = clips.length;
  await page.setViewportSize({ width: 390, height: 844 });
  await button("Customize").click();
  const dock = page.getByRole("navigation", { name: "Mission shortcuts" });
  for (const [role, id] of [
    ["Hero", "hero-setup"],
    ["Aspect", "aspect-setup"],
    ["Villain", "scenario-setup"],
  ]) {
    await dock.getByRole("button", { name: new RegExp("^" + role) }).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), id);
  }
  const search = page.getByLabel("Search scenarios");
  await search.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.equal(
    await page
      .locator(".villain-tabs .active")
      .innerText()
      .then((t) => t.trim().toLowerCase()),
    "klaw",
  );
  await button("Favorite selected scenario").click();
  await button("Favorite scenarios").click();
  assert.equal(await page.locator(".villain-tabs button").count(), 1);
  await capture("favorites");
  await page.reload();
  await button("Favorite scenarios").click();
  assert.equal(await page.locator(".villain-tabs button").count(), 1);
  await button("Find selected scenario").click();
  await page.waitForFunction(() =>
    document.activeElement.matches(".villain-tabs button.active"),
  );
  await button("Customize").click();
  await button("Play this setup").click();
  await button("Keep hand & begin").click();
  await settle();
  await button(/^Suit up/).click();
  await settle();
  const start = await saved();
  assert.equal(start.villainId, "rhino");
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [name, id] of [
    ["Golden Hour", "golden-hour"],
    ["Daybreak", "daybreak"],
    ["Red Storm", "red-storm"],
    ["Showdown", "showdown"],
  ]) {
    await button("Customize table").click();
    const choice = page.getByRole("dialog").getByRole("button", {
      name: new RegExp(name),
    });
    await choice.click();
    await choice.locator("img").evaluate((image) => image.decode());
    await button("Back to the game").click();
    assert.equal(
      await page.locator(".playmat").getAttribute("data-playmat"),
      id,
    );
    if (id === "golden-hour") await capture("table");
  }
  assert.deepEqual(await saved(), start);
  // A full history keeps the same length when its oldest row is dropped.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("champions.save.v1"));
    state.log = Array.from({ length: 350 }, (_, index) => ({
      kind: "info",
      text: "Earlier action " + index,
      round: 1,
      id: state.nextId++,
    }));
    localStorage.setItem("champions.save.v1", JSON.stringify(state));
  });
  await page.reload();
  await button(/Resume mission/).click();
  const log = page.locator(".log-entries");
  await log.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await log.evaluate((el) => (el.scrollTop = 0));
  await button(/^Attack/).click();
  await settle();
  await page.waitForFunction(() => {
    const el = document.querySelector(".log-entries");
    return el && el.scrollHeight - el.clientHeight - el.scrollTop < 2;
  });
  assert.equal(await log.locator(".log-entry").count(), 350);
  assert.ok((await saved()).villain.hp < start.villain.hp);
  const beforeSearch = await saved();
  await button("Open mission journal").click();
  const rows = page.locator(".journal-list li");
  const query = page.getByLabel("Search mission journal");
  await query.waitFor();
  assert.equal(await rows.count(), 350);
  assert.equal(
    await rows.first().locator("p").innerText(),
    beforeSearch.log.at(-1).text,
  );
  await page.getByLabel("Filter by round").selectOption("1");
  await query.fill("earlier ACTION 34");
  assert.equal(
    await rows.first().locator("p").innerText(),
    "Earlier action 349",
  );
  await button("Newest first").click();
  assert.equal(
    await rows.first().locator("p").innerText(),
    "Earlier action 34",
  );
  await query.fill("unmatched-journal-entry");
  await button("Show all entries").click();
  assert.equal(await rows.count(), 350);
  await page.keyboard.press("Escape");
  await query.waitFor({ state: "detached" });
  assert.deepEqual(await saved(), beforeSearch);
  assert.equal(clips.length, requests);
  // Replay a real end-of-fight effect in each direction from the same hand.
  for (const won of [true, false]) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    const state = structuredClone(start);
    state.accountMission.id = won ? "ending-win" : "ending-loss";
    state.villain.stage = 2;
    state.villain.hp = 1;
    state.player.hp = 1;
    state.prompt = {
      kind: "choice",
      title: "Final blow",
      text: "Resolve damage.",
      options: [
        {
          id: "go",
          label: "Continue",
          effects: [
            {
              type: "damage",
              target: won ? state.villain.id : "hero",
              amount: 2,
            },
          ],
        },
      ],
    };
    await page.evaluate(
      (s) => localStorage.setItem("champions.save.v1", JSON.stringify(s)),
      state,
    );
    await page.reload();
    await button(/Resume mission/).click();
    await page.locator(".decision-option").first().click();
    await settle();
    const report = page.locator(".mission-report");
    await report.waitFor();
    assert.equal((await saved()).phase, won ? "won" : "lost");
    const name = won ? "daybreak" : "red-storm";
    assert.equal(await clip.getAttribute("src"), "/motion/" + name + ".mp4");
    await page.waitForFunction(
      () => document.querySelector(".mission-report video")?.currentTime > 0,
    );
    await page.locator(".milestone-animation").waitFor({ state: "detached" });
    await capture(name);
    await page.setViewportSize({ width: 320, height: 640 });
    assert.ok(
      await report.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await capture(name + "-phone");
    const beforeJournal = await saved();
    await button("Review mission journal").click();
    await page.locator(".journal-list").waitFor();
    assert.equal(
      await page.locator(".journal-list li").count(),
      beforeJournal.log.length,
    );
    await page.keyboard.press("Escape");
    await report.waitFor();
    assert.deepEqual(await saved(), beforeJournal);
    const counters = await report.locator(".result-stats dd").allTextContents();
    await button("Choose a mission").click();
    await button("Mission records").click();
    const result = page.locator(".record-match").first();
    await result.click();
    assert.equal(await result.locator("b").innerText(), won ? "WIN" : "LOSS");
    assert.equal(counters.length, 6);
    assert.deepEqual(
      await page.locator(".record-details .result-stats dd").allTextContents(),
      counters,
    );
    await page.keyboard.press("Escape");
  }
  if (await page.evaluate(() => !!navigator.serviceWorker?.controller)) {
    await page.context().setOffline(true);
    await page.reload();
    await button("Play now").waitFor();
    assert.equal(await clip.count(), 0);
    await page.locator(".city-scene img").evaluate((img) => img.decode());
    await button("Mission records").click();
    await page
      .locator(".records-modal .city-scene img")
      .evaluate((img) => img.decode());
    assert.equal(await page.locator(".records-modal video").count(), 0);
    assert.equal(await page.locator(".record-match").count(), 2);
    console.log("Offline cover loaded without the movie.");
  }
  assert.deepEqual(errors, []);
  console.log(
    "Animated cover, reduced motion, phone setup, favorite scenarios, live combat and both mission reports passed.",
  );
} finally {
  await browser.close();
}
