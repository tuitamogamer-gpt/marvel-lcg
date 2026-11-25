import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Black Panther (Shuri) through the public UI: Shuri's Inventor playing a
// Black Panther upgrade from her deck for 2 less, Black Panther resolving
// Panther Claws' Special after his basic attack, Show of Empathy giving a
// minion to Redemption, the Extreme Risk modular set's Energy Truncheon
// having Joystick attack, and a board with The Raft's tucked minions,
// T'Challa's Shadow, Klaw's nemesis set, a minion Target Spotter marked and
// the pack's upgrades, supports and allies, at four widths, with
// accessibility and layout audits and exact reloads. Card rules are covered
// by the engine tests.
const output = process.env.OUTPUT_DIR || "output/black-panther-shuri/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.BPS_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'black_panther_shuri',aspect:'justice',villainId:'rhino',difficulty:'standard',seed:51001,pacing:'expert',heroes:[{heroId:'black_panther_shuri',aspect:'justice'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='inventor'?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const result={};",
      " if(kind==='inventor'){result.beads=s.player.deck.find(p=>p.code==='51010').id;}",
      " else if(kind==='special'){result.claws=take('51011',s.player.inPlay).id;}",
      " else if(kind==='redemption'){const empathy=take('51017',[]);empathy.counters=6;empathy.playerSideSchemeController=s.activePlayerId;s.sideSchemes.push(empathy);const shocker=encounter('01103');shocker.damage=1;shocker.engagedWith=s.activePlayerId;s.minions.push(shocker);result.empathy=empathy.id;result.shocker=shocker.id;}",
      " else if(kind==='extreme'){const joystick=encounter('51039');joystick.engagedWith=s.activePlayerId;s.minions.push(joystick);const truncheon=encounter('51040');truncheon.attachedTo=joystick.id;s.attachments.push(truncheon);const keeps=encounter('51041');keeps.counters=3;s.sideSchemes.push(keeps);result.joystick=joystick.id;result.truncheon=truncheon.id;result.hp=s.player.hp;}",
      " else if(kind==='board'){const raft=take('51018',s.player.inPlay);raft.silkTucked=[encounter('01103'),encounter('01101')];const shadow=encounter('51031');shadow.counters=3;s.player.inPlay.push(shadow);const klaw=encounter('51032');klaw.engagedWith=s.activePlayerId;s.minions.push(klaw);const music=encounter('51034');music.engagedWith=s.activePlayerId;music.bpsThreat=1;s.minions.push(music);const scheme=encounter('51033');scheme.counters=5;s.sideSchemes.push(scheme);const spotted=encounter('01101');spotted.engagedWith=s.activePlayerId;spotted.bpsSpotted=s.round+':'+s.phase;s.minions.push(spotted);for(const code of ['51010','51011','51012','51013','51007','51008','51030','51038','51002','51024','51019','51021','51009'])take(code,s.player.inPlay);result.klaw=klaw.id;}",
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
    if (sessionStorage.getItem("bps-check")) return;
    sessionStorage.setItem("bps-check", "1");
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
    // Shuri's Inventor: a Black Panther or Tech upgrade from her deck for 2
    // less, once per round.
    let data = fixture("inventor");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Shuri · exhaust: play a Black Panther/ })
      .first()
      .click();
    let s = await until(
      (next) => next.prompt?.title === "Inventor",
      "the Inventor choice",
    );
    await audit("inventor", width);
    s = await choice(/Kimoyo Beads/);
    s = await settle();
    assert.ok(
      s.player.inPlay.some((p) => p.id === data.beads),
      "Kimoyo Beads enters play",
    );
    assert.equal(s.player.exhausted, true, "Shuri is exhausted");
    await resumeExact();
    checks.push(`${width}: Shuri's Inventor plays an upgrade for 2 less`);

    // Black Panther: Panther Claws' Special after his basic attack.
    data = fixture("special");
    await open(width, data.state);
    await page.getByRole("button", { name: /Attack\s*Deal damage/ }).click();
    s = await until(
      (next) => next.prompt?.title === "Black Panther",
      "Black Panther's response",
    );
    s = await choice("yes");
    s = await until(
      (next) => next.prompt?.options?.some((o) => o.id === "bps-claws-2"),
      "Panther Claws' choice",
    );
    await audit("special", width);
    s = await choice("bps-claws-2");
    s = await settle();
    assert.equal(s.villain.hp, 20 - 1 - 2, "1 ATK and Panther Claws' 2");
    await resumeExact();
    checks.push(`${width}: Black Panther resolves Panther Claws' Special`);

    // Show of Empathy: the thwarted threat gives a minion to Redemption.
    data = fixture("redemption");
    await open(width, data.state);
    await page.getByRole("button", { name: /Thwart\s*Remove threat/ }).click();
    s = await until(
      (next) => next.prompt?.options?.some((o) => o.id === data.empathy),
      "the scheme choice",
    );
    s = await choice(data.empathy);
    s = await settle();
    assert.ok(
      s.player.inPlay.some((p) => p.id === data.shocker),
      "Shocker is a Redeemed ally",
    );
    assert.ok(
      s.victoryDisplay.some((p) => p.id === data.empathy),
      "Show of Empathy goes to the victory display",
    );
    await onBoard("Redemption");
    await audit("redemption", width);
    await resumeExact();
    checks.push(`${width}: Show of Empathy gives a minion to Redemption`);

    // Extreme Risk: Energy Truncheon's Hero Action has Joystick attack you;
    // her Forced Interrupt gives her a tough status card, and after the
    // attack the Truncheon is discarded and you draw 1 card.
    data = fixture("extreme");
    await open(width, data.state);
    for (const name of ["Joystick", "Energy Truncheon", "Playing for Keeps"])
      await onBoard(name);
    await page
      .getByRole("button", {
        name: "Energy Truncheon · the attached enemy attacks you: discard it and draw 1 card",
        exact: true,
      })
      .first()
      .click();
    s = await until(
      (next) => next.prompt?.options?.some((o) => o.id === "er-joystick-tough"),
      "Joystick's choice",
    );
    await audit("extreme", width);
    s = await choice("er-joystick-tough");
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.truncheon),
      "Energy Truncheon is discarded",
    );
    assert.equal(s.player.hand.length, 1, "Energy Truncheon draws 1 card");
    assert.equal(
      s.minions.find((p) => p.id === data.joystick)?.tough,
      true,
      "Joystick has a tough status card",
    );
    assert.ok(s.player.hp < data.hp, "Joystick's attack damages the hero");
    await resumeExact();
    checks.push(`${width}: Energy Truncheon has Joystick attack`);

    // The board: The Raft's minions, T'Challa's Shadow, Klaw's nemesis set,
    // a spotted minion and the pack's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "TUCKED UNDER THE RAFT",
      "OF 4 MINIONS",
      "T'Challa's Shadow",
      "Klaw",
      "Manipulated M.U.S.I.C.",
      "Show of Empathy threat on M.U.S.I.C.: 1",
      "cannot activate this phase",
      "Kimoyo Beads",
      "Panther Claws",
      "Spider Bites",
      "Vibranium Suit",
      "The Elephant's Trunk",
      "Queen Ramonda",
      "Dora Milaje",
      "Target Spotter",
      "T'Challa",
      "Okoye",
      "Invisibility Gear",
      "Sting Operation",
      "Aja-Adanna",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Black Panther (Shuri) board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Black Panther (Shuri) browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
