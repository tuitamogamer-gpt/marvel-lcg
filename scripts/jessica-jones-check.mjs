import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Jessica Jones through the public UI: Gather Evidence after a basic thwart,
// Incognito Mode from her alter-ego, and a board with Alias Investigations'
// evidence counters, her signature cards, the pack's allies, Work-Life
// Balance and the Purple Man's nemesis set, at four widths, with
// accessibility and layout audits and exact reloads. Card rules are covered
// by the engine tests.
const output = process.env.OUTPUT_DIR || "output/jessica-jones/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.JESSICA_JONES_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'jessica_jones',aspect:'justice',villainId:'rhino',difficulty:'standard',seed:61001,pacing:'expert',heroes:[{heroId:'jessica_jones',aspect:'justice'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='incognito'?'alter':'hero';s.player.flipped=false;s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const alias=s.player.inPlay.find(p=>p.code==='61002');",
      " const result={};",
      " if(kind==='evidence'||kind==='incognito'){}",
      " else if(kind==='board'){alias.counters=5;const purple=encounter('61031');purple.engagedWith=s.activePlayerId;s.minions.push(purple);const will=encounter('61032');will.counters=3;s.sideSchemes.push(will);const wlb=encounter('61030');s.player.inPlay.push(wlb);const sugg=encounter('61033a');sugg.counters=3;s.player.inPlay.push(sugg);const stake=take('61014',s.player.inPlay);stake.attachedTo=will.id;for(const code of ['61003','61008','61009','61010','61011','61012','61013'])take(code,s.player.inPlay);const mattie=take('61016',s.player.inPlay);mattie.counters=2;const doreen=take('61017',s.player.inPlay);doreen.counters=3;}",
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
    if (sessionStorage.getItem("jessica-jones-check")) return;
    sessionStorage.setItem("jessica-jones-check", "1");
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
async function playFromHand(name) {
  await page
    .getByRole("button", { name: `Inspect ${name}`, exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Play card", exact: true }).click();
  return until((next) => next.prompt?.kind === "payment", "the payment");
}
async function source(label) {
  await page.getByRole("button", { name: label }).first().click();
}
async function confirm() {
  const s = await saved();
  await page
    .getByRole("button", { name: "Confirm payment", exact: true })
    .click();
  return until((next) => JSON.stringify(next) !== JSON.stringify(s), "payment");
}

try {
  for (const width of widths) {
    // Gather Evidence: a basic thwart places an evidence counter on Alias
    // Investigations.
    let data = fixture("evidence");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /^Thwart/ })
      .first()
      .click();
    let s = await until(
      (next) => next.player.exhausted || !!next.prompt,
      "the basic thwart",
    );
    if (s.prompt?.options?.some((o) => o.id === "main"))
      s = await choice("main");
    s = await settle();
    assert.equal(
      s.player.inPlay.find((p) => p.code === "61002").counters,
      1,
      "Gather Evidence places an evidence counter",
    );
    assert.ok(
      (await page.getByText("1 evidence counter").count()) > 0,
      "Alias Investigations shows its evidence counter",
    );
    await audit("evidence", width);
    await resumeExact();
    checks.push(`${width}: Gather Evidence after a basic thwart`);

    // Incognito Mode: the alter-ego Action changes Jessica to hero form.
    data = fixture("incognito");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Incognito Mode/ })
      .first()
      .click();
    s = await until((next) => next.player.form === "hero", "hero form");
    s = await settle();
    await audit("incognito", width);
    await resumeExact();
    checks.push(`${width}: Incognito Mode changes to hero form`);

    // The board: evidence counters, the signature cards, the pack's allies,
    // Work-Life Balance and the Purple Man's nemesis set.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Alias Investigations",
      "Purple Man",
      "Indomitable Will",
      "Work-Life Balance",
      "Luke Cage",
      "Calling in Favors",
      "4K Digital Camcorder",
      "Circumstantial Evidence",
      "Leather Jacket",
      "Reluctant Flier",
      "Stakeout",
      "Spider-Woman",
      "Squirrel Girl",
    ])
      await onBoard(name);
    for (const caption of [
      "5 evidence counters",
      "3 pheromone counters",
      "2 limb counters",
      "3 squirrel counters",
    ])
      assert.ok(
        (await page.getByText(caption).count()) > 0,
        `${caption} is shown`,
      );
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Jessica Jones board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Jessica Jones browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
