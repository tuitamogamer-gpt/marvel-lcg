import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Tigra (Civil War) through the public UI: Greer Nelson's Undercover Work,
// Hunted's additional cost that puts a found minion into play, Sharp Claws'
// basic attack interrupt, and a board with Hunted on a guard minion, The
// Hood's nemesis set and Tigra's upgrades and supports, at four widths, with
// accessibility and layout audits and exact reloads. Card rules are covered
// by the engine tests.
const output = process.env.OUTPUT_DIR || "output/tigra/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.TIGRA_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'tigra',aspect:'aggression',villainId:'rhino',difficulty:'standard',seed:56001,pacing:'expert',heroes:[{heroId:'tigra',aspect:'aggression'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='undercover'?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const enemy=(code)=>{const p=makePiece(s,code);delete p.ownerId;p.tough=false;p.engagedWith=s.activePlayerId;s.minions.push(p);return p;};",
      " const result={};",
      " if(kind==='undercover'){result.hunted=s.player.deck.filter(p=>p.code==='56007').map(p=>p.id);}",
      " else if(kind==='hunted'){result.hunted=take('56007',s.player.hand).id;const m=makePiece(s,'01103');delete m.ownerId;s.encounter.discard.push(m);result.minion=m.id;}",
      " else if(kind==='claws'){result.claws=take('56005',s.player.inPlay).id;s.villain.tough=true;s.villain.toughCards=1;}",
      " else if(kind==='board'){const guard=enemy('01101');const hunted=take('56007',s.player.inPlay);hunted.attachedTo=guard.id;guard.stunned=true;const hood=enemy('56024');const mantle=makePiece(s,'56026');delete mantle.ownerId;mantle.attachedTo=hood.id;s.attachments.push(mantle);const cu=makePiece(s,'56025');delete cu.ownerId;cu.counters=4;s.sideSchemes.push(cu);for(const code of ['56002','56003','56004','56005','56013'])take(code,s.player.inPlay);const cover=take('56012',s.player.inPlay);cover.counters=2;take('56008',s.player.hand);take('56017',s.player.hand);result.guard=guard.id;}",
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
    if (sessionStorage.getItem("tigra-check")) return;
    sessionStorage.setItem("tigra-check", "1");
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
async function settle() {
  for (let n = 0; n < 40; n++) {
    const s = await saved();
    if (!s.prompt) return s;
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
    // Undercover Work: Greer Nelson finds Hunted, once per round.
    let data = fixture("undercover");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Undercover Work/ })
      .first()
      .click();
    let s = await settle();
    assert.ok(
      s.player.hand.some((p) => data.hunted.includes(p.id)),
      "Hunted is added to the hand",
    );
    assert.equal(
      await page.getByRole("button", { name: /Undercover Work/ }).count(),
      0,
      "Undercover Work is used for the round",
    );
    await audit("undercover", width);
    await resumeExact();
    checks.push(`${width}: Undercover Work finds Hunted`);

    // Hunted: its additional cost puts a found minion into play engaged
    // with Tigra; Hunted attaches to it and stuns it.
    data = fixture("hunted");
    await open(width, data.state);
    await page
      .getByRole("button", { name: "Inspect Hunted", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: "Play card", exact: true }).click();
    s = await until(
      (next) => next.prompt?.title === "Hunted · additional cost",
      "Hunted's additional cost",
    );
    await audit("hunted-cost", width);
    s = await choice(/Shocker/);
    s = await settle();
    const minion = s.minions.find((m) => m.id === data.minion);
    assert.equal(minion?.engagedWith, s.activePlayerId, "Shocker engages");
    assert.equal(minion?.stunned, true, "Hunted stuns it");
    assert.equal(
      s.player.inPlay.find((p) => p.id === data.hunted)?.attachedTo,
      data.minion,
      "Hunted attaches to Shocker",
    );
    await resumeExact();
    checks.push(`${width}: Hunted puts a found minion into play`);

    // Sharp Claws: +1 ATK and piercing for a basic attack.
    data = fixture("claws");
    await open(width, data.state);
    await page.getByRole("button", { name: /^Attack Deal damage/ }).click();
    s = await until(
      (next) => next.prompt?.title === "Basic attack interrupts",
      "the basic attack interrupt",
    );
    s = await choice(/Sharp Claws/);
    s = await choice("piercing");
    s = await settle();
    assert.equal(s.villain.hp, 20 - 3, "Tigra's 2 ATK and Sharp Claws");
    assert.equal(s.villain.tough, false, "piercing removes tough");
    await audit("claws", width);
    await resumeExact();
    checks.push(`${width}: Sharp Claws adds ATK and piercing`);

    // The board: Hunted takes guard from its minion, The Hood with his
    // Mantle, Criminal Underworld and Tigra's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Hydra Mercenary",
      "Hunted",
      "The Hood",
      "The Hood's Mantle",
      "Criminal Underworld",
      "Moon Knight",
      "Precinct HQ",
      "Cat's Head Amulet",
      "Sharp Claws",
      "Air Cover",
      "Aggressive Conditioning",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Tigra board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Tigra browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
