import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Wonder Man through the public UI: an overpaid Ionic Blast tucked under
// Ionic Physiology, Energy Siphon's damage paying for more energy, Wonder
// Fans tucking an event in alter-ego form, and a board with Grim Reaper's
// nemesis set, Pacifism, the tucked cards and the pack's upgrades, supports
// and allies, at four widths, with accessibility and layout audits and exact
// reloads. Card rules are covered by the engine tests.
const output = process.env.OUTPUT_DIR || "output/wonder-man/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.WONDER_MAN_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'wonder_man',aspect:'justice',villainId:'rhino',difficulty:'standard',seed:58001,pacing:'expert',heroes:[{heroId:'wonder_man',aspect:'justice'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='fans'?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;s.player.hp=10;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const ionic=s.player.inPlay.find(p=>p.code==='58002');",
      " const result={ionic:ionic.id};",
      " if(kind==='blast'){result.blast=take('58004',s.player.hand).id;result.energy=take('58023',s.player.hand).id;}",
      " else if(kind==='siphon'){result.blast=take('58004',s.player.hand).id;result.siphon=take('58006',s.player.hand).id;}",
      " else if(kind==='fans'){result.fans=take('58007',s.player.inPlay).id;result.star=take('58005',s.player.discard).id;}",
      " else if(kind==='board'){const reaper=encounter('58026');reaper.engagedWith=s.activePlayerId;s.minions.push(reaper);const brother=encounter('58027');brother.counters=2;s.sideSchemes.push(brother);const pacifism=encounter('58025');pacifism.ownerId=s.activePlayerId;s.player.inPlay.push(pacifism);ionic.silkTucked=[makePiece(s,'58003'),makePiece(s,'58004')];const crossfire=take('58030',s.player.inPlay);crossfire.attachedTo=reaper.id;const effort=take('58032',s.player.inPlay);effort.attachedTo=brother.id;const firebird=take('58012',s.player.inPlay);firebird.counters=1;const hawkeye=take('58013',s.player.inPlay);hawkeye.counters=4;const compound=take('58034',s.player.inPlay);compound.silkTucked=[makePiece(s,'58015')];for(const code of ['58007','58008','58009','58010','58011','58021','58022','58024'])take(code,s.player.inPlay);result.reaper=reaper.id;}",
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
    if (sessionStorage.getItem("wonder-man-check")) return;
    sessionStorage.setItem("wonder-man-check", "1");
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
const tucked = (s) =>
  (s.player.inPlay.find((p) => p.code === "58002")?.silkTucked || []).map(
    (p) => p.id,
  );

try {
  for (const width of widths) {
    // Ionic Blast overpaid with Energy's second energy resource: 3 + 2
    // damage, then Ionic Physiology tucks it.
    let data = fixture("blast");
    await open(width, data.state);
    let s = await playFromHand("Ionic Blast");
    await source(/^Energy · energy \+ energy/);
    await audit("blast", width);
    s = await confirm();
    s = await until(
      (next) => next.prompt?.title === "Ionic Physiology",
      "Ionic Physiology",
    );
    s = await choice("yes");
    s = await settle();
    assert.equal(
      s.villain.hp,
      20 - 5,
      "3 damage and 2 for the overpaid energy",
    );
    assert.deepEqual(tucked(s), [data.blast], "Ionic Blast is tucked");
    assert.equal(s.player.hp, 11, "Ionic Physiology heals 1");
    await resumeExact();
    checks.push(
      `${width}: an overpaid Ionic Blast is tucked under Ionic Physiology`,
    );

    // Energy Siphon: take 2 damage for 2 additional energy resources.
    data = fixture("siphon");
    await open(width, data.state);
    s = await playFromHand("Ionic Blast");
    await source(/^Energy Siphon · take 2 damage/);
    await audit("siphon", width);
    s = await confirm();
    s = await settle();
    assert.equal(s.villain.hp, 20 - 7, "3 damage and 4 for 2 overpaid energy");
    assert.equal(s.player.hp, 10 - 2, "Energy Siphon takes 2 damage");
    await resumeExact();
    checks.push(`${width}: Energy Siphon pays with Wonder Man's health`);

    // Wonder Fans: tuck an energy event from the discard pile in alter-ego
    // form.
    data = fixture("fans");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Wonder Fans · exhaust: tuck/ })
      .first()
      .click();
    s = await until(
      (next) => next.prompt?.title === "Wonder Fans",
      "Wonder Fans' choice",
    );
    await audit("fans", width);
    s = await choice(data.star);
    s = await settle();
    assert.deepEqual(tucked(s), [data.star], "Starstruck is tucked");
    await resumeExact();
    checks.push(`${width}: Wonder Fans tucks an event`);

    // The board: Grim Reaper's nemesis set, Pacifism, the tucked cards and
    // the pack's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Grim Reaper",
      "Brother vs. Brother",
      "Pacifism",
      "Ionic Physiology",
      "Caught in the Crossfire",
      "Coordinated Effort",
      "Firebird",
      "Hawkeye",
      "Avengers Compound",
      "Wonder Fans",
      "Jet Belt",
      "Mr. Hollywood",
      "Signature Sunglasses",
      "What Are You?",
      "Heroic Conditioning",
      "Swordsman",
      "Jarvis",
      "Cards tucked under Ionic Physiology",
      "Cards tucked under Avengers Compound",
    ])
      await onBoard(name);
    assert.ok(
      await page.getByText("TUCKED UNDER IONIC PHYSIOLOGY · 2/3").count(),
      "Ionic Physiology shows its tucked cards out of 3",
    );
    const attack = page.getByRole("button", { name: /Attack\s*Deal damage/ });
    assert.equal(await attack.isDisabled(), true, "Pacifism stops attacks");
    assert.equal(
      await attack.getAttribute("title"),
      "Pacifism: Wonder Man cannot attack.",
    );
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Wonder Man board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Wonder Man browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
