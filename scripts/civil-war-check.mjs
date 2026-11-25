import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

// Civil War in cooperative mode (parts one to four, and Synthezoid
// Smackdown's She-Hulk and Vision) through the public UI: the Iron Man,
// Captain Marvel, Captain America, Spider-Woman, She-Hulk and Vision
// scenarios' lobbies with their
// main scheme choices and the tables they set up, the Hero Responses that
// strip Iron Man's armor and Captain Marvel's Helmet, Cap's Shield changing
// hands after a basic attack, Tangled Up taking the place of a basic attack,
// She-Hulk's damage on a change to hero form and Legal Practice's response
// on a change to alter-ego form, Solar Gem's Hero Response flipping
// Vision's mass form, Unregistered Super's, Neptune's Trident's, Taskmaster's
// Sword's and Blood Debt's actions, and boards with both sides' schemes and
// the twenty-four modular sets, at four widths, with accessibility and
// layout audits and exact reloads.
// Card rules are covered by the engine tests.
const output = process.env.OUTPUT_DIR || "output/civil-war/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:5174";
const widths = (process.env.CIVIL_WAR_VIEWPORTS || "1280,768,390,320")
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
      "export {cwMainNote} from './src/game/civil-war.ts';",
      "export function fixture(kind){",
      " const cm=kind.startsWith('cm-');const ca=kind.startsWith('ca-');const sw=kind.startsWith('sw-');const sh=kind.startsWith('sh-');const vs=kind.startsWith('vs-');",
      " const config={heroId:'spider_man',aspect:'justice',villainId:vs?'cw_vision':sh?'cw_she_hulk':sw?'cw_spider_woman':ca?'cw_captain_america':cm?'cw_captain_marvel':'cw_iron_man',difficulty:'standard',seed:56059,pacing:'expert',heroes:[{heroId:'spider_man',aspect:'justice'}],cwStageOne:vs?'57044b':sh?'57005b':sw?'56172b':ca?'56141b':cm?'56096b':'56122b',cwStageTwo:vs?'57045b':sh?'57006b':sw?'56173b':ca?'56142b':cm?'56097b':'56064b',...(cm?{modules:['cape_killer','martial_law','paladin']}:ca?{modules:['new_avengers','namor_modular','atlanteans']}:sw?{modules:['spider_man_modular','defenders','cloak_and_dagger_modular']}:sh?{modules:['shield_ops','taskmaster_modular','deadly_duo']}:vs?{modules:kind==='vs-blood'?['royal_guard','young_avengers','moon_knight_modular']:['young_avengers','scarlet_twins','moon_knight_modular']}:{})};",
      " let s=newGame(config);",
      " function command(c){s=dispatch(s,c);if(s.error)throw Error(s.error);}",
      " for(let n=0;n<200;n++){",
      "  if(s.review){command({type:'PROCEED'});continue;}",
      "  if(s.prompt?.kind==='choice'){const o=s.prompt.options.find(o=>/^(pass|skip|continue|none|take|done|resolve)$/.test(o.id))||s.prompt.options[0];command({type:'CHOOSE',id:o.id});continue;}",
      "  if(s.phase==='mulligan'&&!s.prompt){command({type:'MULLIGAN',ids:[]});continue;}break;",
      " }",
      " if(s.phase!=='player'||s.prompt||s.review)throw Error('Original setup incomplete');",
      " s.player.form='hero';s.player.deck.push(...s.player.hand.splice(0));",
      " const take=(code)=>{for(const zone of [s.encounter.deck,s.encounter.discard,s.encounter.dealt,s.attachments,s.sideSchemes]){const i=zone.findIndex(p=>p.code===code);if(i>=0){const p=zone.splice(i,1)[0];delete p.attachedTo;delete p.dealtTo;return p;}}throw Error('Missing '+code);};",
      " for(const p of [...s.attachments]){s.attachments.splice(s.attachments.indexOf(p),1);delete p.attachedTo;s.encounter.discard.push(p);}",
      " s.villain.tough=false;s.villain.toughCards=0;",
      " const attach=(code,to)=>{const p=take(code);p.attachedTo=to;s.attachments.push(p);return p;};",
      " const enemy=(code)=>{const p=take(code);p.tough=false;p.toughCards=0;p.engagedWith=s.activePlayerId;s.minions.push(p);return p;};",
      " const scheme=(code,n)=>{const p=take(code);p.counters=n;s.sideSchemes.push(p);return p;};",
      " const result={};",
      " if(kind==='armor'){result.gauntlets=attach('56065',s.villain.id).id;const energy=makePiece(s,'01088');const strength=makePiece(s,'01090');s.player.hand.push(energy,strength);result.cards=['Energy','Strength'];result.hp=s.villain.hp;}",
      " else if(kind==='board'){s.scheme={code:'56064b',threat:3,index:1};const ally=makePiece(s,'01002');s.civilWar.prison=[ally];for(const code of ['56067','56068','56065','56066'])attach(code,s.villain.id);const armor=attach('56069',s.villain.id);armor.damage=2;s.villain.toughCards=1;s.villain.tough=true;const maria=enemy('56083');attach('56084',maria.id);const wasp=enemy('56074');attach('56080',wasp.id);scheme('56077',2);}",
      " else if(kind==='cm-helmet'){result.channel=attach('56098',s.villain.id).id;result.helmet=attach('56099',s.villain.id).id;for(const code of ['01002','01006','01007'])s.player.hand.push(makePiece(s,code));result.cards=['Black Cat','Aunt May','Spider-Tracer'];result.hp=s.villain.hp;}",
      " else if(kind==='cm-unregistered'){s.player.form='alter';const obligation=take('56106');s.player.inPlay.push(obligation);result.obligation=obligation.id;const card=makePiece(s,'01003');s.player.hand.push(card);result.card=card.id;}",
      " else if(kind==='cm-board'){s.scheme={code:'56097b',threat:3,index:1};const channel=attach('56098',s.villain.id);channel.counters=3;attach('56100',s.villain.id);attach('56099',s.villain.id);enemy('56105');const paladin=enemy('56117');attach('56118',paladin.id);scheme('56111',2);scheme('56120',3);s.player.inPlay.push(take('56106'));}",
      " else if(kind==='ca-shield'){result.shield=attach('56143',s.villain.id).id;result.hp=s.villain.hp;}",
      " else if(kind==='ca-trident'){result.trident=attach('56161',s.villain.id).id;const energy=makePiece(s,'01088');const strength=makePiece(s,'01090');s.player.hand.push(energy,strength);result.cards=['Energy','Strength'];}",
      " else if(kind==='ca-board'){s.scheme={code:'56142b',threat:3,index:1};attach('56143','hero:'+s.activePlayerId);attach('56144',s.villain.id);attach('56145',s.villain.id);const namor=enemy('56160');attach('56161',namor.id);attach('56162',namor.id);enemy('56150');scheme('56164',3);const atlantis=scheme('56167',3);atlantis.accelerationTokens=2;}",
      " else if(kind==='sw-tangled'){result.tangled=attach('56181','hero:'+s.activePlayerId).id;result.hp=s.villain.hp;}",
      " else if(kind==='sw-board'){s.scheme={code:'56173b',threat:3,index:1};const finesse=attach('56174',s.villain.id);finesse.counters=2;attach('56175',s.villain.id);attach('56196',s.villain.id);s.villain.tough=true;s.villain.toughCards=1;enemy('56180');attach('56181','hero:'+s.activePlayerId);enemy('56184');enemy('56194');scheme('56188',3);scheme('56198',2);}",
      " else if(kind==='sh-flip'){s.player.form='alter';s.player.flipped=false;result.hp=s.player.hp;}",
      " else if(kind==='sh-practice'){const practice=s.sideSchemes.find(p=>p.code==='57012');practice.counters=3;s.player.flipped=false;result.practice=practice.id;}",
      " else if(kind==='sh-sword'){result.sword=attach('57023',s.villain.id).id;const genius=makePiece(s,'01089');const strength=makePiece(s,'01090');s.player.hand.push(genius,strength);result.cards=['Genius','Strength'];}",
      " else if(kind==='sh-board'){s.scheme={code:'57006b',threat:3,index:1};attach('57007',s.villain.id);attach('57008',s.villain.id);s.villain.tough=true;s.villain.toughCards=1;const taskmaster=enemy('57022');attach('57023',taskmaster.id);attach('57024',taskmaster.id);const jester=enemy('57027');attach('57029',jester.id);enemy('57013');scheme('57016',2);scheme('57026',3);scheme('57031',2);}",
      " else if(kind==='vs-gem'){attach('57046a',s.villain.id);result.gem=attach('57047',s.villain.id).id;const energy=makePiece(s,'01088');const strength=makePiece(s,'01090');s.player.hand.push(energy,strength);result.cards=['Energy','Strength'];result.hp=s.villain.hp;}",
      " else if(kind==='vs-blood'){s.player.form='alter';const debt=take('57072');s.player.inPlay.push(debt);result.debt=debt.id;result.deck=s.player.deck.length;}",
      " else if(kind==='vs-board'){s.scheme={code:'57045b',threat:3,index:1};const mass=attach('57046a',s.villain.id);mass.code='57046b';attach('57047',s.villain.id);attach('57048',s.villain.id);attach('57049',s.villain.id);const knight=enemy('57065');attach('57066',knight.id);enemy('57055');scheme('57059',2);scheme('57068',3);scheme('57064',2);s.player.inPlay.push(take('57063'));}",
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
const { fixture, cwMainNote } = await import(pathToFileURL(fixturePath).href);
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
    if (sessionStorage.getItem("civil-war-check")) return;
    sessionStorage.setItem("civil-war-check", "1");
    localStorage.setItem("champions.sound", "off");
    localStorage.setItem("champions.pacing", "expert");
    if (state) localStorage.setItem("champions.save.v1", JSON.stringify(state));
  }, state);
  await page.goto(url);
  if (state) await page.getByRole("button", { name: /Resume mission/ }).click();
}
async function until(test, what) {
  for (let n = 0; n < 100; n++) {
    const s = await saved();
    if (s && test(s)) return s;
    await page.waitForTimeout(50);
  }
  throw Error("Timed out waiting for " + what);
}
/** Answer the setup's native prompts the way a player would. */
async function settle() {
  for (let n = 0; n < 100; n++) {
    const s = await saved();
    assert.ok(!s.error, s.error);
    if (s.review) {
      await page.locator("[role=dialog] [data-proceed]").last().click();
      continue;
    }
    if (!s.prompt) return s;
    assert.equal(s.prompt.kind, "choice", JSON.stringify(s.prompt));
    const index = Math.max(
      0,
      s.prompt.options.findIndex((o) =>
        /^(pass|skip|continue|none|resolve|take|allow|no|done)$/.test(o.id),
      ),
    );
    await page.locator(".decision-option").nth(index).click();
    await until(
      (next) => JSON.stringify(next) !== JSON.stringify(s),
      s.prompt.title,
    );
  }
  throw Error("Setup prompts did not finish");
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
const line = (label) =>
  page.locator(".setting-line").filter({
    has: page.locator("span", { hasText: new RegExp(`^${label}$`) }),
  });

try {
  for (const width of widths) {
    // The lobby: Iron Man with the chosen stage 1 and stage 2 schemes, or
    // ones from the seed.
    for (const [difficulty, one, two] of [
      ["standard", "Public Outrage", "No Going Back"],
      ["expert", "Random", "Random"],
    ]) {
      await open(width);
      await page
        .locator(".villain-tabs")
        .getByRole("button", { name: "Iron Man", exact: true })
        .click();
      await page.getByText(/^Civil War in cooperative mode/).waitFor();
      await line("Difficulty")
        .getByRole("button", {
          name: difficulty === "expert" ? "Expert" : "Standard",
          exact: true,
        })
        .click();
      await line("Stage 1 scheme")
        .getByRole("button", { name: one, exact: true })
        .click();
      await line("Stage 2 scheme")
        .getByRole("button", { name: two, exact: true })
        .click();
      await audit(`lobby-${difficulty}`, width);
      await page.locator("#mission-seed").fill("56059");
      await page.locator("#start-btn").click();
      let s = await settle();
      await page
        .getByRole("button", { name: "Keep hand & begin", exact: true })
        .click();
      s = await settle();
      assert.equal(s.phase, "player");
      assert.equal(s.villainId, "cw_iron_man");
      assert.equal(
        s.villain.code,
        difficulty === "expert" ? "56061" : "56059",
        "Iron Man I, or III in expert mode",
      );
      if (one !== "Random")
        assert.deepEqual(s.civilWar.schemes, ["56122b", "56124b"]);
      assert.equal(s.scheme.code, s.civilWar.schemes[0]);
      assert.ok(
        s.sideSchemes.some((p) => p.code === "56072"),
        "Stark Tower is in play",
      );
      assert.ok(
        s.attachments.some((p) => p.attachedTo === s.villain.id),
        "an Iron Man attachment is in play",
      );
      await page.getByText(cwMainNote(s), { exact: true }).first().waitFor();
      await audit(`table-${difficulty}`, width);
      await resumeExact();
      checks.push(`${width}: the ${difficulty} lobby sets up Iron Man`);
    }
    // Captain Marvel with her preconstructed schemes, or ones from the seed.
    for (const [difficulty, one, two] of [
      ["standard", "S.H.I.E.L.D. Recruits", "Hunting Rebel Heroes"],
      ["expert", "Random", "Random"],
    ]) {
      await open(width);
      await page
        .locator(".villain-tabs")
        .getByRole("button", { name: "Captain Marvel", exact: true })
        .click();
      await page
        .getByText(/^Civil War in cooperative mode: Captain Marvel/)
        .waitFor();
      await line("Difficulty")
        .getByRole("button", {
          name: difficulty === "expert" ? "Expert" : "Standard",
          exact: true,
        })
        .click();
      await line("Stage 1 scheme")
        .getByRole("button", { name: one, exact: true })
        .click();
      await line("Stage 2 scheme")
        .getByRole("button", { name: two, exact: true })
        .click();
      await audit(`cm-lobby-${difficulty}`, width);
      await page.locator("#mission-seed").fill("56092");
      await page.locator("#start-btn").click();
      let s = await settle();
      await page
        .getByRole("button", { name: "Keep hand & begin", exact: true })
        .click();
      s = await settle();
      assert.equal(s.phase, "player");
      assert.equal(s.villainId, "cw_captain_marvel");
      assert.equal(
        s.villain.code,
        difficulty === "expert" ? "56094" : "56092",
        "Captain Marvel I, or III in expert mode",
      );
      if (one !== "Random")
        assert.deepEqual(s.civilWar.schemes, ["56096b", "56097b"]);
      assert.ok(
        s.sideSchemes.some((p) => p.code === "56104"),
        "Alpha Flight Station is in play",
      );
      assert.ok(
        s.attachments.some(
          (p) => p.code === "56098" && p.attachedTo === s.villain.id,
        ),
        "Energy Channel is on Captain Marvel",
      );
      await onBoard("0 energy counters · at 4 she attacks");
      await audit(`cm-table-${difficulty}`, width);
      await resumeExact();
      checks.push(`${width}: the ${difficulty} lobby sets up Captain Marvel`);
    }

    // Iron Man's armor: after a basic attack against him, spend energy and
    // physical to discard Powered Gauntlets.
    let data = fixture("armor");
    await open(width, data.state);
    await page.getByRole("button", { name: /^Attack Deal damage/ }).click();
    await page
      .locator("[role=dialog]")
      .last()
      .getByRole("button", {
        name: "Spend energy and physical · discard Powered Gauntlets",
        exact: true,
      })
      .click();
    assert.equal((await saved()).prompt.kind, "payment");
    for (const name of data.cards)
      await page
        .getByRole("button", {
          name: new RegExp(
            "^" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " ·",
          ),
        })
        .first()
        .click();
    await page
      .getByRole("button", { name: "Confirm payment", exact: true })
      .click();
    let s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.gauntlets),
      "Powered Gauntlets is discarded",
    );
    assert.equal(s.villain.hp, data.hp - 2, "Peter's 2 ATK");
    await audit("armor", width);
    await resumeExact();
    checks.push(`${width}: a basic attack strips Iron Man's armor`);

    // Captain America with his preconstructed schemes, or ones from the seed.
    for (const [difficulty, one, two] of [
      ["standard", "Gathering Support", "Secret Avengers"],
      ["expert", "Random", "Random"],
    ]) {
      await open(width);
      await page
        .locator(".villain-tabs")
        .getByRole("button", { name: "Captain America", exact: true })
        .click();
      await page
        .getByText(/^Civil War in cooperative mode: Captain America/)
        .waitFor();
      await line("Difficulty")
        .getByRole("button", {
          name: difficulty === "expert" ? "Expert" : "Standard",
          exact: true,
        })
        .click();
      await line("Stage 1 scheme")
        .getByRole("button", { name: one, exact: true })
        .click();
      await line("Stage 2 scheme")
        .getByRole("button", { name: two, exact: true })
        .click();
      await audit(`ca-lobby-${difficulty}`, width);
      await page.locator("#mission-seed").fill("56137");
      await page.locator("#start-btn").click();
      let s = await settle();
      await page
        .getByRole("button", { name: "Keep hand & begin", exact: true })
        .click();
      s = await settle();
      assert.equal(s.phase, "player");
      assert.equal(s.villainId, "cw_captain_america");
      assert.equal(
        s.villain.code,
        difficulty === "expert" ? "56139" : "56137",
        "Captain America I, or III in expert mode",
      );
      if (one !== "Random")
        assert.deepEqual(s.civilWar.schemes, ["56141b", "56142b"]);
      assert.ok(
        s.sideSchemes.some((p) => p.code === "56149"),
        "Fearless Determination is in play",
      );
      assert.ok(
        s.attachments.some(
          (p) => p.code === "56143" && p.attachedTo === s.villain.id,
        ),
        "Cap's Shield is on Captain America",
      );
      assert.ok(s.villain.tough, "the shield made him tough");
      await audit(`ca-table-${difficulty}`, width);
      await resumeExact();
      checks.push(`${width}: the ${difficulty} lobby sets up Captain America`);
    }

    // Cap's Shield: a basic attack that damages Captain America takes it.
    data = fixture("ca-shield");
    await open(width, data.state);
    await page.getByRole("button", { name: /^Attack Deal damage/ }).click();
    s = await settle();
    assert.equal(s.villain.hp, data.hp - 2, "Peter's 2 ATK");
    assert.equal(
      s.attachments.find((p) => p.id === data.shield).attachedTo,
      "hero:" + s.activePlayerId,
      "Spider-Man takes Cap's Shield",
    );
    await onBoard("Retaliate 1 · attacks against its character lose piercing");
    await audit("ca-shield", width);
    await resumeExact();
    checks.push(`${width}: a basic attack takes Cap's Shield`);

    // Neptune's Trident: its Hero Action spends energy and physical.
    data = fixture("ca-trident");
    await open(width, data.state);
    await page
      .getByRole("button", {
        name: "Hero Action · spend energy and physical: discard Neptune's Trident",
        exact: true,
      })
      .first()
      .click();
    assert.equal((await saved()).prompt.kind, "payment");
    for (const name of data.cards)
      await page
        .getByRole("button", { name: new RegExp("^" + name + " ·") })
        .first()
        .click();
    await page
      .getByRole("button", { name: "Confirm payment", exact: true })
      .click();
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.trident),
      "Neptune's Trident is discarded",
    );
    await audit("ca-trident", width);
    await resumeExact();
    checks.push(`${width}: Neptune's Trident's Hero Action`);

    // Captain America's board: Secret Avengers, the shield on Spider-Man,
    // his Helmet and Serum, Namor with his Trident and Horn, Falcon, Ruler
    // of Atlantis and Atlantis Attacks with acceleration tokens.
    data = fixture("ca-board");
    await open(width, data.state);
    for (const name of [
      "Secret Avengers",
      "Cap's Shield",
      "Cap's Helmet",
      "Super-Soldier Serum",
      "Namor",
      "Neptune's Trident",
      "Horn of Proteus",
      "Falcon",
      "Ruler of Atlantis",
      "Atlantis Attacks",
    ])
      await onBoard(name);
    await audit("ca-board", width);
    await resumeExact();
    checks.push(`${width}: the Captain America board passes its audits`);

    // Spider-Woman with her preconstructed schemes, or ones from the seed.
    for (const [difficulty, one, two] of [
      ["standard", "Open Rebellion", "Neighborhood Protectors"],
      ["expert", "Random", "Random"],
    ]) {
      await open(width);
      await page
        .locator(".villain-tabs")
        .getByRole("button", { name: "Spider-Woman", exact: true })
        .click();
      await page
        .getByText(/^Civil War in cooperative mode: Spider-Woman/)
        .waitFor();
      await line("Difficulty")
        .getByRole("button", {
          name: difficulty === "expert" ? "Expert" : "Standard",
          exact: true,
        })
        .click();
      await line("Stage 1 scheme")
        .getByRole("button", { name: one, exact: true })
        .click();
      await line("Stage 2 scheme")
        .getByRole("button", { name: two, exact: true })
        .click();
      await audit(`sw-lobby-${difficulty}`, width);
      await page.locator("#mission-seed").fill("56168");
      await page.locator("#start-btn").click();
      let s = await settle();
      await page
        .getByRole("button", { name: "Keep hand & begin", exact: true })
        .click();
      s = await settle();
      assert.equal(s.phase, "player");
      assert.equal(s.villainId, "cw_spider_woman");
      assert.equal(
        s.villain.code,
        difficulty === "expert" ? "56170" : "56168",
        "Spider-Woman I, or III in expert mode",
      );
      if (one !== "Random")
        assert.deepEqual(s.civilWar.schemes, ["56172b", "56173b"]);
      assert.ok(
        s.sideSchemes.some((p) => p.code === "56179"),
        "Self-propelled Glide is in play",
      );
      const finesse = s.attachments.find((p) => p.code === "56174");
      assert.equal(
        finesse?.attachedTo,
        s.villain.id,
        "Finesse is on Spider-Woman",
      );
      await onBoard(
        `${finesse.counters || 0} skill counter${finesse.counters === 1 ? "" : "s"} · 3 at most`,
      );
      await audit(`sw-table-${difficulty}`, width);
      await resumeExact();
      checks.push(`${width}: the ${difficulty} lobby sets up Spider-Woman`);
    }

    // Tangled Up: the hero's next basic attack only discards it.
    data = fixture("sw-tangled");
    await open(width, data.state);
    await onBoard("Tangled Up");
    await page.getByRole("button", { name: /^Attack Deal damage/ }).click();
    s = await settle();
    assert.equal(s.villain.hp, data.hp, "the attack does not happen");
    assert.ok(
      !s.attachments.some((p) => p.id === data.tangled),
      "Tangled Up is discarded",
    );
    assert.ok(s.encounter.discard.some((p) => p.id === data.tangled));
    await audit("sw-tangled", width);
    await resumeExact();
    checks.push(`${width}: Tangled Up takes the place of a basic attack`);

    // Spider-Woman's board: Neighborhood Protectors, Finesse with 2 skill
    // counters, Contaminant Immunity and Darkforce on her, Spider-Man with
    // Tangled Up on the hero, Luke Cage, Cloak, Self-propelled Glide, The
    // Defenders and Cloak and Dagger.
    data = fixture("sw-board");
    await open(width, data.state);
    for (const name of [
      "Neighborhood Protectors",
      "Finesse",
      "2 skill counters · 3 at most",
      "Contaminant Immunity",
      "Darkforce",
      "Tangled Up",
      "Luke Cage",
      "Cloak",
      "Self-propelled Glide",
      "The Defenders",
      "Cloak and Dagger",
    ])
      await onBoard(name);
    await audit("sw-board", width);
    await resumeExact();
    checks.push(`${width}: the Spider-Woman board passes its audits`);

    // She-Hulk with her preconstructed schemes, or ones from the seed.
    for (const [difficulty, one, two] of [
      ["standard", "Enforce the Law", "Mighty Avengers"],
      ["expert", "Random", "Random"],
    ]) {
      await open(width);
      await page
        .locator(".villain-tabs")
        .getByRole("button", { name: "She-Hulk", exact: true })
        .click();
      await page
        .getByText(/^Civil War in cooperative mode, from Synthezoid Smackdown/)
        .waitFor();
      await line("Difficulty")
        .getByRole("button", {
          name: difficulty === "expert" ? "Expert" : "Standard",
          exact: true,
        })
        .click();
      await line("Stage 1 scheme")
        .getByRole("button", { name: one, exact: true })
        .click();
      await line("Stage 2 scheme")
        .getByRole("button", { name: two, exact: true })
        .click();
      await audit(`sh-lobby-${difficulty}`, width);
      await page.locator("#mission-seed").fill("57001");
      await page.locator("#start-btn").click();
      let s = await settle();
      await page
        .getByRole("button", { name: "Keep hand & begin", exact: true })
        .click();
      s = await settle();
      assert.equal(s.phase, "player");
      assert.equal(s.villainId, "cw_she_hulk");
      assert.equal(
        s.villain.code,
        difficulty === "expert" ? "57003" : "57001",
        "She-Hulk I, or III in expert mode",
      );
      if (one !== "Random")
        assert.deepEqual(s.civilWar.schemes, ["57005b", "57006b"]);
      assert.ok(
        s.sideSchemes.some((p) => p.code === "57012"),
        "Legal Practice is in play",
      );
      assert.equal(
        s.attachments.find((p) => p.code === "57007")?.attachedTo,
        s.villain.id,
        "Superhuman Strength is on She-Hulk",
      );
      await onBoard("Superhuman Strength");
      await onBoard("Legal Practice");
      await audit(`sh-table-${difficulty}`, width);
      await resumeExact();
      checks.push(`${width}: the ${difficulty} lobby sets up She-Hulk`);
    }

    // She-Hulk's Forced Response: an alter-ego changing to hero form takes
    // 1 damage.
    data = fixture("sh-flip");
    await open(width, data.state);
    await page.locator(".flip-button").click();
    s = await until((v) => v.player.form === "hero", "hero form");
    s = await settle();
    assert.equal(s.player.hp, data.hp - 1, "1 damage to the hero");
    await audit("sh-flip", width);
    await resumeExact();
    checks.push(`${width}: She-Hulk deals 1 damage on a change to hero form`);

    // Legal Practice: after a change to alter-ego form, exhaust the identity
    // to remove 3 threat from it.
    data = fixture("sh-practice");
    await open(width, data.state);
    await page.locator(".flip-button").click();
    await until((v) => v.prompt?.title === "Legal Practice", "Legal Practice");
    await page
      .getByRole("button", { name: /^Use ability/ })
      .first()
      .click();
    s = await settle();
    assert.equal(s.player.form, "alter");
    assert.equal(s.player.exhausted, true, "the identity is exhausted");
    assert.ok(
      !s.sideSchemes.some((p) => p.id === data.practice),
      "Legal Practice is defeated",
    );
    await audit("sh-practice", width);
    await resumeExact();
    checks.push(`${width}: Legal Practice's Alter-Ego Response`);

    // Taskmaster's Sword: its Hero Action discards it.
    data = fixture("sh-sword");
    await open(width, data.state);
    await page
      .getByRole("button", {
        name: "Hero Action · spend mental and physical: discard Taskmaster's Sword",
        exact: true,
      })
      .first()
      .click();
    assert.equal((await saved()).prompt.kind, "payment");
    for (const name of data.cards)
      await page
        .getByRole("button", { name: new RegExp("^" + name + " ·") })
        .first()
        .click();
    await page
      .getByRole("button", { name: "Confirm payment", exact: true })
      .click();
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.sword),
      "Taskmaster's Sword is discarded",
    );
    await audit("sh-sword", width);
    await resumeExact();
    checks.push(`${width}: Taskmaster's Sword's Hero Action`);

    // She-Hulk's board: Mighty Avengers, Superhuman Strength and Focused
    // Rage on her, Taskmaster with his Sword and Shield, Jester on Mad Jack's
    // Platform, a S.H.I.E.L.D. Operator, Legal Practice, Homeland Security,
    // Taskmaster's Academy and Deadly Duo.
    data = fixture("sh-board");
    await open(width, data.state);
    for (const name of [
      "Mighty Avengers",
      "Superhuman Strength",
      "Focused Rage",
      "Taskmaster",
      "Taskmaster's Sword",
      "Taskmaster's Shield",
      "Jester",
      "Mad Jack's Platform",
      "S.H.I.E.L.D. Operator",
      "Legal Practice",
      "Homeland Security",
      "Taskmaster's Academy",
      "Deadly Duo",
    ])
      await onBoard(name);
    await audit("sh-board", width);
    await resumeExact();
    checks.push(`${width}: the She-Hulk board passes its audits`);

    // Vision with his preconstructed schemes, or ones from the seed.
    for (const [difficulty, one, two] of [
      ["standard", "Protect Secret Identities", "Expose Overreach"],
      ["expert", "Random", "Random"],
    ]) {
      await open(width);
      await page
        .locator(".villain-tabs")
        .getByRole("button", { name: "Vision", exact: true })
        .click();
      await page
        .getByText(
          /^Civil War in cooperative mode, from Synthezoid Smackdown: Vision/,
        )
        .waitFor();
      await line("Difficulty")
        .getByRole("button", {
          name: difficulty === "expert" ? "Expert" : "Standard",
          exact: true,
        })
        .click();
      await line("Stage 1 scheme")
        .getByRole("button", { name: one, exact: true })
        .click();
      await line("Stage 2 scheme")
        .getByRole("button", { name: two, exact: true })
        .click();
      await audit(`vs-lobby-${difficulty}`, width);
      await page.locator("#mission-seed").fill("57040");
      await page.locator("#start-btn").click();
      let s = await settle();
      await page
        .getByRole("button", { name: "Keep hand & begin", exact: true })
        .click();
      s = await settle();
      assert.equal(s.phase, "player");
      assert.equal(s.villainId, "cw_vision");
      assert.equal(
        s.villain.code,
        difficulty === "expert" ? "57042" : "57040",
        "Vision I, or III in expert mode",
      );
      if (one !== "Random")
        assert.deepEqual(s.civilWar.schemes, ["57044b", "57045b"]);
      assert.ok(
        s.sideSchemes.some((p) => p.code === "57054"),
        "Just Passing Through is in play",
      );
      assert.equal(
        s.attachments.find((p) => p.code === "57046a")?.attachedTo,
        s.villain.id,
        "Vision's mass form is on him, Dense side up",
      );
      await onBoard("Dense");
      await onBoard("Just Passing Through");
      await audit(`vs-table-${difficulty}`, width);
      await resumeExact();
      checks.push(`${width}: the ${difficulty} lobby sets up Vision`);
    }

    // Solar Gem: after a basic attack against Vision, energy and physical
    // discard it and flip his mass form.
    data = fixture("vs-gem");
    await open(width, data.state);
    await page.getByRole("button", { name: /^Attack Deal damage/ }).click();
    await page
      .locator("[role=dialog]")
      .last()
      .getByRole("button", {
        name: "Spend energy and physical · discard Solar Gem",
        exact: true,
      })
      .click();
    assert.equal((await saved()).prompt.kind, "payment");
    for (const name of data.cards)
      await page
        .getByRole("button", { name: new RegExp("^" + name + " ·") })
        .first()
        .click();
    await page
      .getByRole("button", { name: "Confirm payment", exact: true })
      .click();
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.gem),
      "Solar Gem is discarded",
    );
    assert.ok(
      s.attachments.some((p) => p.code === "57046b"),
      "Vision's mass form flips to Intangible",
    );
    assert.equal(s.villain.hp, data.hp - 2, "Spider-Man's 2 ATK");
    await audit("vs-gem", width);
    await resumeExact();
    checks.push(`${width}: Solar Gem's Hero Response flips Vision's mass form`);

    // Blood Debt: its Alter-Ego Action discards the top 8 cards of the deck.
    data = fixture("vs-blood");
    await open(width, data.state);
    await page
      .getByRole("button", {
        name: "Alter-Ego Action · discard the top 8 cards of your deck: discard Blood Debt",
        exact: true,
      })
      .first()
      .click();
    s = await settle();
    assert.ok(
      !s.player.inPlay.some((p) => p.id === data.debt),
      "Blood Debt is discarded",
    );
    assert.equal(s.player.deck.length, data.deck - 8, "8 cards discarded");
    await audit("vs-blood", width);
    await resumeExact();
    checks.push(`${width}: Blood Debt's Alter-Ego Action`);

    // Vision's board: Expose Overreach, his mass form Intangible with Solar
    // Gem, his Cape and Mass Increase, Moon Knight with a Crescent Dart,
    // Patriot, Just Passing Through, Young Avengers, Khonshu's Avatar,
    // Superpowered Siblings and Spellcasting in the hero's area.
    data = fixture("vs-board");
    await open(width, data.state);
    for (const name of [
      "Expose Overreach",
      "Intangible",
      "Solar Gem",
      "Vision's Cape",
      "Mass Increase",
      "Moon Knight",
      "Crescent Dart",
      "Patriot",
      "Just Passing Through",
      "Young Avengers",
      "Khonshu's Avatar",
      "Superpowered Siblings",
      "Spellcasting",
    ])
      await onBoard(name);
    await audit("vs-board", width);
    await resumeExact();
    checks.push(`${width}: the Vision board passes its audits`);

    // Captain Marvel's Helmet: after a basic attack against her, Energy
    // Channel gains a counter, then 3 energy discard the Helmet.
    data = fixture("cm-helmet");
    await open(width, data.state);
    await page.getByRole("button", { name: /^Attack Deal damage/ }).click();
    await page
      .locator("[role=dialog]")
      .last()
      .getByRole("button", {
        name: "Spend 3 energy · discard Captain Marvel's Helmet",
        exact: true,
      })
      .click();
    assert.equal((await saved()).prompt.kind, "payment");
    for (const name of data.cards)
      await page
        .getByRole("button", {
          name: new RegExp(
            "^" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " ·",
          ),
        })
        .first()
        .click();
    await page
      .getByRole("button", { name: "Confirm payment", exact: true })
      .click();
    s = await settle();
    assert.ok(
      !s.attachments.some((p) => p.id === data.helmet),
      "Captain Marvel's Helmet is discarded",
    );
    assert.equal(s.villain.hp, data.hp - 2, "Peter's 2 ATK");
    assert.equal(
      s.attachments.find((p) => p.id === data.channel).counters,
      1,
      "Energy Channel gains a counter",
    );
    await onBoard("1 energy counter · at 4 she attacks");
    await audit("cm-helmet", width);
    await resumeExact();
    checks.push(
      `${width}: a basic attack charges Energy Channel and strips the Helmet`,
    );

    // Unregistered Super: its Alter-Ego Action discards an identity-specific
    // card from hand.
    data = fixture("cm-unregistered");
    await open(width, data.state);
    await page
      .getByRole("button", {
        name: "Alter-Ego Action · discard an identity-specific card: discard Unregistered Super",
        exact: true,
      })
      .first()
      .click();
    s = await settle();
    assert.ok(
      !s.player.inPlay.some((p) => p.id === data.obligation),
      "Unregistered Super is discarded",
    );
    assert.ok(
      s.player.discard.some((p) => p.id === data.card),
      "Backflip pays for it",
    );
    await audit("cm-unregistered", width);
    await resumeExact();
    checks.push(`${width}: Unregistered Super's Alter-Ego Action`);

    // Captain Marvel's board: Energy Channel with 3 counters, Cosmic Flight,
    // her Helmet, Cape-Killer, Paladin with his pistol, S.H.I.E.L.D. Patrol,
    // Government Contractor and Unregistered Super under Hunting Rebel
    // Heroes.
    data = fixture("cm-board");
    await open(width, data.state);
    for (const name of [
      "Hunting Rebel Heroes",
      "Energy Channel",
      "3 energy counters · at 4 she attacks",
      "Cosmic Flight",
      "Captain Marvel's Helmet",
      "Cape-Killer",
      "Paladin",
      "Paladin's Pistol",
      "S.H.I.E.L.D. Patrol",
      "Government Contractor",
      "Unregistered Super",
    ])
      await onBoard(name);
    await audit("cm-board", width);
    await resumeExact();
    checks.push(`${width}: the Captain Marvel board passes its audits`);

    // The board: Negative Zone Prison with an ally under it, Iron Man's
    // armor, Maria Hill's decoy, a Drafted Wasp and Earth's Mightiest Heroes.
    data = fixture("board");
    await open(width, data.state);
    await page
      .getByText(cwMainNote(data.state), { exact: true })
      .first()
      .waitFor();
    for (const name of [
      "Negative Zone Prison",
      "Mark V Helmet",
      "Arc Reactor",
      "Mark V Armor",
      "Maria Hill",
      "Life Model Decoy",
      "Wasp",
      "Drafted",
      "Earth's Mightiest Heroes",
    ])
      await onBoard(name);
    await audit("board", width);
    await resumeExact();
    checks.push(`${width}: the Civil War board passes its audits`);
  }
  assert.deepEqual(errors, [], "No page errors");
  await writeFile(
    resolve(output, "report.json"),
    JSON.stringify({ checks, audits, layouts }, null, 2),
  );
  console.log(
    `Civil War browser check: ${checks.length} flows, ${audits.length} accessibility audits, ${layouts.length} layout checks.`,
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
