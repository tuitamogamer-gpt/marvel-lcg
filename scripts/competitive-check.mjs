import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
// Civil War's competitive mode in the production build: the match setup, the
// hotseat handoff between the teams, both mulligans and the enemy team's
// setup choices, the match banner and the other game area's summary, a full
// round (both hero phases, then both villain phases), and resuming the saved
// match after a reload.
const output = process.env.OUTPUT_DIR || "output/competitive/browser";
const url = process.env.BASE_URL || "http://127.0.0.1:4173";
await mkdir(output, { recursive: true });
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  reducedMotion: "reduce",
});
const errors = [],
  checks = [],
  audits = [],
  layouts = [],
  handoffs = [];
page.on("pageerror", (e) => errors.push(e.message));
const saved = () =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem("champions.competitive.v1")),
  );
async function audit(name) {
  await page.evaluate(axe);
  const result = await page.evaluate(() =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    }),
  );
  const violations = result.violations.map(({ id, nodes }) => ({
    id,
    nodes: nodes.map(({ target, failureSummary }) => ({
      target,
      failureSummary,
    })),
  }));
  audits.push({ name, violations });
  assert.deepEqual(violations, [], name);
  const fit = await page.evaluate(() => ({
    width: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  layouts.push({ name, ...fit });
  assert.ok(fit.content <= fit.width + 1, `${name}: overflow`);
}
async function widths(name) {
  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await audit(`${name}-${width}`);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
}
/** Pass the device, keep the opening hands and answer the setup prompts
 * until a team's hero phase is playable. */
async function settle() {
  for (let i = 0; i < 60; i++) {
    const ready = page.getByRole("button", { name: /team is ready$/ });
    if (await ready.count()) {
      handoffs.push(await ready.textContent());
      await ready.click();
      continue;
    }
    const keep = page.getByRole("button", { name: "Keep hand & begin" });
    if (await keep.count()) {
      await keep.click();
      continue;
    }
    const proceed = page.locator("[role=dialog] [data-proceed]");
    if (await proceed.count()) {
      await proceed.last().click();
      continue;
    }
    const option = page.locator(".decision-option");
    if (await option.count()) {
      await option.first().click();
      continue;
    }
    const end = page.getByRole("button", { name: /End hero (phase|turn)/ });
    if ((await end.count()) && (await end.first().isEnabled())) return;
    await page.waitForTimeout(100);
  }
  throw Error("The match never reached a playable hero phase.");
}
try {
  await page.goto(url);
  // Keep a separate solo save in this browser. Inspecting a match card
  // must use the active team's hand even when the solo seat has the same ID.
  const soloSave = () =>
    page.evaluate(() => localStorage.getItem("champions.save.v1"));
  await page.locator("#mission-seed").fill("41");
  await page.getByRole("button", { name: "Play now", exact: true }).click();
  await settle();
  const solo = await soloSave();
  assert.ok(solo);
  await page.reload();
  // The setup: each team's leader, schemes, modular sets and heroes.
  await page
    .getByRole("button", { name: "Competitive match (Civil War)" })
    .click();
  await page
    .getByRole("heading", { name: "Competitive match", exact: true })
    .waitFor();
  for (const label of [
    "Registration leader",
    "Resistance leader",
    "Registration stage 1 main scheme",
    "Resistance stage 2 main scheme",
    "Registration modular set 1",
    "Resistance player 1 hero",
  ])
    assert.equal(await page.getByLabel(label, { exact: true }).count(), 1);
  await page
    .getByLabel("Registration leader", { exact: true })
    .selectOption("cw_she_hulk");
  // An identity cannot share a title with its own leader.
  await page
    .getByLabel("Registration player 1 hero", { exact: true })
    .evaluate((select) =>
      [...select.options].every((o) => o.textContent !== "She-Hulk"),
    )
    .then((ok) => assert.ok(ok));
  await widths("competitive-setup");
  // Seed 101 gives Registration a playable Surveillance Team.
  await page.evaluate(() => {
    window.originalRandom = Math.random;
    Math.random = () => 101 / 0xffffffff;
  });
  await page
    .getByRole("button", { name: "Start competitive match", exact: true })
    .click();
  await page.evaluate(() => {
    Math.random = window.originalRandom;
    delete window.originalRandom;
  });
  let m = await saved();
  assert.equal(m.teams[0].leader, "cw_she_hulk");
  assert.equal(m.teams[1].leader, "cw_captain_america");
  assert.equal(m.areas[0].villainId, "cw_captain_america");
  assert.equal(m.areas[1].villainId, "cw_she_hulk");
  await page
    .getByRole("button", { name: "Registration team is ready" })
    .waitFor();
  await widths("competitive-handoff");
  checks.push(
    "The setup builds both teams (She-Hulk's Registration team against Captain America's Resistance team, without a She-Hulk identity for her team) and hides the board until the Registration team takes the device.",
  );

  // Both mulligans, with the handoff between the teams, then the
  // Registration hero phase.
  await settle();
  m = await saved();
  assert.deepEqual(m.step, { team: 0, phase: "hero" });
  assert.ok(handoffs.some((h) => /Resistance team is ready/.test(h)));
  await page.getByText(/Round 1 · Registration hero phase/).waitFor();
  await widths("competitive-registration-hero");
  await page
    .locator('.hand-card.playable[aria-label="Inspect Surveillance Team"]')
    .click();
  await page.getByRole("button", { name: "Play card", exact: true }).click();
  await page.locator(".payment-modal").waitFor();
  assert.equal((await saved()).areas[0].prompt.kind, "payment");
  assert.equal(await soloSave(), solo);
  await page.keyboard.press("Escape");
  await page.locator(".payment-modal").waitFor({ state: "hidden" });
  assert.equal((await saved()).areas[0].prompt, m.areas[0].prompt);
  checks.push(
    "Playing a card from inspection opens payment for the active team and leaves the solo save untouched.",
  );
  await page.getByRole("button", { name: "View the other game area" }).click();
  await page.getByRole("region", { name: "Resistance game area" }).waitFor();
  await widths("competitive-other-area");
  await page.screenshot({ path: `${output}/other-area.png` });
  await page
    .getByRole("button", { name: "Back to the active game area" })
    .click();
  checks.push(
    "After both mulligans and the handoffs, the Registration hero phase is playable; the match banner names it, and the other game area shows without its hands.",
  );

  // A full round: the Resistance hero phase, then both villain phases.
  const endPhase = async () => {
    await page
      .getByRole("button", { name: /End hero (phase|turn)/ })
      .first()
      .click();
    const dialog = page.getByRole("dialog");
    const confirm = dialog.getByRole("button", { name: "End hero phase" });
    if (await confirm.count()) {
      const discard = await dialog.getByText(/discard at least (\d+)/).count();
      if (discard) {
        const cards = dialog.locator(".selection-card");
        const need = Number(
          (await dialog.getByText(/discard at least \d+/).textContent()).match(
            /\d+/,
          )[0],
        );
        for (let i = 0; i < need; i++) await cards.nth(i).click();
      }
      await confirm.click();
    }
  };
  await endPhase();
  await settle();
  m = await saved();
  assert.deepEqual(m.step, { team: 1, phase: "hero" });
  await page.getByText(/Round 1 · Resistance hero phase/).waitFor();
  await widths("competitive-resistance-hero");
  checks.push(
    "Ending the Registration hero phase hands the device to the Resistance team for its hero phase.",
  );
  await endPhase();
  await settle();
  m = await saved();
  assert.equal(m.round, 2);
  assert.deepEqual(m.step, { team: 0, phase: "hero" });
  assert.equal(m.areas[0].round, 2);
  assert.equal(m.areas[1].round, 2);
  await page.getByText(/Round 2 · Registration hero phase/).waitFor();
  checks.push(
    "Ending the Resistance hero phase plays both villain phases, Registration first, and round 2 begins with the Registration hero phase.",
  );

  // The match is saved: it resumes from the lobby after a reload.
  await page.reload();
  await page.getByRole("button", { name: /Resume match/ }).click();
  await settle();
  await page.getByText(/Round 2 · Registration hero phase/).waitFor();
  checks.push("After a reload, the lobby resumes the saved match.");
  assert.deepEqual(errors, []);
  await writeFile(
    `${output}/report.json`,
    JSON.stringify({ checks, audits, layouts, errors, handoffs }, null, 2),
  );
  console.log(
    JSON.stringify({
      flows: checks.length,
      audits: audits.length,
      layouts: layouts.length,
      errors: errors.length,
    }),
  );
} catch (e) {
  await writeFile(
    `${output}/failure-state.json`,
    JSON.stringify(await saved().catch(() => null), null, 1),
  );
  await page.screenshot({ path: `${output}/failure.png`, fullPage: true });
  await writeFile(
    `${output}/failure.txt`,
    String(e) + "\n" + (await page.locator("body").innerText()),
  );
  throw e;
} finally {
  await browser.close();
}
