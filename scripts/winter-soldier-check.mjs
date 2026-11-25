import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Winter Soldier through the public UI: Bucky Barnes's Cybernetically
// Enhanced putting Cybernetic Arm into play, Winter Rifle boosting his basic
// attack, Safe House #30 bringing a minion out of the encounter deck, High-Tech
// Armament discarded by its Hero Action, the Whiteout set's Encased in Ice
// broken by his basic attack, and a board with Crossbones' nemesis set,
// Slippery Conditions, Bambino and S.H.I.E.L.D. Sidearm with their ammo
// counters and the pack's upgrades, supports and allies, at four widths, with
// accessibility and layout audits and exact reloads. Card rules are covered
// by the engine tests.
const output = process.env.OUTPUT_DIR || "output/winter-soldier/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.WINTER_SOLDIER_VIEWPORTS || "1280,768,390,320")
  .split(",")
  .map(Number);
assert.ok(
  widths.length && widths.every((w) => Number.isInteger(w) && w >= 320),
);
await mkdir(output, { recursive: true });
for (const file of ["report.json", "failure.txt", "failure.png"])
  await rm(resolve(output, file), { force: true });
const fixturePath = resolve(output, "native-fixtures.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: [
      "import {newGame,dispatch,makePiece} from './src/game/engine.ts';",
      "import {syncSeat} from './src/game/team.ts';",
      "export function fixture(kind){",
      " const config={heroId:'winter_soldier',aspect:'aggression',villainId:'rhino',difficulty:'standard',seed:54001,pacing:'expert',heroes:[{heroId:'winter_soldier',aspect:'aggression'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=['arm','safehouse'].includes(kind)?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const result={};",
      " if(kind==='arm'){const arm=take('54002',s.player.discard);const energy=take('01088',s.player.hand);result.arm=arm.id;result.energy=energy.id;}",
      " else if(kind==='rifle'){result.rifle=take('54011',s.player.inPlay).id;}",
      " else if(kind==='safehouse'){result.house=take('54007',s.player.inPlay).id;const merc=encounter('01101');s.encounter.deck.splice(5,0,merc);result.merc=merc.id;}",
      " else if(kind==='armament'){const cb=encounter('54028');cb.engagedWith=s.activePlayerId;s.minions.push(cb);const a=encounter('54030');a.attachedTo=cb.id;s.attachments.push(a);result.crossbones=cb.id;result.armament=a.id;}",
      " else if(kind==='ice'){const blizzard=encounter('54034');blizzard.engagedWith=s.activePlayerId;s.minions.push(blizzard);const ice=encounter('54035');ice.attachedTo='hero:'+s.activePlayerId;ice.damage=1;s.attachments.push(ice);result.blizzard=blizzard.id;result.ice=ice.id;}",
      " else if(kind==='board'){const cb=encounter('54028');cb.engagedWith=s.activePlayerId;s.minions.push(cb);const slippery=encounter('54036');slippery.counters=3;s.sideSchemes.push(slippery);const merc=encounter('54031');merc.engagedWith=s.activePlayerId;s.minions.push(merc);const squad=encounter('54029');squad.counters=3;s.sideSchemes.push(squad);const bambino=take('54018',s.player.inPlay);bambino.attachedTo='hero:'+s.activePlayerId;bambino.counters=2;const deathlok=take('54013',s.player.inPlay);const sidearm=take('54020',s.player.inPlay);sidearm.attachedTo=deathlok.id;sidearm.counters=3;const captain=take('54012',s.player.inPlay);const deputy=take('54033',s.player.inPlay);deputy.attachedTo=captain.id;for(const code of ['54002','54007','54008','54009','54010','54011','54017','54019','54032'])take(code,s.player.inPlay);result.crossbones=cb.id;}",
      " else throw Error('Unknown fixture '+kind);",
      " syncSeat(s);return{state:s,...result};",
      "}",
    ].join("\n"),
  },
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: fixturePath,
  logLevel: "silent",
});
const { fixture } = await import(pathToFileURL(fixturePath).href);
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const browser = await chromium.launch({ headless: true });
const errors = [],
  checks = [],
  audits = [],
  layouts = [];
let context, page;
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("champions.save.v1")));
async function open(width, state) {
  if (context) await context.close();
  context = await browser.newContext({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((state) => {
    if (sessionStorage.getItem("winter-soldier-check")) return;
    sessionStorage.setItem("winter-soldier-check", "1");
    localStorage.setItem("champions.sound", "off");
    localStorage.setItem("champions.pacing", "expert");
    localStorage.setItem("champions.save.v1", JSON.stringify(state));
  }, state);
  await page.goto(url);
  await page.getByRole("button", { name: /Resume mission/ }).click();
}
async function until(test, what) {
  for (let n = 0; n < 100; n++) {
    const s = await saved();
    if (test(s)) return s;
    await page.waitForTimeout(50);
  }
  throw Error("Timed out waiting for " + what);
}
async function choice(match) {
  const s = await saved();
  assert.equal(s.prompt?.kind, "choice", JSON.stringify(s.prompt));
  const index = s.prompt.options.findIndex((o) =>
    typeof match === "string" ? o.id === match : match.test(o.label),
  );
  assert.ok(index >= 0, `${s.prompt.title}: missing ${match}`);
  await page.locator(".decision-option").nth(index).click();
  return until((next) => JSON.stringify(next) !== JSON.stringify(s), match);
}
async function pay() {
  const s = await saved();
  assert.equal(s.prompt?.kind, "payment", JSON.stringify(s.prompt));
  await page
    .getByRole("button", { name: "Suggest resources", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm payment", exact: true })
    .click();
  return until((next) => next.prompt?.kind !== "payment", "payment");
}
async function settle() {
  for (let n = 0; n < 40; n++) {
    const s = await saved();
    if (!s.prompt) return s;
    if (s.prompt.kind === "payment") {
      await pay();
      continue;
    }
    assert.equal(s.prompt.kind, "choice", JSON.stringify(s.prompt));
    const index = Math.max(
      0,
      s.prompt.options.findIndex((o) =>
        /^(pass|skip|continue|none|take|no|done)$/.test(o.id),
      ),
    );
    await page.locator(".decision-option").nth(index).click();
    await until(
      (next) => JSON.stringify(next) !== JSON.stringify(s),
      s.prompt.title,
    );
  }
  throw Error("Prompts did not finish");
}
async function resumeExact() {
  const before = await saved();
  await page.reload();
  await page.getByRole("button", { name: /Resume mission/ }).click();
  assert.deepEqual(await saved(), before, "The mission survives reload");
}
async function audit(name, width) {
  await page.mouse.move(0, 0);
  await page.locator(".card-hover-preview").waitFor({ state: "hidden" });
  await page.evaluate(axe);
  const violations = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      })
    ).violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        message: n.failureSummary,
      })),
    })),
  );
  audits.push({ name, width, violations });
  assert.deepEqual(violations, [], name);
  const layout = await page.evaluate(() => ({
    width: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  layouts.push({ name, ...layout });
  assert.ok(layout.content <= layout.width + 1, name + ": horizontal overflow");
  await page.screenshot({
    path: resolve(output, name + "-" + width + ".png"),
    fullPage: true,
  });
}
async function onBoard(name) {
  assert.ok(
    (await page
      .locator(`[aria-label*="${name}"], [alt*="${name}"], [title*="${name}"]`)
      .count()) +
      (await page.getByText(name).count()) >
      0,
    `${name} is shown on the board`,
  );
}

try {
  for (const width of widths) {
    // Bucky Barnes's Cybernetically Enhanced: spend 1 resource to put
    // Cybernetic Arm into play.
    let data = fixture("arm");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Bucky Barnes · spend 1 resource/ })
      .first()
      .click();
    let s = await until(
      (next) => next.prompt?.kind === "payment",
      "the payment",
    );
    await audit("arm", width);
    s = await settle();
    assert.ok(
      s.player.inPlay.some((p) => p.id === data.arm),
      "Cybernetic Arm is put into play",
    );
    assert.ok(
      s.player.discard.some((p) => p.id === data.energy),
      "The resource is spent",
    );
    await resumeExact();
    checks.push(`${width}: Bucky Barnes puts Cybernetic Arm into play`);

    // Winter Rifle: +2 ATK, piercing and ranged for Winter Soldier's basic
    // attack.
    data = fixture("rifle");
    await open(width, data.state);
    await page.getByRole("button", { name: /Attack\s*Deal damage/ }).click();
    s = await until(
      (next) =>
        next.prompt?.options?.some(
          (o) => o.id === `winter-rifle:${data.rifle}`,
        ),
      "Winter Rifle",
    );
    await audit("rifle", width);
    s = await choice(`winter-rifle:${data.rifle}`);
    s = await settle();
    assert.equal(s.villain.hp, 20 - 2 - 2, "2 ATK and Winter Rifle's 2");
    await resumeExact();
    checks.push(`${width}: Winter Rifle boosts the basic attack`);

    // Safe House #30: a minion from the encounter deck engages you, then you
    // draw 1 card.
    data = fixture("safehouse");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Safe House #30 · exhaust/ })
      .first()
      .click();
    s = await until(
      (next) => next.prompt?.title === "Safe House #30",
      "Safe House #30's choice",
    );
    await audit("safehouse", width);
    s = await choice(data.merc);
    s = await settle();
    assert.ok(
      s.minions.some((p) => p.id === data.merc),
      "The minion engages Bucky Barnes",
    );
    await resumeExact();
    checks.push(`${width}: Safe House #30 brings a minion out`);

    // High-Tech Armament: exhaust a character you control to discard it.
    data = fixture("armament");
    await open(width, data.state);
    for (const name of ["Crossbones", "High-Tech Armament"])
      await onBoard(name);
    await page
      .getByRole("button", { name: /High-Tech Armament · exhaust a character/ })
      .first()
      .click();
    s = await until(
      (next) => next.prompt?.title === "High-Tech Armament",
      "High-Tech Armament's choice",
    );
    await audit("armament", width);
    s = await choice(`hero:${s.activePlayerId}`);
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.armament),
      "High-Tech Armament is discarded",
    );
    assert.equal(s.player.exhausted, true, "Winter Soldier is exhausted");
    await resumeExact();
    checks.push(`${width}: High-Tech Armament's Hero Action discards it`);

    // Encased in Ice: Winter Soldier can attack only it; with 3 damage it
    // breaks.
    data = fixture("ice");
    await open(width, data.state);
    for (const name of ["Blizzard", "Encased in Ice"]) await onBoard(name);
    await onBoard("Encased in Ice damage: 1 of 3");
    await audit("ice", width);
    await page.getByRole("button", { name: /Attack\s*Deal damage/ }).click();
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.ice),
      "Encased in Ice breaks",
    );
    assert.equal(
      s.minions.find((p) => p.id === data.blizzard)?.damage,
      0,
      "Blizzard is not attacked",
    );
    await resumeExact();
    checks.push(`${width}: Winter Soldier breaks out of Encased in Ice`);

    // The board: Crossbones' nemesis set, the ammo upgrades and the pack's
    // cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Crossbones",
      "Hydra Mercenary",
      "Hydra Hit Squad",
      "Slippery Conditions",
      "Bambino",
      "S.H.I.E.L.D. Sidearm",
      "Deathlok",
      "Captain America",
      "S.H.I.E.L.D. Deputy",
      "Cybernetic Arm",
      "Safe House #30",
      "Silent Infiltration",
      "Winter Armor",
      "Winter Mask",
      "Winter Rifle",
      "Aggressive Stance",
      "Man on the Wall",
      "White Widow",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Winter Soldier board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Winter Soldier browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
  );
} catch (error) {
  await writeFile(
    resolve(output, "failure.txt"),
    String(error?.stack || error),
  );
  if (page)
    await page.screenshot({
      path: resolve(output, "failure.png"),
      fullPage: true,
    });
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
}
