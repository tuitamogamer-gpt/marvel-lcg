import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// Agents of S.H.I.E.L.D.'s official campaign in the production build: the
// builder's campaign rules (Thunderbolts with one more modular set per hero),
// the evidence prepared at creation, the Executive Board in scenario #1, the
// victory instructions (secret counters, minions and side schemes, evidence
// for a Board Member without secrets, expert hit points), the next game's
// carried secret counters, Alert Level threat, healing secret counter and
// evidence Setup ability, and a lost scenario retried with no penalty.
const output = process.env.OUTPUT_DIR || "output/aos-campaign/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:4173";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const bundlePath = resolve(output, "fixtures.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
export function outcomeFixture(input, won, counters = {}) {
 const s=structuredClone(input);
 if(s.phase!=='player') throw Error('Start the actual mission first');
 if(won){
  // The hero ends wounded; the Board Members end with these secret counters.
  s.player.hp=Math.max(1,s.player.hp-3);
  for(const p of s.environments||[]) if(p.code in counters) p.counters=counters[p.code];
 }
 s.review=null;s.queue=[];
 const hit=(target)=>({type:'damage',target,amount:999});
 s.prompt={kind:'choice',title:'Campaign result fixture',text:'Resolve the final native game effect.',options:[{id:'finish',label:'Resolve final game effect',effects:won?[hit('villain'),hit('villain'),hit('villain'),hit('villain')]:[hit('hero'),hit('hero')]}]};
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
  layouts = [],
  prompts = [];
page.on("pageerror", (e) => errors.push(e.message));
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
const library = () =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem("champions.campaigns.v1")),
  );
const CMO = "50181a";
const CSO = "50182a";
const CTO = "50183a";
const SCENARIOS = [
  "Black Widow",
  "Batroc",
  "M.O.D.O.K.",
  "Thunderbolts",
  "Baron Zemo",
];
const board = (s) =>
  Object.fromEntries(
    (s.environments || [])
      .filter((p) => [CMO, CSO, CTO].includes(p.code))
      .map((p) => [p.code, p.counters]),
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
      prompts.push(s.prompt.title);
      const index = Math.max(
        0,
        s.prompt.options.findIndex((o) =>
          /^(pass|skip|continue|resolve|none|finish)$/.test(o.id),
        ),
      );
      // The decision's own option: a board card can share its name.
      await page.locator(".decision-option").nth(index).click();
      continue;
    }
    break;
  }
}
async function begin() {
  await proceed();
  await page
    .getByRole("button", { name: "Keep hand & begin", exact: true })
    .click();
  await proceed();
  assert.equal((await saved()).phase, "player");
}
/** Replace the saved table (and the campaign's copy), then resume it. */
async function replace(s) {
  await page.evaluate((s) => {
    localStorage.setItem("champions.save.v1", JSON.stringify(s));
    const c = JSON.parse(localStorage.getItem("champions.campaigns.v1"));
    c.find((c) => c.id === s.campaign.id).game = s;
    localStorage.setItem("champions.campaigns.v1", JSON.stringify(c));
  }, s);
  await page.reload();
  await journal();
  await page.getByRole("button", { name: /Resume mission · round/ }).click();
}
async function outcome(won, counters) {
  await replace(outcomeFixture(await saved(), won, counters));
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
    .fill("Agents of S.H.I.E.L.D.");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("aos");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, healing places a secret counter on a Board Member/,
    })
    .check();
  for (const [i, name] of SCENARIOS.entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  // Thunderbolts: one modular set plus one for the hero.
  assert.equal(
    await page.getByLabel("Mission 4 modular set 2", { exact: true }).count(),
    1,
  );
  assert.equal(
    await page.getByLabel("Mission 4 modular set 3", { exact: true }).count(),
    0,
  );
  await widths("aos-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  let c = (await library())[0];
  assert.equal(c.official.id, "aos");
  assert.equal(c.official.expert, true);
  assert.equal(c.official.log.aim.length, 3);
  assert.equal(c.official.log.shield.length, 6);
  assert.equal(c.stages[3].modules.length, 2);
  await page
    .getByText("Remaining Secret Counters by Scenario", { exact: true })
    .waitFor();
  await page.getByText(/27 of 27 left/).waitFor();
  checks.push(
    "The builder creates Agents of S.H.I.E.L.D.'s official expert campaign with its five scenarios (Thunderbolts with a modular set per hero) and prepares the evidence; the campaign card shows the log with all 27 combinations.",
  );

  // Scenario #1: the Executive Board joins Black Widow.
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  const first = await saved();
  assert.equal(first.villainId, "black_widow_villain");
  assert.equal(first.aosCampaign.setup.stage, 0);
  assert.deepEqual(board(first), { [CMO]: 2, [CSO]: 2, [CTO]: 2 });
  assert.equal(
    first.encounter.deck.filter((p) => /^50184[abc]$/.test(p.code)).length,
    3,
  );
  await begin();
  await widths("aos-black-widow");
  checks.push(
    "Black Widow starts with the three Board Members (2 secret counters each) and A.I.M. Interference shuffled into the encounter deck.",
  );

  // Victory: the instructions update the campaign log.
  const shield = c.official.log.shield;
  await outcome(true, { [CMO]: 0, [CSO]: 3, [CTO]: 1 });
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  c = (await library())[0];
  let log = c.official.log;
  assert.deepEqual(log.secrets, [{ [CMO]: 0, [CSO]: 3, [CTO]: 1 }]);
  assert.ok(Number.isInteger(log.threats));
  assert.deepEqual(log.exposed, [0]);
  assert.deepEqual(log.gained, [shield[0]]);
  assert.ok(Number.isInteger(log.players[0].hp));
  await page.getByText("Evidence gained", { exact: true }).waitFor();
  await page.getByText(/of 27 left/).waitFor();
  checks.push(
    "Winning Black Widow records each Board Member's secret counters, the minions and side schemes in play and the hero's hit points, and Chief Medical Officer without secrets gains an evidence card that crosses out combinations.",
  );

  // The next game: the healing secret counter, the carried counters, Alert
  // Level's threat and the evidence card's Setup ability.
  const heal = page.getByLabel(/'s healing secret counter$/);
  await heal.selectOption(CMO);
  await widths("aos-campaign-card");
  await page
    .locator("article.campaign-panel", { hasText: "Agents of S.H.I.E.L.D." })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const second = await saved();
  assert.equal(second.villainId, "batroc");
  assert.deepEqual(second.aosCampaign.setup.secrets, log.secrets[0]);
  assert.equal(second.aosCampaign.setup.seats[0].healBoard, CMO);
  assert.ok(second.aosCampaign.setup.seats[0].heal > 0);
  assert.deepEqual(board(second), { [CMO]: 1, [CSO]: 3, [CTO]: 1 });
  assert.ok(second.player.hp > log.players[0].hp);
  assert.equal(
    second.environments.find((p) => p.code === "50090a").counters,
    // Expert mode is off: Alert Level starts empty, plus the record.
    log.threats,
  );
  assert.deepEqual(second.aosCampaign.setup.gained, log.gained);
  prompts.length = 0;
  await begin();
  assert.ok(
    prompts.some((title) => / \(Setup\)$/.test(title)),
    JSON.stringify(prompts),
  );
  await widths("aos-batroc");
  checks.push(
    "Batroc starts with the recorded secret counters, Alert Level threat for Black Widow's minions and side schemes, the hero healed by a secret counter on Chief Medical Officer, and the gained evidence card's Setup ability after the mulligans.",
  );

  // A lost scenario is retried with no penalty.
  await outcome(false);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  const after = (await library())[0].official.log;
  assert.deepEqual(after, log);
  await page
    .getByRole("button", { name: "Retry mission", exact: true })
    .waitFor();
  await widths("aos-after-loss");
  checks.push(
    "Losing Batroc leaves the campaign log unchanged, and the scenario can be retried.",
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
  await writeFile(
    `${output}/failure-state.json`,
    JSON.stringify(await saved().catch(() => null), null, 1),
  );
  await page.screenshot({ path: `${output}/failure.png`, fullPage: true });
  await writeFile(
    `${output}/failure.txt`,
    String(e) + "\n" + (await page.locator("body").innerText()),
  );
  throw e;
} finally {
  await browser.close();
}
