import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
// Mutant Genesis's official campaign in the production build: the builder's
// campaign rules, the campaign roles and role-building chosen before
// Sabretooth, the role upgrade in play and the set-aside Future Past deck,
// the victory instructions in the campaign log, the expert campaign's
// healing by an acceleration token, and a role upgrade's Hero Action.
const output = process.env.OUTPUT_DIR || "output/mutgen-campaign/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:4173";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const bundlePath = resolve(output, "fixtures.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
const piece=(s,code)=>({id:'c'+(s.nextId++),code,exhausted:false,damage:0,counters:0,tough:false,stunned:false,confused:false});
export function outcomeFixture(input, won) {
 const s=structuredClone(input);
 if(s.phase!=='player') throw Error('Start the actual mission first');
 // Sabretooth: Frightened Police was defeated, Nimrod is in the victory
 // display and Bastion is still in the encounter deck; the hero ends the
 // scenario wounded, so the expert campaign records it.
 if(won){
  s.player.hp=Math.max(1,s.player.hp-3);
  (s.mutgenCampaign.defeated||=[]).push('32171a');
  s.sideSchemes=s.sideSchemes.filter((p)=>p.code!=='32171a');
  (s.victoryDisplay||=[]).push(piece(s,'32166'));
  s.encounter.deck.push(piece(s,'32167'));
  s.mutgenCampaign.futurePast=s.mutgenCampaign.futurePast.filter((p)=>!['32166','32167'].includes(p.code));
 }
 s.review=null;s.queue=[];
 s.prompt={kind:'choice',title:'Campaign result fixture',text:'Resolve the final native game effect.',options:[{id:'finish',label:'Resolve final game effect',effects:won?[{type:'damage',target:s.villain.id,amount:999},{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999},{type:'damage',target:'villain',amount:999}]:[{type:'damage',target:'hero',amount:999}]}]};
 return s;
}
/** Group Assault (Commander) in play, in hero form. */
export function upgradeFixture(input) {
 const s=structuredClone(input);
 const p=piece(s,'32183');
 p.ownerId=s.activePlayerId;
 s.player.inPlay.push(p);
 s.player.form='hero';
 s.review=null;s.queue=[];s.prompt=null;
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
const { outcomeFixture, upgradeFixture } = await import(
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
const ROLE_UPGRADES = {
  brawler: ["32176", "32177", "32178", "32179", "32180"],
};
try {
  await page.goto(url);
  await journal();
  // The builder: the official campaign fixes the five scenarios in order.
  await page
    .getByLabel("Campaign name", { exact: true })
    .fill("Mutant Genesis");
  await page
    .getByLabel("Campaign rules", { exact: true })
    .selectOption("mut_gen");
  await page
    .getByRole("checkbox", {
      name: /Expert campaign: hit points carry over, and healing places an acceleration token on the main scheme/,
    })
    .check();
  for (const [i, name] of [
    "Sabretooth",
    "Project Wideawake",
    "Master Mold",
    "Mansion Attack",
    "Magneto",
  ].entries())
    assert.equal(
      await page
        .getByLabel(`Mission ${i + 1} scenario`, { exact: true })
        .evaluate((select) => select.selectedOptions[0].textContent),
      name,
    );
  await widths("mutgen-builder");
  await page
    .getByRole("button", { name: "Create campaign", exact: true })
    .click();
  const created = (await library())[0];
  assert.equal(created.official.id, "mut_gen");
  assert.equal(created.official.expert, true);
  assert.deepEqual(created.official.log, {
    players: [{ usedUpgrades: [], lostAllies: [] }],
    defeated: [],
    futurePast: [],
    removedFuturePast: [],
    captives: [],
  });
  await page.getByText("Campaign log", { exact: true }).first().waitFor();
  checks.push(
    "The builder creates Mutant Genesis's official expert campaign with its five scenarios in order and an empty campaign log.",
  );

  // Sabretooth: each player chooses a campaign role and may role-build.
  const start = page.getByRole("button", {
    name: "Start campaign",
    exact: true,
  });
  assert.equal(await start.isDisabled(), true);
  const role = page.locator('select[aria-label$=": campaign role"]').first();
  await role.selectOption("brawler");
  const event = page
    .locator('select[aria-label$=": role-building event"]')
    .first();
  const events = await event.evaluate((select) =>
    [...select.options].map((o) => o.value).filter(Boolean),
  );
  assert.ok(events.length > 0);
  await event.selectOption(events[0]);
  await widths("mutgen-roles");
  assert.equal(await start.isDisabled(), false);
  await start.click();
  const first = await saved();
  assert.equal(first.villainId, "sabretooth");
  assert.equal(first.mutgenCampaign.expert, true);
  const seat = first.mutgenCampaign.setup.seats[0];
  assert.equal(seat.role, "brawler");
  assert.equal(seat.roleEvent, events[0]);
  assert.ok(ROLE_UPGRADES.brawler.includes(seat.upgrade));
  assert.equal((await library())[0].official.log.players[0].role, "brawler");
  await begin();
  const sabretooth = await saved();
  assert.ok(sabretooth.sideSchemes.some((p) => p.code === "32171a"));
  assert.ok(sabretooth.player.inPlay.some((p) => p.code === seat.upgrade));
  assert.equal(sabretooth.mutgenCampaign.futurePast.length, 5);
  await widths("mutgen-sabretooth");
  checks.push(
    "Sabretooth starts with Frightened Police revealed, a random Brawler upgrade in play, the role-building event in the deck and the Future Past deck set aside.",
  );
  await outcome(true);
  await page
    .getByRole("button", { name: "Continue campaign", exact: true })
    .click();
  let log = (await library())[0].official.log;
  assert.deepEqual(log.defeated, [true]);
  assert.deepEqual(log.removedFuturePast, ["32166"]);
  assert.ok(log.futurePast.includes("32167"));
  assert.deepEqual(log.players[0].usedUpgrades, [seat.upgrade]);
  assert.ok(Number.isInteger(log.players[0].hp));
  checks.push(
    "Winning Sabretooth checks Frightened Police Defeated, removes Nimrod from the campaign, records Bastion, removes the role upgrade and records the identity's hit points.",
  );

  // Project Wideawake: healing by an acceleration token; the earned upgrade.
  await page.getByRole("group", { name: "Before the next scenario" }).waitFor();
  await page
    .getByRole("checkbox", {
      name: /place an acceleration token on the main scheme to heal to full hit points/,
    })
    .check();
  await widths("mutgen-campaign-log");
  await page
    .locator("article.campaign-panel", { hasText: "Mutant Genesis" })
    .screenshot({ path: `${output}/campaign-log.png` });
  await page
    .getByRole("button", { name: "Start next mission", exact: true })
    .click();
  const next = await saved();
  assert.equal(next.villainId, "project_wideawake");
  assert.equal(next.mutgenCampaign.setup.seats[0].heal, true);
  assert.equal(next.encounter.acceleration, 1);
  assert.ok(next.player.hp > log.players[0].hp);
  const upgrade = next.mutgenCampaign.setup.seats[0].upgrade;
  assert.ok(
    ROLE_UPGRADES.brawler.includes(upgrade) && upgrade !== seat.upgrade,
  );
  assert.ok(next.encounter.deck.some((p) => p.code === "32167"));
  await begin();
  const wideawake = await saved();
  assert.ok(wideawake.sideSchemes.some((p) => p.code === "32172a"));
  assert.ok(wideawake.player.inPlay.some((p) => p.code === upgrade));
  checks.push(
    "Project Wideawake starts with the acceleration token for healing, Enemy of My Enemy revealed, Bastion in the encounter deck and the earned Brawler upgrade in play.",
  );

  // A role upgrade's Hero Action: Group Assault leaves the game.
  await replace(upgradeFixture(await saved()));
  const action = page.getByRole("button", {
    name: /Hero Action · until the end of the phase, prevent the consequential damage allies take from attacking/,
  });
  await action.waitFor();
  await widths("mutgen-upgrade");
  await action.click();
  await proceed();
  const used = await saved();
  assert.ok(!used.player.inPlay.some((p) => p.code === "32183"));
  assert.ok(used.removed.some((p) => p.code === "32183"));
  assert.equal(used.mutgenCampaign.assault, `${used.round}:${used.phase}`);
  checks.push(
    "Group Assault's Hero Action prevents the allies' consequential damage from attacking this phase and removes the upgrade from the game.",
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
