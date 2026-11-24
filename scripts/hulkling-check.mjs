import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Hulkling (Civil War) through the public UI: Teddy Altman's Shape-Changer,
// Chosen Shape as a paid Shapeshift upgrade replaces another and readies
// Hulkling, Armored Defense in the window as an enemy attacks, and a board
// with Super Skrull's nemesis set and Hulkling's upgrades, supports and
// allies, at four widths, with accessibility and layout audits and exact
// reloads. Card rules are covered by the engine tests.
const output = process.env.OUTPUT_DIR || "output/hulkling/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.HULKLING_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'hulkling',aspect:'protection',villainId:'rhino',difficulty:'standard',seed:56029,pacing:'expert',heroes:[{heroId:'hulkling',aspect:'protection'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='shape-changer'?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const enemy=(code)=>{const p=makePiece(s,code);delete p.ownerId;p.tough=false;p.engagedWith=s.activePlayerId;s.minions.push(p);return p;};",
      " const result={};",
      " if(kind==='shape-changer'){result.shapes=s.player.deck.filter(p=>['56032','56033','56034','56035'].includes(p.code)).map(p=>p.id);}",
      " else if(kind==='chosen'){result.winged=take('56032',s.player.inPlay).id;s.player.exhausted=true;result.hulk=take('56033',s.player.hand).id;take('01090',s.player.hand);take('01090',s.player.hand);}",
      " else if(kind==='defense'){take('56034',s.player.inPlay);result.event=take('56038',s.player.hand).id;take('01090',s.player.hand);",
      "  s.queue=[{type:'enemyAttack',id:s.villain.id,actorId:s.activePlayerId}];s.prompt={kind:'choice',title:'Fixture',text:'',options:[{id:'go',label:'Resolve',effects:[]}]};command({type:'CHOOSE',id:'go'});",
      "  for(let n=0;n<20&&s.prompt?.kind==='choice'&&!s.prompt.options.some(o=>o.id==='cwh-defense:'+result.event);n++){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|done)$/.test(o.id));if(!o)break;command({type:'CHOOSE',id:o.id});}",
      "  if(!s.prompt?.options?.some(o=>o.id==='cwh-defense:'+result.event))throw Error('No defense window');}",
      " else if(kind==='board'){const skrull=enemy('56055');const powers=makePiece(s,'56057');delete powers.ownerId;powers.attachedTo=skrull.id;s.attachments.push(powers);const business=makePiece(s,'56056');delete business.ownerId;business.counters=5;business.storedCards=s.player.deck.splice(0,2);s.sideSchemes.push(business);for(const code of ['56033','56036','56045','56046','56031','56030','56041','56052'])take(code,s.player.inPlay);const base=take('56043',s.player.inPlay);base.counters=3;take('56037',s.player.hand);take('56047',s.player.hand);result.skrull=skrull.id;}",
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
    if (sessionStorage.getItem("hulkling-check")) return;
    sessionStorage.setItem("hulkling-check", "1");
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
    // Shape-Changer: Teddy Altman finds a Shapeshift upgrade, once per round.
    let data = fixture("shape-changer");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Shape-Changer/ })
      .first()
      .click();
    let s = await until(
      (next) => next.prompt?.title === "Shape-Changer",
      "the Shape-Changer search",
    );
    await audit("shape-changer", width);
    s = await choice(/Hulk Shape/);
    s = await settle();
    assert.ok(
      s.player.hand.some((p) => data.shapes.includes(p.id)),
      "A Shapeshift upgrade is added to the hand",
    );
    assert.equal(
      await page.getByRole("button", { name: /Shape-Changer/ }).count(),
      0,
      "Shape-Changer is used for the round",
    );
    await resumeExact();
    checks.push(`${width}: Shape-Changer finds a Shapeshift upgrade`);

    // Chosen Shape: Hulk Shape replaces Winged Shape and readies Hulkling.
    data = fixture("chosen");
    await open(width, data.state);
    await page
      .getByRole("button", { name: "Inspect Hulk Shape", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: "Play card", exact: true }).click();
    s = await pay();
    s = await settle();
    assert.ok(
      s.player.inPlay.some((p) => p.id === data.hulk),
      "Hulk Shape enters play",
    );
    assert.ok(
      s.player.discard.some((p) => p.id === data.winged),
      "Winged Shape is discarded",
    );
    assert.equal(s.player.exhausted, false, "Hulkling is readied");
    await audit("chosen-shape", width);
    await resumeExact();
    checks.push(`${width}: Chosen Shape replaces the Shapeshift upgrade`);

    // Armored Defense as Rhino attacks: his DEF in damage, then tough.
    data = fixture("defense");
    await open(width, data.state);
    await audit("defense-window", width);
    s = await choice(`cwh-defense:${data.event}`);
    if (s.prompt?.kind === "payment") s = await pay();
    s = await settle();
    assert.equal(s.villain.hp, 20 - 3 - 1, "DEF 3, then retaliate 1");
    assert.equal(s.player.tough, true, "Hulkling gains a tough status card");
    await resumeExact();
    checks.push(`${width}: Armored Defense answers an enemy attack`);

    // The board: Super Skrull with Fantastic Powers, Skrull Business with
    // the cards under it, and Hulkling's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Super Skrull",
      "Fantastic Powers",
      "Skrull Business",
      "Hulk Shape",
      "Alien Physiology",
      "Excelsior",
      "Defensive Conditioning",
      "Hidden Base",
      "Altman Residence",
      "Wiccan",
      "Patriot",
      "Iron Lad",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Hulkling board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Hulkling browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
