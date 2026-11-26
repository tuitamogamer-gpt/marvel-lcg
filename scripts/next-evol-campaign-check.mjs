import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// NeXt Evolution's official campaign in the production build: the
// builder's campaign rules, the campaign log and its player side scheme
// table, the scheme chosen before each scenario, Marauders Defeated and
// Morlocks Saved, an earned environment and its Action, and the expert
// campaign's healing by an acceleration token.
const output = process.env.OUTPUT_DIR || "output/next-evol-campaign/browser";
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
 // Morlock Siege: two Marauders are already routed, one Morlock ally is
 // still in play and Assemble the Team has flipped to Team Assembled; the
 // hero ends the scenario wounded, so the expert campaign records it.
 if(won){
  s.player.hp=Math.max(1,s.player.hp-3);
  const piece=(code)=>({id:'c'+(s.nextId++),code,exhausted:false,damage:0,counters:0});
  // Two Marauders other than the one in play (its defeat routes the third).
  const current=s.villain.code.slice(0,5);
  const others=['40070','40071','40072','40073'].filter((c)=>c!==current);
  s.morlockSiege.routed=[piece(others[0]+'a'),piece(others[1]+'a')];
  s.sideSchemes=s.sideSchemes.filter((p)=>p.code!=='40190a');
  (s.environments||=[]).push(piece('40190b'));
  s.player.inPlay=s.player.inPlay.filter((p)=>p.code!=='40079');
  s.player.inPlay.push(piece('40079'));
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
    .fill("NeXt Evolution");
  await page
    .getByLabel("Campaign rules", { exact: true })
    .selectOption("next_evol");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, and healing places an acceleration token or deals you a facedown encounter card/,
    })
    .check();
  for (const [i, name] of [
    // Morlock Siege's villains are the Marauders.
    "Marauders",
    "On the Run",
    "Juggernaut",
    "Mister Sinister",
    "Stryfe",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("next-evol-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "next_evol");
  assert.equal(created.official.expert, true);
  assert.deepEqual(created.official.log, {
    players: [{}],
    marauders: [],
    schemes: {},
  });
  await page.getByText("Campaign log", { exact: true }).first().waitFor();
  checks.push(
    "The builder creates NeXt Evolution's official expert campaign with its five scenarios in order and an empty campaign log.",
  );

  // Morlock Siege: the group chooses a campaign player side scheme first.
  const start = page.getByRole("button", {
    name: "Start campaign",
    exact: true,
  });
  assert.equal(await start.isDisabled(), true);
  await page
    .getByLabel("Campaign player side scheme", { exact: true })
    .selectOption("40190a");
  await widths("next-evol-scheme");
  await start.click();
  const first = await saved();
  assert.equal(first.villainId, "morlock_siege");
  assert.equal(first.necCampaign.expert, true);
  assert.equal(first.necCampaign.setup.scheme, "40190a");
  assert.deepEqual((await library())[0].official.log.schemes, {
    "40190a": { stage: 0 },
  });
  await begin();
  const siege = await saved();
  assert.equal(siege.sideSchemes.find((p) => p.code === "40190a")?.counters, 4);
  assert.ok(siege.encounter.deck.some((p) => p.code === "40199"));
  await widths("next-evol-morlock-siege");
  checks.push(
    "Morlock Siege starts with Assemble the Team in play (4 threat) and Malice in the encounter deck once the group chooses the scheme.",
  );
  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  let log = (await library())[0].official.log;
  const names = {
    40070: "Arclight",
    40071: "Blockbuster",
    40072: "Chimera",
    40073: "Greycrow",
  };
  const routed = (await saved()).morlockSiege.routed.map((p) =>
    p.code.slice(0, 5),
  );
  assert.equal(log.marauders.length, 3);
  assert.deepEqual(
    log.marauders.slice(0, 2),
    routed.slice(0, 2).map((code) => names[code]),
  );
  assert.equal(log.morlocks, 1);
  assert.deepEqual(log.schemes["40190a"], { stage: 0, earned: true });
  assert.ok(Number.isInteger(log.players[0].hp));
  checks.push(
    "Winning Morlock Siege records the Routed villains as Marauders Defeated, the Morlock saved, Team Assembled as earned and the identity's remaining hit points.",
  );

  // On the Run: healing by an acceleration token, a new scheme, the earned
  // environment and its Action.
  await page.getByRole("group", { name: "Before the next scenario" }).waitFor();
  await page
    .getByRole("checkbox", {
      name: /place an acceleration token on the main scheme to heal to full hit points/,
    })
    .check();
  const offered = await page
    .getByLabel("Campaign player side scheme", { exact: true })
    .evaluate((select) => [...select.options].map((o) => o.value));
  assert.ok(!offered.includes("40190a"));
  await page
    .getByLabel("Campaign player side scheme", { exact: true })
    .selectOption("40192a");
  await widths("next-evol-campaign-log");
  await page
    .locator("article.campaign-panel", { hasText: "NeXt Evolution" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "on_the_run");
  assert.equal(next.necCampaign.setup.seats[0].heal, true);
  assert.equal(next.encounter.acceleration, 1);
  assert.ok(next.player.hp > log.players[0].hp);
  assert.equal(next.environments.find((p) => p.code === "40190b")?.counters, 1);
  await begin();
  const run = await saved();
  assert.ok(run.sideSchemes.some((p) => p.code === "40192a"));
  assert.ok(run.encounter.deck.some((p) => p.code === "40203"));
  assert.ok(run.villain.tough);
  const action = page.getByRole("button", {
    name: /Action · Remove 1 assembly counter/,
  });
  await action.waitFor();
  await widths("next-evol-on-the-run");
  await action.click();
  await proceed();
  assert.equal(
    (await saved()).environments.find((p) => p.code === "40190b")?.counters,
    0,
  );
  checks.push(
    "On the Run starts with the acceleration token for healing, Gear Up chosen, Overburdened in the deck, tough enemies and Team Assembled, whose Action spends its counter.",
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
