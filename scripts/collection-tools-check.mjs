import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const out = "output/collection-tools";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 840 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const capture = async (name, locator) => {
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    name + " document overflow",
  );
  assert.ok(
    await locator.evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
    name + " overflow",
  );
  await locator.screenshot({ path: out + "/" + name + ".png" });
};
async function audit() {
  const violations = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      })
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  assert.deepEqual(violations, []);
}
const button = (name) => page.getByRole("button", { name, exact: true });
try {
  page.setDefaultTimeout(15000);
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174/", {
    timeout: 90000,
  });
  await page.addScriptTag({
    path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  });
  for (const hero of ["Hercules", "Elektra"]) {
    await page
      .getByRole("button", { name: /All heroes & starter decks/ })
      .click();
    await page.getByLabel("Search heroes and products").fill(hero);
    await page.locator(".catalog-hero-row").first().click();
    await button("Choose " + hero + " for mission").click();
    const state = await page.evaluate(() =>
      JSON.parse(window.render_game_to_text()),
    );
    assert.equal(state.selectedHero, hero);
    assert.equal(state.team[0].deckOrigin, "source");
    assert.equal(state.team[0].deckCards.length, 40);
  }
  await button("Card library").click();
  const search = page.getByRole("textbox", { name: "Search cards" });
  const filter = page.getByLabel("Filter rules support");
  await filter.selectOption("text");
  const faces = page.locator(".collection-card img");
  assert.equal(await faces.count(), 23);
  assert.deepEqual(
    await faces.evaluateAll(async (nodes) => {
      const errors = [];
      for (const image of nodes) {
        await image.decode();
        const raw = decodeURIComponent(image.getAttribute("src").split(",")[1]);
        const svg = new DOMParser().parseFromString(
          raw,
          "image/svg+xml",
        ).documentElement;
        if (
          !raw.includes("TEXT ONLY") ||
          svg.querySelector("parsererror") ||
          svg.localName !== "svg"
        )
          errors.push(image.alt);
        const copy = document.importNode(svg, true);
        copy.style.cssText =
          "position:fixed;inset:0;opacity:0;pointer-events:none";
        document.body.appendChild(copy);
        for (const el of copy.querySelectorAll("text")) {
          const box = el.getBBox();
          if (
            box.x < 0 ||
            box.y < 0 ||
            box.x + box.width > copy.viewBox.baseVal.width ||
            box.y + box.height > copy.viewBox.baseVal.height
          )
            errors.push(image.alt + " clipped " + el.textContent);
        }
        copy.remove();
      }
      return errors;
    }),
    [],
  );
  await search.fill("6303");
  await capture("text-only", page.locator(".collection-grid"));
  await button("Compare Moon Knight #63039").click();
  await button("Find second card").click();
  assert.ok(await search.evaluate((e) => e === document.activeElement));
  await search.fill("063NOTFOUND");
  await button("Remove Moon Knight #63039 from comparison").waitFor();
  await filter.selectOption("all");
  await search.fill("01002");
  await button("Compare Black Cat #01002").click();
  await capture("tray", page.locator(".compare-tray"));
  await button("Compare cards").click();
  const dialog = page.getByRole("dialog", { name: "Compare cards" });
  await dialog.waitFor();
  const rows = dialog.locator("tbody tr");
  const before = await rows.count();
  await capture("desktop", dialog);
  await audit();
  await page.getByLabel("Differences only").check();
  assert.ok((await rows.count()) < before && (await rows.count()) > 0);
  await button("Inspect Moon Knight #63039").click();
  await page.getByRole("dialog", { name: "Moon Knight" }).waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor();
  assert.ok(await page.getByLabel("Differences only").isChecked());
  await page.setViewportSize({ width: 320, height: 710 });
  await capture("mobile", dialog);
  await audit();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await search.inputValue(), "01002");
  await capture("phone-tray", page.locator(".compare-tray"));
  await audit();
  await button("Remove Moon Knight #63039 from comparison").click();
  await button("Compare Black Cat #01002").click();
  await page.locator(".compare-tray").waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log(
    "Starter decks, all 23 text views, cross-filter comparison, details, keyboard return, desktop and mobile passed.",
  );
} catch (err) {
  await page.screenshot({ path: out + "/error.png" });
  console.error(errors);
  throw err;
} finally {
  await browser.close();
}
