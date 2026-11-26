import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// Age of Apocalypse's official campaign in the production build: the
// builder's campaign rules, the setup ally search, the mission area with its
// MISSION side scheme and OVERSEER, Mission Team's mission attempt and cost
// reduction, an ally played to the mission, the victory instructions in the
// campaign log, a mission's reward card and the expert campaign's healing.
const output = process.env.OUTPUT_DIR || "output/aoa-campaign/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:4173";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const bundlePath = resolve(output, "fixtures.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
const piece=(s,code,owner)=>{const p={id:'c'+(s.nextId++),code,exhausted:false,damage:0,counters:0,tough:false,stunned:false,confused:false};if(owner)p.ownerId=owner;return p;};
const clear=(s)=>{s.review=null;s.queue=[];s.prompt=null;s.player.form='hero';return s;};
/** Black Widow (physical) at the mission and Strength (physical) on top of
 * the deck; Mission Team ready. */
export function attemptFixture(input) {
 const s=clear(structuredClone(input));
 s.aoaCampaign.area.push(piece(s,'01075',s.activePlayerId));
 s.player.deck.unshift(piece(s,'01090',s.activePlayerId));
 for(const p of s.player.inPlay) if(p.code==='45171a') p.exhausted=false;
 return s;
}
/** Tigra and a resource in hand; Mission Team ready. */
export function allyFixture(input) {
 const s=clear(structuredClone(input));
 s.player.hand.push(piece(s,'01051',s.activePlayerId),piece(s,'01089',s.activePlayerId));
 for(const p of s.player.inPlay) if(p.code==='45171a') p.exhausted=false;
 return s;
}
export function outcomeFixture(input, won) {
 const s=structuredClone(input);
 if(s.phase!=='player') throw Error('Start the actual mission first');
 // Evacuate Survivors and the Overseer were defeated; the hero ends the
 // scenario wounded, so the expert campaign records it.
 if(won){
  s.player.hp=Math.max(1,s.player.hp-3);
  s.aoaCampaign.mission='45167a';
  s.aoaCampaign.missionDefeated=true;
  s.aoaCampaign.overseerDefeated=true;
 }
 s.review=null;s.queue=[];
 s.prompt={kind:'choice',title:'Campaign result fixture',text:'Resolve the final native game effect.',options:[{id:'finish',label:'Resolve final game effect',effects:won?[{type:'damage',target:s.villain.id,amount:999},{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999}]:[{type:'damage',target:'hero',amount:999}]}]};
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
const { attemptFixture, allyFixture, outcomeFixture } = await import(
  pathToFileURL(bundlePath).href
);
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
  await replace(outcomeFixture(await saved(), won));
  await page
    .getByRole("button", { name: "Resolve final game effect", exact: true })
    .click();
  await proceed();
  assert.equal((await saved()).phase, won ? "won" : "lost");
}
/** Wait until the saved table has a prompt of this kind. */
async function prompted(kind) {
  for (let i = 0; i < 100; i++) {
    const s = await saved();
    if (s.prompt?.kind === kind) return s;
    // The guided tempo confirms each decision before the next step.
    if (s.review) {
      await page.locator("[role=dialog] [data-proceed]").last().click();
      continue;
    }
    await page.waitForTimeout(50);
  }
  throw Error(`Timed out waiting for a ${kind} prompt`);
}
async function choice(match) {
  const s = await prompted("choice");
  assert.equal(s.prompt?.kind, "choice", JSON.stringify(s.prompt));
  const index = s.prompt.options.findIndex((o) => match.test(o.label));
  assert.ok(index >= 0, `${s.prompt.title}: missing ${match}`);
  await page.locator(".decision-option").nth(index).click();
}
async function pay() {
  await prompted("payment");
  await page
    .getByRole("button", { name: "Suggest resources", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm payment", exact: true })
    .click();
}
const scheme = (s) =>
  s.aoaCampaign.area.find((p) => /^4516[6-9]a|^45170a/.test(p.code));
try {
  await page.goto(url);
  await journal();
  // The builder: the official campaign fixes the five scenarios in order.
  await page
    .getByLabel("Campaign name", { exact: true })
    .fill("Age of Apocalypse");
  await page.getByLabel("Campaign rules", { exact: true }).selectOption("aoa");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, healing places 3 threat on the mission side scheme/,
    })
    .check();
  for (const [i, name] of [
    "Unus",
    "Four Horsemen",
    "Apocalypse",
    "Dark Beast",
    "En Sabah Nur",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("aoa-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "aoa");
  assert.equal(created.official.expert, true);
  assert.deepEqual(created.official.log, {
    players: [{}],
    missions: {},
    overseers: [],
  });
  await page.getByText("Campaign log", { exact: true }).first().waitFor();
  checks.push(
    "The builder creates Age of Apocalypse's official expert campaign with its five scenarios in order and an empty campaign log.",
  );

  // Unus: the setup ally search, the mission area and Mission Team.
  await page
    .getByRole("button", { name: "Start campaign", exact: true })
    .click();
  const first = await saved();
  assert.equal(first.villainId, "unus");
  const st = first.aoaCampaign;
  assert.ok(["45166a", "45167a", "45168a", "45169a"].includes(st.mission));
  assert.ok(/^4518[0-3]a$|^45179a$/.test(st.overseer));
  await begin();
  const unus = await saved();
  assert.ok(unus.player.inPlay.some((p) => p.code === "45171a"));
  assert.equal(scheme(unus).counters, 5);
  assert.equal(unus.player.hand.length > 0, true);
  await page.getByRole("region", { name: "Mission area" }).waitFor();
  await widths("aoa-unus");
  checks.push(
    "Unus starts with a random MISSION side scheme and OVERSEER in the mission area, Mission Team under the first player's control and the searched ally in the opening hand.",
  );

  // A mission attempt from Mission Team.
  await replace(attemptFixture(await saved()));
  const attempt = page.getByRole("button", {
    name: /Action · exhaust Mission Team → make a mission attempt/,
  });
  await attempt.waitFor();
  await widths("aoa-attempt");
  await attempt.click();
  await proceed();
  const attempted = await saved();
  assert.equal(attempted.aoaCampaign.attempts, 1);
  assert.equal(scheme(attempted).counters, 3);
  assert.equal(
    attempted.aoaCampaign.area.find((p) => p.code === "01075").damage,
    1,
  );
  checks.push(
    "Mission Team's attempt discards Strength, Black Widow participates, her THW removes 2 threat and the Forced Response places an attempt counter and deals her 1 damage.",
  );

  // Mission Team's cost reduction and an ally played to the mission.
  await replace(allyFixture(await saved()));
  await page
    .getByRole("button", {
      name: /Action · exhaust Mission Team → the next ally played to the mission this phase costs 2 less/,
    })
    .click();
  await proceed();
  // The hand's own play button; a dispatched click, since the tabletop's
  // overlapping hand fan can take a pointer click meant for it.
  await page
    .getByRole("button", { name: "Play now: Tigra", exact: true })
    .first()
    .dispatchEvent("click");
  await choice(/^The mission area · cost 1/);
  await pay();
  await proceed();
  const played = await saved();
  assert.ok(played.aoaCampaign.area.some((p) => p.code === "01051"));
  assert.ok(!played.player.inPlay.some((p) => p.code === "01051"));
  await widths("aoa-mission-ally");
  checks.push(
    "After Mission Team's reduction, Tigra is played to the mission area for 1 resource; she is not in the player's area.",
  );

  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  let log = (await library())[0].official.log;
  assert.deepEqual(log.missions, { "45167a": "defeated" });
  assert.deepEqual(log.overseers, [st.overseer]);
  assert.ok(Number.isInteger(log.players[0].hp));
  checks.push(
    "Winning Unus strikes Evacuate Survivors (defeated) and the defeated OVERSEER from the campaign log and records the identity's hit points.",
  );

  // Four Horsemen: Evacuate Survivors' reward and the expert healing.
  const reward = page.locator(
    'select[aria-label$=": Evacuate Survivors reward: an upgrade from any aspect"]',
  );
  const upgrades = await reward.evaluate((select) =>
    [...select.options].map((o) => o.value).filter(Boolean),
  );
  assert.ok(upgrades.length > 0);
  await reward.selectOption(upgrades[0]);
  await page
    .getByRole("checkbox", {
      name: /place 3 threat on the mission side scheme to heal to full hit points/,
    })
    .check();
  await widths("aoa-campaign-log");
  await page
    .locator("article.campaign-panel", { hasText: "Age of Apocalypse" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "four_horsemen");
  assert.equal(next.aoaCampaign.setup.seats[0].heal, true);
  assert.ok(next.aoaCampaign.setup.seats[0].cards.includes(upgrades[0]));
  assert.equal(scheme(next).counters, 8);
  assert.ok(next.player.hp > log.players[0].hp);
  assert.ok(
    [...next.player.deck, ...next.player.hand].some(
      (p) => p.code === upgrades[0],
    ),
  );
  assert.ok(!next.aoaCampaign.setup.missions.includes("45167a"));
  log = (await library())[0].official.log;
  assert.equal(log.players[0].upgrade, upgrades[0]);
  checks.push(
    "Four Horsemen starts with the chosen Evacuate Survivors upgrade in the deck, 3 threat on the mission for the healed hero and the struck mission out of the draw.",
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
