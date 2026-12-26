import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const search = page.getByRole("textbox", { name: "Search cards" });
const favorites = page.locator(".collection-favorites");
const stars = page.locator(".collection-star");
const sort = page.getByLabel("Sort cards");
const jump = page.getByLabel("Card page", { exact: true }).first();
const cards = page.locator(".collection-card > strong");
const open = () => page.getByRole("button", { name: "Card library" }).click();

try {
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174");
  await open();
  await jump.selectOption({ label: "3" });
  assert.equal(
    await page.getByLabel("Card page", { exact: true }).last().inputValue(),
    "2",
  );
  await search.fill("spiderman");
  assert.equal(await cards.first().textContent(), "Spider-Man");
  await search.fill("#01005");
  await search.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /Swinging Web Kick/i);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await search.inputValue(), "#01005");
  await stars.first().click();
  await search.press("Escape");
  assert.equal(await search.inputValue(), "");
  await stars.first().click();
  await page.reload();
  await open();
  await favorites.click();
  assert.equal(await cards.count(), 2);
  await sort.selectOption("cost");
  assert.deepEqual(await cards.allTextContents(), [
    "Swinging Web Kick",
    "Spider-Man",
  ]);
  await sort.selectOption("name");
  assert.deepEqual(await cards.allTextContents(), [
    "Spider-Man",
    "Swinging Web Kick",
  ]);
  await stars.first().click();
  assert.equal(await cards.count(), 1);
  await stars.first().click();
  await page.getByRole("heading", { name: "No favorites yet" }).waitFor();
  await page.locator(".collection-favorites:focus").waitFor();

  // Seed one extra favorite to exercise deleting the last page.
  await favorites.click();
  await sort.selectOption("default");
  const codes = () =>
    page
      .locator(".collection-card [data-card-preview]")
      .evaluateAll((faces) => faces.map((face) => face.dataset.cardPreview));
  const first = await codes();
  await jump.selectOption({ label: "2" });
  await page.evaluate(
    (ids) =>
      localStorage.setItem("champions.card-favorites.v1", JSON.stringify(ids)),
    [...first, (await codes())[0]],
  );
  await page.reload();
  await open();
  await favorites.click();
  await jump.selectOption({ label: "2" });
  assert.equal(await cards.count(), 1);
  await stars.first().click();
  assert.deepEqual(await codes(), first);
  assert.deepEqual(errors, []);
  console.log(
    "Card library search, keyboard inspection, sorting, favorites and pagination passed.",
  );
} finally {
  await browser.close();
}
