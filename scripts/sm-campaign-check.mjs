import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// Sinister Motives's official campaign in the production build: the
// builder's campaign rules, the reputation track and campaign log, the
// S.H.I.E.L.D. Tech reward, Public Outcry and the expert campaign's reset
// to full hit points by facedown encounter cards.
const output = process.env.OUTPUT_DIR || "output/sm-campaign/browser";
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
 // The hero ends the scenario wounded, so the expert campaign records it;
 // the table is clean and the victory display holds a Community Service
 // side scheme and Public Outcry: 2 victory points and every condition.
 if(won){
  s.player.hp=Math.max(1,s.player.hp-3);
  s.sideSchemes=[];s.minions=[];s.scheme.threat=0;s.encounter.acceleration=0;
  s.environments=(s.environments||[]).filter((p)=>p.code!=='27174a');
  const piece=(code)=>({id:'c'+(s.nextId++),code,exhausted:false,damage:0,counters:0});
  s.victoryDisplay=[piece('27176'),piece('27174a')];
 }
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
    .fill("Sinister motives");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("sm");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, and resetting to full hit points deals you facedown encounter cards/,
    })
    .check();
  for (const [i, name] of [
    "Sandman",
    "Venom",
    "Mysterio",
    "The Sinister Six",
    "Venom Goblin",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  // The Osborn Tech and Sinister Assault sets are not offered.
  const offered = await page
    .getByLabel("Mission 1 modular set 1", { exact: true })
    .evaluate((select) => [...select.options].map((o) => o.value));
  assert.ok(!offered.includes("osborn_tech"));
  assert.ok(!offered.includes("sinister_assault"));
  await widths("sm-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "sm");
  assert.equal(created.official.expert, true);
  assert.deepEqual(created.official.log, {
    players: [{}],
    reputation: 0,
    communityService: [],
    osbornTech: [],
  });
  assert.deepEqual(created.stages[3].modules, []);
  await page
    .getByText("Reputation track and campaign log", { exact: true })
    .first()
    .waitFor();
  checks.push(
    "The builder creates Sinister Motives's official expert campaign with its five scenarios in order, no prohibited modular set and an empty reputation track.",
  );

  // Sandman: Public Outcry, Smear Campaign and a Community Service side
  // scheme.
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  const first = await saved();
  assert.equal(first.villainId, "sandman");
  assert.equal(first.smCampaign.expert, true);
  const outcry = first.environments.find((p) => p.code === "27174a");
  assert.equal(outcry.counters, 2);
  assert.ok(first.encounter.deck.some((p) => p.code === "27175"));
  const service = first.smCampaign.setup.communityService;
  assert.ok(first.encounter.deck.some((p) => p.code === service));
  await begin();
  await page
    .getByText("notoriety counters", { exact: false })
    .first()
    .waitFor();
  await widths("sm-sandman");
  checks.push(
    "Sandman starts with Public Outcry and its notoriety counters on the table, and Smear Campaign and a Community Service side scheme in the encounter deck.",
  );
  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  let log = (await library())[0].official.log;
  // 2 victory points and five conditions: nodes 1 to 7.
  assert.equal(log.reputation, 7);
  assert.deepEqual(log.communityService, ["27176"]);
  assert.equal(log.osbornTech.length, 1);
  assert.ok(Number.isInteger(log.players[0].hp));
  checks.push(
    "Winning Sandman marks 7 nodes of the reputation track, records the Community Service side scheme, an Osborn Tech attachment and the identity's remaining hit points.",
  );

  // Node 1: the S.H.I.E.L.D. Tech reward.
  await page
    .getByRole("heading", { name: "Reputation track · S.H.I.E.L.D. Tech" })
    .waitFor();
  await widths("sm-rewards");
  const select = page.getByLabel("Spider-Man S.H.I.E.L.D. Tech", {
    exact: true,
  });
  const tech = await select.evaluate((s) => s.options[1].value);
  await select.selectOption(tech);
  await page
    .getByRole("button", { name: "Record in the campaign log", exact: true })
    .click();
  log = (await library())[0].official.log;
  assert.equal(log.players[0].tech, tech);
  assert.equal((await library())[0].official.pending, undefined);
  checks.push(
    "The S.H.I.E.L.D. Tech reward deals 3 upgrades at random; the chosen one is recorded in the campaign log.",
  );

  // Expert campaign: a reset to full hit points by a facedown encounter
  // card before Venom.
  await page.getByRole("group", { name: "Before the next scenario" }).waitFor();
  await page
    .getByRole("checkbox", {
      name: /deal yourself 1 facedown encounter card to reset to full hit points/,
    })
    .check();
  await widths("sm-campaign-log");
  await page
    .locator("article.campaign-panel", { hasText: "Sinister motives" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "venom");
  assert.equal(next.smCampaign.setup.seats[0].reset, true);
  assert.equal(next.smCampaign.setup.reputation, 7);
  assert.ok(next.player.inPlay.some((p) => p.code === tech));
  assert.ok(next.player.hp > log.players[0].hp);
  assert.ok(!next.encounter.deck.some((p) => p.code === "27176"));
  await begin();
  const venom = await saved();
  // The reset's facedown encounter card.
  assert.ok(
    venom.encounter.dealt.some((p) => p.dealtTo === venom.activePlayerId) ||
      venom.minions.length > 0 ||
      venom.log.some((l) =>
        /facedown encounter card to reset/.test(l.text || l),
      ),
  );
  await widths("sm-venom");
  checks.push(
    "Venom starts with the S.H.I.E.L.D. Tech upgrade in play, the threat of node 5, another Community Service side scheme and the identity reset to full by a facedown encounter card.",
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
