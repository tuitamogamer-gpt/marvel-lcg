import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// The Galaxy's Most Wanted's official campaign in the production build: the
// builder's campaign rules, the campaign log, a victory's units, The Market,
// the expert campaign's healing for a unit and the next scenario's setup.
const output = process.env.OUTPUT_DIR || "output/gmw-campaign/browser";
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
 // The hero ends the scenario wounded, so the expert campaign records it.
 if(won) s.player.hp=Math.max(1,s.player.hp-3);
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
  await page.getByLabel("Campaign name", { exact: true }).fill("Most wanted");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("gmw");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, healing costs 1 unit/,
    })
    .check();
  for (const [i, name] of [
    "Drang",
    "Collector",
    "Escape the Museum",
    "Nebula",
    "Ronan the Accuser",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("gmw-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "gmw");
  assert.equal(created.official.expert, true);
  assert.deepEqual(created.official.log.players[0], { units: 0, market: [] });
  await page.getByText("Campaign log", { exact: true }).first().waitFor();
  checks.push(
    "The builder creates The Galaxy's Most Wanted's official expert campaign with its five scenarios in order and an empty campaign log.",
  );

  // Brotherhood of Badoon: the challenge side scheme and Badoon Headhunter.
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  const first = await saved();
  assert.equal(first.villainId, "brotherhood_of_badoon");
  assert.equal(first.gmwCampaign.expert, true);
  assert.ok(first.sideSchemes.some((p) => p.code === "16178a"));
  assert.ok(first.encounter.deck.some((p) => p.code === "16183"));
  await begin();
  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "The Market", exact: true })
    .waitFor();
  const units = (await library())[0].official.log.players[0].units;
  assert.ok(units >= 1);
  const hp = (await library())[0].official.log.players[0].hp;
  assert.ok(Number.isInteger(hp));
  checks.push(
    "Winning Brotherhood of Badoon records units and the identity's remaining hit points in the campaign log.",
  );

  // The Market: a card bought with units joins the player's deck.
  await widths("gmw-market");
  await page
    .locator("article.campaign-panel", { hasText: "Most wanted" })
    .screenshot({ path: `${output}/market.png` });
  await page
    .getByRole("combobox", { name: /Market card$/ })
    .first()
    .selectOption("16150");
  await page
    .getByRole("button", { name: /^Buy for / })
    .first()
    .click();
  const bought = (await library())[0].official.log.players[0];
  assert.deepEqual(bought.market, ["16150"]);
  assert.equal(bought.units, units - 1);
  await page.getByText("Brainstorm", { exact: true }).first().waitFor();
  checks.push(
    "The Market sells Brainstorm for its unit cost; the campaign log records it in the player's deck.",
  );

  // Expert campaign: spend a unit to heal to full before the next scenario.
  await page.getByRole("group", { name: "Before the next scenario" }).waitFor();
  await page
    .getByRole("checkbox", { name: /spend 1 unit to heal to full/ })
    .check();
  await widths("gmw-healing");
  await page
    .locator("article.campaign-panel", { hasText: "Most wanted" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "infiltrate_the_museum");
  assert.ok(next.sideSchemes.some((p) => p.code === "16179a"));
  assert.ok(
    [...next.player.deck, ...next.player.hand].some((p) => p.code === "16150"),
  );
  assert.ok(next.player.hp > hp);
  assert.equal(next.gmwCampaign.setup.seats[0].healed, true);
  await begin();
  checks.push(
    "Infiltrate the Museum starts with Gallery of Splendor, Brainstorm in the deck and the identity healed to full for a unit.",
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
