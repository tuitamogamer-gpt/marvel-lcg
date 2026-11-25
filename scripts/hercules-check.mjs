import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Hercules through the public UI: New Labors of Hercules revealing Defeat the
// Hydra on the set-aside Lernean Hydra, Hercules's attack completing the labor
// for Atonement and a gift card, a board with Ares's nemesis set, Appeal to
// Athena, the labor and gift decks and the pack's cards, and the All Versus
// All modular set: Roving Mobs finding the set-aside All Versus All and
// Hecate's defeat feeding it, at four widths, with accessibility and layout
// audits and exact reloads. Card rules are covered by the engine tests.
const output = process.env.OUTPUT_DIR || "output/hercules/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.HERCULES_VIEWPORTS || "1280,768,390,320")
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
      " const config={heroId:'hercules',aspect:'leadership',villainId:'rhino',difficulty:'standard',seed:59001,pacing:'expert',heroes:[{heroId:'hercules',aspect:'leadership'}]};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form=kind==='labors'?'alter':'hero';s.player.flipped=false;s.player.deck.push(...s.player.hand.splice(0));s.scheme.threat=4;",
      " s.villain.tough=false;s.villain.toughCards=0;s.villain.hp=20;",
      " s.encounter.deck=Array.from({length:12},()=>makePiece(s,'01104'));s.encounter.discard=[];",
      " const take=(code,zone)=>{const i=s.player.deck.findIndex(p=>p.code===code);const p=i>=0?s.player.deck.splice(i,1)[0]:makePiece(s,code);zone.push(p);return p;};",
      " const encounter=(code)=>{const p=makePiece(s,code);delete p.ownerId;return p;};",
      " const first=(deck,code)=>{const i=deck.findIndex(p=>p.code===code);deck.unshift(...deck.splice(i,1));};",
      " first(s.player.laborDeck,'59002');first(s.player.giftDeck,'59005');",
      " const result={};",
      " if(kind==='labors'){}",
      " else if(kind==='atonement'){const hydra=encounter('59037');hydra.engagedWith=s.activePlayerId;hydra.damage=11;s.minions.push(hydra);const labor=s.player.laborDeck.shift();labor.attachedTo=hydra.id;s.player.inPlay.push(labor);result.hydra=hydra.id;result.labor=labor.id;}",
      " else if(kind==='board'){const ares=encounter('59036');ares.engagedWith=s.activePlayerId;s.minions.push(ares);const axe=encounter('59039');axe.attachedTo=ares.id;s.attachments.push(axe);const feud=encounter('59038');feud.counters=3;s.sideSchemes.push(feud);const i=s.player.laborDeck.findIndex(p=>p.code==='59003');const pathos=s.player.laborDeck.splice(i,1)[0];pathos.attachedTo=feud.id;s.player.inPlay.push(pathos);const athena=encounter('59035');athena.ownerId=s.activePlayerId;s.player.inPlay.push(athena);for(const code of ['59005','59006']){const j=s.player.giftDeck.findIndex(p=>p.code===code);s.player.inPlay.push(s.player.giftDeck.splice(j,1)[0]);}const deathcry=take('59018',s.player.inPlay);const avenge=take('59024',s.player.inPlay);avenge.attachedTo=deathcry.id;for(const code of ['59008','59012','59013','59014','59015','59016','59017','59019','59020','59032','59034'])take(code,s.player.inPlay);result.ares=ares.id;}",
      " else if(kind==='mobs'){const ava=encounter('59041');(s.player.setAside||=[]).push(ava);const mobs=encounter('59045');mobs.counters=1;s.sideSchemes.push(mobs);result.ava=ava.id;result.mobs=mobs.id;}",
      " else if(kind==='ava'){const ava=encounter('59041');ava.counters=4;s.sideSchemes.push(ava);const hecate=encounter('59042');hecate.engagedWith=s.activePlayerId;hecate.damage=3;s.minions.push(hecate);for(const code of ['59043','59044']){const m=encounter(code);m.engagedWith=s.activePlayerId;s.minions.push(m);}result.ava=ava.id;result.hecate=hecate.id;}",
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
    if (sessionStorage.getItem("hercules-check")) return;
    sessionStorage.setItem("hercules-check", "1");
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
    // New Labors of Hercules: Defeat the Hydra finds the set-aside Lernean
    // Hydra, reveals it and attaches to it.
    let data = fixture("labors");
    await open(width, data.state);
    await page
      .getByRole("button", { name: /New Labors of Hercules/ })
      .first()
      .click();
    let s = await until(
      (next) => next.minions.some((m) => m.code === "59037"),
      "the Lernean Hydra",
    );
    s = await settle();
    const hydra = s.minions.find((m) => m.code === "59037");
    assert.equal(
      s.player.inPlay.find((p) => p.code === "59002")?.attachedTo,
      hydra.id,
      "Defeat the Hydra attaches to the Lernean Hydra",
    );
    assert.equal(s.player.laborDeck.length, 2, "Two labor cards remain");
    await onBoard("Lernean Hydra");
    await onBoard("Defeat the Hydra");
    await audit("labors", width);
    await resumeExact();
    checks.push(`${width}: New Labors reveals Defeat the Hydra`);

    // Hercules's attack completes the labor: Atonement puts Nemean Lion Skin
    // into play and draws 4 cards.
    data = fixture("atonement");
    await open(width, data.state);
    const hand = data.state.player.hand.length;
    await page.getByRole("button", { name: /Attack\s*Deal damage/ }).click();
    s = await until((next) => !!next.prompt, "the attack's target");
    if (s.prompt.options.some((o) => o.id === data.hydra))
      s = await choice(data.hydra);
    s = await until((next) => next.prompt?.title === "Atonement", "Atonement");
    await audit("atonement", width);
    s = await choice("yes");
    // Atonement readies Hercules and offers the change to alter-ego form
    // before the gift's draw.
    s = await until(
      (next) =>
        next.prompt?.title === "Nemean Lion Skin" ||
        /alter-ego/.test(next.prompt?.text || ""),
      "Atonement's form change",
    );
    if (s.prompt.title !== "Nemean Lion Skin") s = await choice("skip");
    s = await until(
      (next) => next.prompt?.title === "Nemean Lion Skin",
      "Nemean Lion Skin's draw",
    );
    s = await choice("yes");
    s = await settle();
    assert.ok(
      s.victoryDisplay.some((p) => p.id === data.labor),
      "Defeat the Hydra is in the victory display",
    );
    assert.ok(
      s.player.inPlay.some((p) => p.code === "59005"),
      "Nemean Lion Skin enters play",
    );
    assert.equal(s.player.hand.length, hand + 4, "The gift draws 4 cards");
    await resumeExact();
    checks.push(`${width}: a completed labor brings a gift through Atonement`);

    // The board: Ares's nemesis set, Appeal to Athena, the labor and gift
    // decks and the pack's cards.
    data = fixture("board");
    await open(width, data.state);
    for (const name of [
      "Ares",
      "Ares's Axe",
      "Olympic Feud",
      "Embody Pathos",
      "Appeal to Athena",
      "Nemean Lion Skin",
      "Shield of Perseus",
      "Deathcry",
      "Avenge Me!",
      "Amadeus Cho",
      "Olympus",
      "Gauntlets of Hercules",
      "Golden Mace",
      "Herc's Helm",
      "Lion of Olympus",
      "Prince of Power",
      "Namora",
      "Thor",
      "Avengers Compound",
      "Quincarrier",
      "Labor and gift decks",
    ])
      await onBoard(name);
    assert.ok(
      await page.getByText("LABOR · GIFT DECKS").count(),
      "The labor and gift decks are shown",
    );
    assert.ok(
      await page.getByText(/0 Gift cards · Embody Pathos in play/).count(),
      "Appeal to Athena: no Gift cards; the labor in play is named",
    );
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Hercules board passes its audits`);

    // All Versus All: Hercules's thwart defeats Roving Mobs, which goes to
    // the victory display and finds the set-aside All Versus All; it enters
    // with 2 threat and Hinder 2.
    data = fixture("mobs");
    await open(width, data.state);
    await page.getByRole("button", { name: /Thwart\s*Remove threat/ }).click();
    s = await until((next) => !!next.prompt, "the thwart's target");
    if (s.prompt.options.some((o) => o.id === data.mobs))
      s = await choice(data.mobs);
    s = await settle();
    assert.ok(
      s.victoryDisplay.some((p) => p.id === data.mobs),
      "Roving Mobs is in the victory display",
    );
    assert.equal(
      s.sideSchemes.find((p) => p.id === data.ava)?.counters,
      4,
      "All Versus All enters with 2 threat and Hinder 2",
    );
    await onBoard("All Versus All");
    await audit("mobs", width);
    await resumeExact();
    checks.push(`${width}: Roving Mobs finds All Versus All`);

    // Hercules's attack defeats Hecate: All Versus All gets 2 threat, and
    // Hecate's When Defeated leaves it in play as it is.
    data = fixture("ava");
    await open(width, data.state);
    for (const name of [
      "All Versus All",
      "Hecate",
      "Kyknos",
      "Bewitched Officer",
    ])
      await onBoard(name);
    await audit("all-versus-all", width);
    await page.getByRole("button", { name: /Attack\s*Deal damage/ }).click();
    s = await until((next) => !!next.prompt, "the attack's target");
    if (s.prompt.options.some((o) => o.id === data.hecate))
      s = await choice(data.hecate);
    s = await settle();
    assert.ok(
      !s.minions.some((m) => m.id === data.hecate),
      "Hecate is defeated",
    );
    assert.equal(
      s.sideSchemes.find((p) => p.id === data.ava)?.counters,
      6,
      "All Versus All gets 2 threat after Hecate is defeated",
    );
    await resumeExact();
    checks.push(`${width}: Hecate's defeat feeds All Versus All`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Hercules browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
