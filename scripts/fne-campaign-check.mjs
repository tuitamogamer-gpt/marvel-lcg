import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// Fear No Evil's official campaign in the production build: the builder's
// campaign rules, the first campaign setup's environment draw, the scenario
// and Underling chosen on the campaign card, the victory instructions
// (Trust Established, a unique ally removed from the campaign, expert hit
// points), the deck that falls below its minimum, the next game's Completed
// environment, Typhoid Mary and the expert healing, and a loss progressing
// the scenario in the expert campaign.
const output = process.env.OUTPUT_DIR || "output/fne-campaign/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:4173";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const bundlePath = resolve(output, "fixtures.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import catalog from "./src/data/catalog-cards.json" with { type: "json" };
const cards=new Map(catalog.map((c)=>[c.code,c]));
const piece=(s,code)=>({id:'c'+(s.nextId++),code,exhausted:false,damage:0,counters:0,tough:false,stunned:false,confused:false});
export function outcomeFixture(input, won) {
 const s=structuredClone(input);
 if(s.phase!=='player') throw Error('Start the actual mission first');
 let removed='';
 if(won){
  // The hero ends wounded; Disturbed Psyche has 2 threat; a unique ally of
  // the deck was removed from the game.
  s.player.hp=Math.max(1,s.player.hp-3);
  (s.environments||=[]).push(piece(s,'60112'));
  s.fearNoEvil.psyche={damage:0,threat:2};
  const zone=[s.player.deck,s.player.hand].find((z)=>z.some((p)=>cards.get(p.code)?.type_code==='ally'&&cards.get(p.code)?.is_unique));
  const i=zone.findIndex((p)=>cards.get(p.code)?.type_code==='ally'&&cards.get(p.code)?.is_unique);
  const [ally]=zone.splice(i,1);
  s.removed.push(ally);
  removed=cards.get(ally.code).name;
 }
 s.review=null;s.queue=[];
 s.prompt={kind:'choice',title:'Campaign result fixture',text:'Resolve the final native game effect.',options:[{id:'finish',label:'Resolve final game effect',effects:won?[{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999}]:[{type:'damage',target:'hero',amount:999},{type:'damage',target:'hero',amount:999}]}]};
 // (Two hits: Art Museum Heist's Completed side gave the identity a tough status card.)
 return {s,removed};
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
const SCENARIOS = {
  fne_protection_racket: "Protection Racket",
  fne_the_getaway: "The Getaway",
  fne_art_museum_heist: "Art Museum Heist",
  fne_the_raft_breakout: "The Raft Breakout",
  fne_stop_the_presses: "Stop the Presses!",
};
const ENVIRONMENT = {
  fne_art_museum_heist: "60205",
  fne_the_getaway: "60206",
  fne_protection_racket: "60207",
  fne_the_raft_breakout: "60208",
  fne_stop_the_presses: "60209",
};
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
async function outcome(won) {
  const { s, removed } = outcomeFixture(await saved(), won);
  await replace(s);
  await page
    .getByRole("button", { name: "Resolve final game effect", exact: true })
    .click();
  await proceed();
  assert.equal((await saved()).phase, won ? "won" : "lost");
  return removed;
}
const scenarioSelect = () =>
  page.getByLabel("Fear No Evil scenario", { exact: true });
/** The open scenarios offered on the campaign card. */
const offered = () =>
  scenarioSelect().evaluate((select) =>
    [...select.options].map((o) => o.value).filter(Boolean),
  );
try {
  await page.goto(url);
  await journal();
  // The builder: the official campaign fixes the six scenarios.
  await page.getByLabel("Campaign name", { exact: true }).fill("Fear No Evil");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("fne");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, healing deals you a facedown encounter card/,
    })
    .check();
  for (const [i, name] of [...Object.values(SCENARIOS), "Kingpin"].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("fne-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  let c = (await library())[0];
  assert.equal(c.official.id, "fne");
  assert.equal(c.official.expert, true);
  assert.equal(c.official.log.drawn.length, 2);
  for (const id of c.official.log.drawn)
    assert.equal(c.official.log.scenarios[id].marks, 1);
  await page.getByText("Latest campaign setup", { exact: true }).waitFor();
  checks.push(
    "The builder creates Fear No Evil's official expert campaign with its six scenarios; the first campaign setup draws two environments and marks their scenarios.",
  );

  // The group chooses the scenario and the first playthrough's Underling.
  const open = await offered();
  assert.deepEqual(open, Object.keys(SCENARIOS));
  const chosen = "fne_art_museum_heist";
  await scenarioSelect().selectOption(chosen);
  await page
    .getByLabel("Underling villain", { exact: true })
    .selectOption("hammerhead");
  await widths("fne-setup");
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  const first = await saved();
  assert.equal(first.villainId, chosen);
  assert.equal(first.fearNoEvil.underling, "hammerhead");
  assert.equal(
    first.fneCampaign.setup.marks,
    c.official.log.scenarios[chosen]?.marks || 0,
  );
  assert.equal(
    (await library())[0].official.log.scenarios[chosen].villain,
    "hammerhead",
  );
  await begin();
  await widths("fne-heist");
  checks.push(
    "Art Museum Heist starts against Hammerhead, the next Underling in the rulebook's list, recorded next to the scenario.",
  );

  // Victory: the instructions update the campaign log.
  const removed = await outcome(true);
  assert.ok(removed);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  c = (await library())[0];
  let log = c.official.log;
  assert.equal(log.scenarios[chosen].status, "completed");
  assert.equal(log.trust, true);
  assert.deepEqual(log.removed, [removed]);
  assert.ok(log.players[0].removedCards.length >= 1);
  assert.ok(Number.isInteger(log.players[0].hp));
  assert.ok(!log.drawn.includes(chosen));
  await page
    .getByText(`Allies/Supports Removed from the Campaign`, { exact: true })
    .waitFor();
  checks.push(
    `Winning Art Museum Heist completes it, checks Trust Established, removes ${removed} from the campaign, records the hero's hit points and draws the next environments.`,
  );

  // The deck lost a card below its minimum: it gains one first.
  const add = page.getByLabel(/^Card to add to /);
  await add.waitFor();
  const addable = await add.evaluate((select) =>
    [...select.options].map((o) => o.value).filter(Boolean),
  );
  assert.ok(addable.length > 0);
  await add.selectOption(addable[0]);
  await page.getByRole("button", { name: "Add to deck", exact: true }).click();
  await page.getByLabel(/^Card to add to /).waitFor({ state: "detached" });
  checks.push(
    "The deck that lost the removed ally falls below its minimum size and gains a card on the campaign card.",
  );

  // The next game: the expert healing, a Completed environment and Typhoid
  // Mary.
  const next = (await offered())[0];
  await scenarioSelect().selectOption(next);
  const heal = page.getByRole("checkbox", {
    name: /deal yourself a facedown encounter card to heal \d+ damage \(REC\)/,
  });
  await heal.check();
  await widths("fne-campaign-card");
  await page
    .locator("article.campaign-panel", { hasText: "Fear No Evil" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const second = await saved();
  assert.equal(second.villainId, next);
  assert.notEqual(second.fearNoEvil.underling, "hammerhead");
  assert.ok(
    second.fneCampaign.setup.environments.includes(`${ENVIRONMENT[chosen]}a`),
  );
  assert.ok(
    (second.environments || []).some(
      (p) => p.code === `${ENVIRONMENT[chosen]}a`,
    ),
  );
  assert.ok(second.player.inPlay.some((p) => p.code === "60210a"));
  assert.ok(second.fneCampaign.setup.seats[0].heal > 0);
  assert.ok(second.player.hp > log.players[0].hp);
  assert.ok(
    second.encounter.dealt.some((p) => p.dealtTo === second.players[0].id),
  );
  assert.ok(
    ![...second.player.deck, ...second.player.hand].some(
      (p) => p.code === c.official.log.players[0].removedCards[0],
    ),
  );
  await begin();
  await widths("fne-second");
  checks.push(
    "The next scenario starts with Art Museum Heist's Completed environment in play, Typhoid Mary as a campaign ally, the healed hero dealt a facedown encounter card and the removed ally out of the deck.",
  );

  // Expert campaign: a loss progresses the scenario.
  const marks = (await library())[0].official.log.scenarios[next]?.marks || 0;
  await outcome(false);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  log = (await library())[0].official.log;
  assert.ok(
    log.scenarios[next].status === "failed" ||
      log.scenarios[next].marks >= marks + 1,
  );
  assert.equal(log.players[0].defeated, true);
  await page
    .getByRole("checkbox", {
      name: /\(defeated in the last game\)/,
    })
    .waitFor();
  await widths("fne-after-loss");
  checks.push(
    "Losing in the expert campaign progresses the scenario in the campaign log, and the defeated hero must heal to rejoin.",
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
