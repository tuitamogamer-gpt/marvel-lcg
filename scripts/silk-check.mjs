import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Silk through the public UI: Cindy Moon discarding a tucked card to draw,
// Swinging Silk Kick spending a tucked card from Rhino's set, Organic
// Webbing readying Silk, and a board with her tucked cards, Silk Sense
// Overload, Morlun's nemesis set, Get the Scoop and the pack's upgrades,
// supports and allies, and the Growing Strong modular set's Atlas with his
// growth counters and Grow Invulnerable, at four widths, with accessibility
// and layout audits and exact reloads. Card rules are covered by the engine
// tests.
const output = process.env.OUTPUT_DIR || "output/silk/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.SILK_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'silk',aspect:'protection',villainId:'rhino',difficulty:'standard',seed:52001,pacing:'expert',heroes:[{heroId:'silk',aspect:'protection'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='cindy'?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const tuck=(...codes)=>{const pieces=codes.map(encounter);(s.player.encounterTucked||=[]).push(...pieces);return pieces;};",
      " const result={};",
      " if(kind==='cindy'){result.tucked=tuck('01104','01107').map(p=>p.id);result.hand=s.player.hand.length;}",
      " else if(kind==='kick'){result.tucked=tuck('01104').map(p=>p.id);result.kick=take('52003',s.player.hand).id;take('01090',s.player.hand);take('01088',s.player.hand);}",
      " else if(kind==='webbing'){take('52009',s.player.inPlay);result.tucked=tuck('01107').map(p=>p.id);s.player.exhausted=true;}",
      " else if(kind==='board'){tuck('01104','01107','52031','01109');const morlun=encounter('52029');morlun.engagedWith=s.activePlayerId;s.minions.push(morlun);const hunt=encounter('52030');hunt.counters=6;s.sideSchemes.push(hunt);const scoop=take('52005',[]);scoop.counters=4;scoop.playerSideSchemeController=s.activePlayerId;s.sideSchemes.push(scoop);const overload=encounter('52028');overload.silkTucked=[encounter('01112')];s.player.inPlay.push(overload);for(const code of ['52006','52007','52008','52009','52010','52011','52012','52020','52013','52021','52032'])take(code,s.player.inPlay);const shield=take('52018',s.player.inPlay);shield.attachedTo='hero:'+s.activePlayerId;result.morlun=morlun.id;}",
      " else if(kind==='growing'){const atlas=encounter('52035');atlas.counters=3;atlas.engagedWith=s.activePlayerId;s.minions.push(atlas);const grow=encounter('52036');grow.counters=8;s.sideSchemes.push(grow);result.atlas=atlas.id;}",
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
    if (sessionStorage.getItem("silk-check")) return;
    sessionStorage.setItem("silk-check", "1");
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
    // Cindy Moon: discard a tucked card to draw 2 cards, once per round.
    let data = fixture("cindy");
    await open(width, data.state);
    await onBoard("TUCKED UNDER CINDY MOON");
    await page
      .getByRole("button", { name: /Cindy Moon · discard a tucked card/ })
      .first()
      .click();
    let s = await until(
      (next) => next.prompt?.title === "Cindy Moon",
      "the tucked card choice",
    );
    await audit("cindy", width);
    s = await choice(/Breakin/);
    s = await settle();
    assert.equal(s.player.hand.length, data.hand + 2, "2 cards are drawn");
    assert.deepEqual(
      s.player.encounterTucked.map((p) => p.id),
      [data.tucked[0]],
      "1 tucked card is left",
    );
    assert.ok(
      s.encounter.discard.some((p) => p.id === data.tucked[1]),
      "The tucked card goes to the encounter discard pile",
    );
    await resumeExact();
    checks.push(`${width}: Cindy Moon discards a tucked card to draw 2`);

    // Swinging Silk Kick: a tucked card from Rhino's set adds 2 damage.
    data = fixture("kick");
    await open(width, data.state);
    await page
      .getByRole("button", { name: "Inspect Swinging Silk Kick", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: "Play card", exact: true }).click();
    s = await pay();
    s = await until(
      (next) => next.prompt?.title === "Swinging Silk Kick",
      "the tucked card offer",
    );
    await audit("kick", width);
    s = await choice(/deal 9 damage/);
    s = await settle();
    assert.equal(s.villain.hp, 20 - 9, "9 damage with the tucked card");
    assert.deepEqual(s.player.encounterTucked, [], "The tucked card is spent");
    await resumeExact();
    checks.push(`${width}: Swinging Silk Kick spends a tucked card`);

    // Organic Webbing: discard a tucked card to ready Silk, who flies.
    data = fixture("webbing");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Organic Webbing · discard a tucked card/ })
      .first()
      .click();
    s = await settle();
    assert.equal(s.player.exhausted, false, "Silk is readied");
    assert.deepEqual(s.player.encounterTucked, [], "The tucked card is spent");
    await audit("webbing", width);
    await resumeExact();
    checks.push(`${width}: Organic Webbing readies Silk`);

    // The board: her tucked cards, Silk Sense Overload with its card,
    // Morlun, The Great Hunt, Get the Scoop and the pack's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "TUCKED UNDER SILK",
      "TUCKED UNDER SILK SENSE OVERLOAD",
      "Hunting the Spider-Bride",
      "Morlun",
      "The Great Hunt",
      "Get the Scoop",
      "Albert Moon",
      "J. Jonah Jameson",
      "Eidetic Memory",
      "Organic Webbing",
      "Outwit",
      "Spider Claws",
      "Spider Reflexes",
      "Energy Shield",
      "Stun Gun",
      "Scarlet Spider",
      "Madame Web",
      "Spider-Man 2099",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Silk board passes its audits`);

    // Growing Strong: Atlas with 3 growth counters and Grow Invulnerable.
    data = fixture("growing");
    await open(width, data.state);
    for (const name of [
      "Atlas",
      "Grow Invulnerable",
      "Growth counters on Atlas: 3",
    ])
      await onBoard(name);
    await page.getByText(/\+6 hit points · the players lose at 10/).waitFor();
    await audit("growing", width);
    await resumeExact();
    checks.push(`${width}: Atlas shows his growth counters`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Silk browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
