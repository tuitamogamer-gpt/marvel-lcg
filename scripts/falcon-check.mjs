import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Falcon through the public UI: Sam Wilson's Birds of a Feather finding a
// Bird card, Redwing turning the faceup top encounter card's boost icons
// into damage, Battlefield Awareness boosting his basic attack, the Techno
// modular set's Tech-Pac discarded by its Hero Action, and a board
// with Harlem's Protector, Viper's nemesis set, the cards tucked under
// Resource Reserve and Spectrum and the pack's upgrades, supports and allies,
// at four widths, with accessibility and layout audits and exact reloads.
// Card rules are covered by the engine tests.
const output = process.env.OUTPUT_DIR || "output/falcon/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.FALCON_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'falcon',aspect:'leadership',villainId:'rhino',difficulty:'standard',seed:53001,pacing:'expert',heroes:[{heroId:'falcon',aspect:'leadership'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='birds'?'alter':'hero';s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const result={};",
      " if(kind==='birds'){const energy=take('01088',s.player.hand);result.energy=energy.id;result.redwing=s.player.deck.find(p=>p.code==='53002').id;}",
      " else if(kind==='redwing'){result.redwing=take('53002',s.player.inPlay).id;s.encounter.deck.unshift(encounter('01103'));}",
      " else if(kind==='awareness'){result.awareness=take('53010',s.player.inPlay).id;s.encounter.deck.unshift(encounter('01103'));}",
      " else if(kind==='techpac'){const fixer=encounter('53038');fixer.engagedWith=s.activePlayerId;s.minions.push(fixer);const pac=encounter('53040');pac.attachedTo=fixer.id;s.attachments.push(pac);const pack=encounter('53039');pack.attachedTo=fixer.id;s.attachments.push(pack);const maria=take('01067',s.player.inPlay);result.fixer=fixer.id;result.pac=pac.id;result.maria=maria.id;}",
      " else if(kind==='board'){s.encounter.deck.unshift(encounter('01103'));const harlem=encounter('53029');harlem.counters=2;s.player.inPlay.push(harlem);const viper=encounter('53030');viper.engagedWith=s.activePlayerId;s.minions.push(viper);const solutions=encounter('53031');solutions.counters=6;s.sideSchemes.push(solutions);const flock=take('53006',s.player.inPlay);flock.counters=5;const recon=take('53009',s.player.inPlay);recon.counters=1;const ops=take('53037',s.player.inPlay);ops.counters=3;const reserve=take('53021',s.player.inPlay);reserve.silkTucked=[take('01088',[])];const spectrum=take('53018',s.player.inPlay);spectrum.silkTucked=[take('01089',[])];const aero=take('53015',s.player.inPlay);const wingman=take('53024',s.player.inPlay);wingman.attachedTo=aero.id;for(const code of ['53002','53007','53008','53010','53011','53012','53013','53020','53023','53034'])take(code,s.player.inPlay);result.harlem=harlem.id;}",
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
    if (sessionStorage.getItem("falcon-check")) return;
    sessionStorage.setItem("falcon-check", "1");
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
    // Sam Wilson's Birds of a Feather: discard a card to find a Bird card,
    // once per round.
    let data = fixture("birds");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /Sam Wilson · discard 1 card/ })
      .first()
      .click();
    let s = await until(
      (next) => next.prompt?.title === "Birds of a Feather",
      "the discard choice",
    );
    await audit("birds", width);
    s = await choice(data.energy);
    s = await choice(data.redwing);
    s = await settle();
    assert.ok(
      s.player.hand.some((p) => p.id === data.redwing),
      "Redwing is added to the hand",
    );
    assert.ok(
      s.player.discard.some((p) => p.id === data.energy),
      "The card is discarded",
    );
    await resumeExact();
    checks.push(`${width}: Birds of a Feather finds a Bird card`);

    // Redwing: the faceup top encounter card's boost icons as damage.
    data = fixture("redwing");
    await open(width, data.state);
    await onBoard("Shocker faceup");
    await page
      .getByRole("button", { name: /Redwing · exhaust, return him/ })
      .first()
      .click();
    s = await until(
      (next) =>
        next.prompt?.options?.some((o) => o.id === "falcon-redwing-damage"),
      "Redwing's choice",
    );
    await audit("redwing", width);
    s = await choice("falcon-redwing-damage");
    s = await settle();
    assert.equal(s.villain.hp, 20 - 2, "Shocker's 2 boost icons");
    assert.ok(
      s.player.hand.some((p) => p.id === data.redwing),
      "Redwing returns to the hand",
    );
    await resumeExact();
    checks.push(`${width}: Redwing deals the discarded card's icons`);

    // Battlefield Awareness: +1 ATK per icon for Falcon's basic attack.
    data = fixture("awareness");
    await open(width, data.state);
    await page.getByRole("button", { name: /Attack\s*Deal damage/ }).click();
    s = await until(
      (next) =>
        next.prompt?.options?.some(
          (o) => o.id === `falcon-awareness:${data.awareness}`,
        ),
      "Battlefield Awareness",
    );
    await audit("awareness", width);
    s = await choice(`falcon-awareness:${data.awareness}`);
    s = await settle();
    assert.equal(s.villain.hp, 20 - 2 - 2, "2 ATK and Shocker's 2 icons");
    await resumeExact();
    checks.push(`${width}: Battlefield Awareness boosts the basic attack`);

    // Tech-Pac: exhaust characters with a combined THW greater than the
    // attached enemy's SCH to discard it.
    data = fixture("techpac");
    await open(width, data.state);
    for (const name of ["Fixer", "Tech-Pac", "Jet Pack"]) await onBoard(name);
    await page
      .getByRole("button", { name: /Tech-Pac · exhaust characters/ })
      .first()
      .click();
    s = await until(
      (next) => next.prompt?.title === "Tech-Pac",
      "Tech-Pac's choice",
    );
    await audit("techpac", width);
    s = await choice(`hero:${s.activePlayerId}`);
    s = await choice(data.maria);
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.pac),
      "Tech-Pac is discarded",
    );
    assert.equal(s.player.exhausted, true, "Falcon is exhausted");
    assert.equal(
      s.player.inPlay.find((p) => p.id === data.maria)?.exhausted,
      true,
      "Maria Hill is exhausted",
    );
    await resumeExact();
    checks.push(`${width}: Tech-Pac's Hero Action discards it`);

    // The board: Harlem's Protector, Viper's nemesis set, the tucked cards
    // and the pack's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Shocker faceup",
      "Harlem's Protector",
      "Viper",
      "Serpent Solutions",
      "TUCKED UNDER RESOURCE RESERVE",
      "TUCKED UNDER SPECTRUM",
      "Falcon's Flock",
      "Aerial Recon",
      "Ops Room",
      "Aero",
      "Wingman",
      "Redwing",
      "Soup Kitchen",
      "Aerial Evacuation",
      "Battlefield Awareness",
      "Draw Their Fire",
      "Talon Line",
      "Vibranium Microweave",
      "Flight Squadron",
      "Captain America's Shield",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Falcon board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Falcon browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
