import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// The Mad Titan's Shadow's official campaign in the production build: the
// builder's campaign rules, the campaign log and its campaign pool, the
// expert campaign's healing by an acceleration token and Tower Defense's
// choice of main scheme for it.
const output = process.env.OUTPUT_DIR || "output/mts-campaign/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:4173";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const bundlePath = resolve(output, "fixtures.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
export function outcomeFixture(input, won) {
 const s=structuredClone(input);
 if(s.phase!=='player') throw Error('Start the actual mission first');
 // The hero ends the scenario wounded, so the expert campaign records it,
 // and Secure the Landing Pad was defeated, so Cosmo joins the pool.
 if(won) s.player.hp=Math.max(1,s.player.hp-3);
 if(won && s.mtsCampaign && s.villainId==='ebony_maw') s.mtsCampaign.defeated.push('21180a');
 s.review=null;s.queue=[];
 s.prompt={kind:'choice',title:'Campaign result fixture',text:'Resolve the final native game effect.',options:[{id:'finish',label:'Resolve final game effect',effects:won?[{type:'damage',target:s.villain.id,amount:999},{type:'damage',target:'villain',amount:999}]:[{type:'damage',target:'hero',amount:999}]}]};
 return s;
}
`,
  },
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: bundlePath,
  logLevel: "silent",
});
const { outcomeFixture } = await import(pathToFileURL(bundlePath).href);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  reducedMotion: "reduce",
});
const errors = [],
  checks = [],
  audits = [],
  layouts = [];
page.on("pageerror", (e) => errors.push(e.message));
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const library = () =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem("champions.campaigns.v1")),
  );
async function journal() {
  await page.getByRole("button", { name: "Campaigns", exact: true }).click();
  await page.getByRole("heading", { name: "Campaigns", exact: true }).waitFor();
}
async function audit(name) {
  await page.evaluate(axe);
  const result = await page.evaluate(() =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    }),
  );
  const violations = result.violations.map(({ id, nodes }) => ({
    id,
    nodes: nodes.map(({ target, failureSummary }) => ({
      target,
      failureSummary,
    })),
  }));
  audits.push({ name, violations });
  assert.deepEqual(violations, [], name);
  const fit = await page.evaluate(() => ({
    width: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  layouts.push({ name, ...fit });
  assert.ok(fit.content <= fit.width + 1, `${name}: overflow`);
}
async function widths(name) {
  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await audit(`${name}-${width}`);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
}
async function proceed() {
  for (let i = 0; i < 80; i++) {
    const s = await saved();
    if (s.review) {
      await page.locator("[role=dialog] [data-proceed]").last().click();
      continue;
    }
    if (s.prompt) {
      const option =
        s.prompt.options.find((o) =>
          /^(pass|skip|continue|resolve|none)$/.test(o.id),
        ) || s.prompt.options[0];
      await page
        .getByRole("button", { name: option.label, exact: true })
        .click();
      continue;
    }
    break;
  }
}
async function begin() {
  // Tower Defense's setup asks the Black Order Besieger's question first.
  await proceed();
  await page
    .getByRole("button", { name: "Keep hand & begin", exact: true })
    .click();
  await proceed();
  assert.equal((await saved()).phase, "player");
}
async function outcome(won) {
  const s = outcomeFixture(await saved(), won);
  await page.evaluate((s) => {
    localStorage.setItem("champions.save.v1", JSON.stringify(s));
    const c = JSON.parse(localStorage.getItem("champions.campaigns.v1"));
    c.find((c) => c.id === s.campaign.id).game = s;
    localStorage.setItem("champions.campaigns.v1", JSON.stringify(c));
  }, s);
  await page.reload();
  await journal();
  await page.getByRole("button", { name: /Resume mission · round/ }).click();
  await page
    .getByRole("button", { name: "Resolve final game effect", exact: true })
    .click();
  await proceed();
  assert.equal((await saved()).phase, won ? "won" : "lost");
}
try {
  await page.goto(url);
  await journal();
  // The builder: the official campaign fixes the five scenarios in order.
  await page
    .getByLabel("Campaign name", { exact: true })
    .fill("Titan's shadow");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("mts");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, and healing places an acceleration token/,
    })
    .check();
  for (const [i, name] of [
    "Ebony Maw",
    "Tower Defense",
    "Thanos",
    "Hela",
    "Loki",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("mts-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "mts");
  assert.equal(created.official.expert, true);
  assert.deepEqual(created.official.log, { players: [{}], records: [] });
  await page.getByText("Campaign log", { exact: true }).first().waitFor();
  checks.push(
    "The builder creates The Mad Titan's Shadow's official expert campaign with its five scenarios in order and an empty campaign log.",
  );

  // Ebony Maw: Secure the Landing Pad and Security Breach.
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  const first = await saved();
  assert.equal(first.villainId, "ebony_maw");
  assert.equal(first.mtsCampaign.expert, true);
  assert.ok(first.sideSchemes.some((p) => p.code === "21180a"));
  assert.ok(first.encounter.deck.some((p) => p.code === "21181"));
  await begin();
  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  const log = (await library())[0].official.log;
  assert.deepEqual(log.records, ["cosmo"]);
  assert.ok(Number.isInteger(log.players[0].hp));
  await page
    .getByText("☑ Cosmo was added to the campaign pool", { exact: true })
    .waitFor();
  checks.push(
    "Winning Ebony Maw with Secure the Landing Pad defeated adds Cosmo to the campaign pool and records the identity's remaining hit points.",
  );

  // Expert campaign: an acceleration token heals to full before Tower
  // Defense, on the main scheme of the player's choice.
  await page.getByRole("group", { name: "Before the next scenario" }).waitFor();
  await page
    .getByRole("checkbox", {
      name: /place an acceleration token on the main scheme to heal to full/,
    })
    .check();
  await widths("mts-campaign-log");
  await page
    .locator("article.campaign-panel", { hasText: "Titan's shadow" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "tower_defense");
  assert.ok(next.sideSchemes.some((p) => p.code === "21182a"));
  assert.ok(!next.encounter.deck.some((p) => p.code === "21181"));
  assert.equal(next.mtsCampaign.setup.seats[0].healed, true);
  assert.ok(next.player.hp > log.players[0].hp);
  await begin();
  const tower = await saved();
  assert.deepEqual(tower.mtsCampaign.towerTokens, { proxima: 1 });
  await widths("mts-tower-defense");
  checks.push(
    "Tower Defense starts with Save the Shawarma Place, the identity healed to full, and its acceleration token on the main scheme the player chose.",
  );
  assert.deepEqual(errors, []);
  await writeFile(
    `${output}/report.json`,
    JSON.stringify({ checks, audits, layouts, errors }, null, 2),
  );
  console.log(
    JSON.stringify({
      flows: checks.length,
      audits: audits.length,
      layouts: layouts.length,
      errors: errors.length,
    }),
  );
} catch (e) {
  await page.screenshot({ path: `${output}/failure.png`, fullPage: true });
  await writeFile(
    `${output}/failure.txt`,
    String(e) + "\n" + (await page.locator("body").innerText()),
  );
  throw e;
} finally {
  await browser.close();
}
