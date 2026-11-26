import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// The Rise of Red Skull's official campaign in the production build: the
// builder's campaign rules, the campaign log, a victory's reward choice, the
// expert campaign's healing choice and the next scenario's campaign setup.
const output = process.env.OUTPUT_DIR || "output/rors-campaign/browser";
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
  await page.getByLabel("Campaign name", { exact: true }).fill("Hydra rising");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("rors");
  await page
    .getByRole("checkbox", { name: /Expert campaign: hit points carry over/ })
    .check();
  for (const [i, name] of [
    "Crossbones",
    "Absorbing Man",
    "Taskmaster",
    "Zola",
    "Red Skull",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("rors-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "rors");
  assert.equal(created.official.expert, true);
  await page.getByText("Campaign log", { exact: true }).first().waitFor();
  checks.push(
    "The builder creates The Rise of Red Skull's official expert campaign with its five scenarios in order and an empty campaign log.",
  );

  // Crossbones: a victory asks each player for a Tech upgrade.
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  assert.equal((await saved()).villainId, "crossbones");
  assert.equal((await saved()).rorsCampaign.expert, true);
  await begin();
  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  await page.getByText("CAMPAIGN LOG TO UPDATE", { exact: true }).waitFor();
  await page
    .getByRole("heading", { name: "Victory over Crossbones", exact: true })
    .waitFor();
  assert.ok(
    await page
      .getByRole("button", { name: "Start next mission", exact: true })
      .isDisabled(),
  );
  await widths("rors-rewards");
  await page
    .locator(".campaign-panel", { hasText: "Hydra rising" })
    .screenshot({ path: `${output}/rewards.png` });
  const experimental = (await library())[0].official.log.experimental;
  assert.ok(experimental.length >= 1);
  await page
    .getByRole("combobox", { name: /Tech upgrade$/ })
    .first()
    .selectOption("04156");
  await page
    .getByRole("button", { name: "Record in the campaign log", exact: true })
    .click();
  assert.equal((await library())[0].official.log.players[0].tech, "04156");
  await page.getByText("Tactical Scanner", { exact: true }).first().waitFor();
  checks.push(
    "Winning Crossbones records its Experimental Weapons and holds the next scenario until a Tech upgrade is chosen; the choice enters the campaign log.",
  );
  // Between scenarios the decks selected in Play can replace the campaign's.
  await page
    .getByRole("button", {
      name: "Use the decks selected in Play",
      exact: true,
    })
    .click();
  await page
    .getByText("The campaign now uses the decks selected in Play.", {
      exact: false,
    })
    .first()
    .waitFor();
  assert.equal((await library())[0].heroes[0].heroId, "spider_man");
  checks.push(
    "Between scenarios the campaign takes the decks selected in Play for its heroes.",
  );

  // Expert campaign: the recorded hit points carry over; healing is offered.
  await page.getByRole("group", { name: "Before the next scenario" }).waitFor();
  const hp = (await library())[0].official.log.players[0].hp;
  assert.ok(Number.isInteger(hp));
  await widths("rors-healing");
  await page
    .locator(".campaign-panel", { hasText: "Hydra rising" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "absorbing_man");
  assert.ok(next.player.inPlay.some((p) => p.code === "04156"));
  for (const code of experimental)
    assert.ok(next.encounter.deck.some((p) => p.code === code));
  assert.equal(next.player.hp, hp);
  await begin();
  checks.push(
    "Absorbing Man starts with the Tech upgrade in play, the recorded Experimental Weapons in the encounter deck and the identity at its recorded hit points.",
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
