import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const url = process.env.BASE_URL || "http://127.0.0.1:4173";
const output = process.env.OUTPUT_DIR || "output/mojo-campaign";
await mkdir(output, { recursive: true });
const axe = await readFile(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(30000);
page.setDefaultNavigationTimeout(90000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const journal = () =>
  page.evaluate(
    () => JSON.parse(localStorage.getItem("champions.campaigns.v1"))[0],
  );
const click = (name) =>
  page.getByRole("button", { name, exact: typeof name === "string" }).click();
const select = (name, value) =>
  page.getByLabel(name, { exact: true }).selectOption(value);
const goToCampaigns = async () => {
  await click("Campaigns");
  await page.getByRole("heading", { name: "Campaigns", exact: true }).waitFor();
};
async function inspect(name, target) {
  await page.evaluate(axe);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 870 });
    await target.scrollIntoViewIfNeeded();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      name + " overflows at " + width,
    );
    const violations = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]),
    );
    assert.deepEqual(violations, [], name + " accessibility");
    if (width !== 320)
      await page.screenshot({
        path: output + "/" + name + "-" + width + ".png",
      });
  }
  await page.setViewportSize({ width: 1280, height: 900 });
}
async function drain() {
  for (let n = 0; n < 45; n++) {
    const s = await saved();
    if (s.review)
      await page.locator("[role=dialog] [data-proceed]").last().click();
    else if (s.prompt) {
      const index = s.prompt.options.findIndex((o) =>
        /^(pass|skip|continue|none|no|decline)$/.test(o.id),
      );
      await page.locator(".decision-option").nth(Math.max(index, 0)).click();
    } else return;
  }
  throw Error("Unresolved decision");
}
async function begin() {
  await drain();
  await click("Keep hand & begin");
  await drain();
  assert.equal((await saved()).phase, "player");
}
// Prepare just the last decision on a real table in this isolated browser.
// Resolving the choice uses the engine's normal victory and save paths.
async function win() {
  const s = await saved();
  const magog = s.villainId === "magog";
  if (magog) {
    const longshot = s.encounter.deck.findIndex((p) => p.code === "39071");
    assert(longshot >= 0);
    s.player.inPlay.push(s.encounter.deck.splice(longshot, 1)[0]);
    const pile = [s.player.deck, s.player.hand].find((a) =>
      a.some((p) => p.code === "01008"),
    );
    s.player.inPlay.push(
      pile.splice(
        pile.findIndex((p) => p.code === "01008"),
        1,
      )[0],
    );
    s.player.hp = 5;
    s.players[0].player = s.player;
  }
  if (s.villainId === "spiral")
    s.villain.code = s.villain.code.replace(/a$/, "b");
  s.queue = [];
  s.review = null;
  s.prompt = {
    kind: "choice",
    title: "Test final effect",
    text: "Resolve the last effect.",
    options: [
      {
        id: "finish",
        label: "Resolve final game effect",
        effects: magog
          ? [{ type: "magog:ratings", side: "challengers", n: 10 }]
          : Array.from({ length: 4 }, () => ({
              type: "damage",
              target: "villain",
              amount: 999,
            })),
      },
    ],
  };
  await page.evaluate((s) => {
    localStorage.setItem("champions.save.v1", JSON.stringify(s));
    const list = JSON.parse(localStorage.getItem("champions.campaigns.v1"));
    list[0].game = s;
    localStorage.setItem("champions.campaigns.v1", JSON.stringify(list));
  }, s);
  await page.reload();
  await goToCampaigns();
  await click(/Resume mission · round/);
  await click("Resolve final game effect");
  await drain();
  assert.equal((await saved()).phase, "won");
  await click(
    s.villainId === "mojo" ? "View completed campaign" : "Continue campaign",
  );
}

try {
  await page.goto(url);
  await goToCampaigns();
  await page.getByLabel("Campaign name", { exact: true }).fill("Mojoworld");
  await select("Campaign rules", "mojo");
  await page.getByRole("checkbox", { name: /Expert campaign · Keep/ }).check();
  await select("Mission 1 modular set 1", "western");
  const selectors = page.locator("select[aria-label*='modular set']");
  const genres = await selectors.evaluateAll((rows) =>
    rows.map((r) => r.value),
  );
  assert.equal(genres.length, 6);
  assert.equal(new Set(genres).size, 6);
  assert.equal(genres[0], "western");
  await inspect(
    "builder",
    page.getByLabel("Mission 2 scenario", { exact: true }),
  );
  await click("Create campaign");
  assert.deepEqual(
    (await journal()).stages.map((s) => s.villainId),
    ["magog", "spiral", "mojo"],
  );
  await click("Start campaign");
  assert.equal((await saved()).villainId, "magog");
  await begin();
  await win();
  const o = (await journal()).official;
  assert.equal(o.log.results[0].players[0].hp, 5);
  assert(o.pending && o.log.results[0].longshot);
  await select("Spider-Man reward", "01008");
  await click("Record in the campaign log");
  await select("Longshot controller", "0");
  await select("Spider-Man · MaGog reward deck", "0");
  await page
    .getByRole("checkbox", { name: /Take one facedown encounter card/ })
    .check();
  await inspect("rewards", page.getByLabel("Longshot controller"));
  await click("Start next mission");
  const spiral = await saved();
  assert.equal(spiral.villainId, "spiral");
  assert.equal(spiral.player.hp, 10);
  assert.equal(spiral.encounter.dealt.length, 1);
  const available = spiral.player.deck.some((p) => p.code === "01008");
  await begin();
  const playing = await saved();
  assert(playing.player.inPlay.some((p) => p.code === "39071"));
  assert.equal(playing.scheme.threat, spiral.scheme.threat + Number(available));
  await page.screenshot({ path: output + "/spiral.png" });
  await win();
  if ((await journal()).official.pending)
    await click("Record in the campaign log");
  await click("Start next mission");
  assert.equal((await saved()).villainId, "mojo");
  await begin();
  await win();
  await page.getByText(/won all three scenarios/).waitFor();
  assert.equal((await journal()).official.status, "won");
  assert.deepEqual(errors, []);
  console.log(
    "MojoMania passed all three stage launches, victory checkpoints, rewards, healing, Longshot, reloads and mobile layout.",
  );
} catch (error) {
  await page.screenshot({ path: output + "/failure.png" });
  console.error(errors);
  throw error;
} finally {
  await browser.close();
}
