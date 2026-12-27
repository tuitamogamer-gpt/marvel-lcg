import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const base = process.env.BASE_URL || "http://127.0.0.1:5174";
const root = "output/local-library";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const open = async () => {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 850 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  await page.goto(base, { timeout: 90000, waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: /Card library/i })
    .first()
    .click({ timeout: 60000 });
  await page.locator(".local-library>summary").click();
  return page;
};
const pack = (cards) => ({
  name: "pack.json",
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(cards)),
});
const pixel = {
  name: "arbitrary-name.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  ),
};
const demo = {
  name: "Example card",
  code: "custom01",
  text: "Private test entry.",
};
const button = (page, name) => page.getByRole("button", { name, exact: true });
const load = (page) => page.getByLabel("Import local cards or artwork");
const restore = (page) => page.getByLabel("Choose a card library backup");
const message = (page, text) => page.getByText(text, { exact: true }).waitFor();
const capture = async (page, width, name) => {
  await page.setViewportSize({ width, height: 800 });
  const section = page.locator(".local-library");
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await section.evaluate((e) =>
      [e, ...e.querySelectorAll("div,ul,li")]
        .filter((node) => node.scrollWidth > node.clientWidth + 1)
        .map((node) => node.className)
        .join(","),
    ),
    "",
  );
  await section.screenshot({ path: root + "/" + name + ".png" });
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
    });
  assert.deepEqual(
    await page.evaluate(async () =>
      (
        await window.axe.run(".local-library", {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ),
    [],
  );
};
try {
  const src = await open();
  await src.locator(".missing-images > summary").click();
  await message(src, "Elektra (13) · Iron Fist (10)");
  const query = src.getByLabel("Search missing images");
  await query.fill("iron fist");
  assert.equal(await src.locator(".local-gaps li").count(), 10);
  await query.fill("63022");
  assert.equal(await src.locator(".local-gaps li").count(), 1);
  await button(src, "Copy code 63022").click();
  await message(src, "Copied 63022.");
  assert.equal(
    await src.evaluate(() => navigator.clipboard.readText()),
    "63022",
  );
  await query.fill("");
  await capture(src, 1280, "missing");
  await capture(src, 320, "phone");
  await src.getByLabel("Choose image for 63022").setInputFiles(pixel);
  await message(src, "Imported 1 card face.");
  assert.equal(await src.locator(".local-gaps li").count(), 22);
  await message(src, "Elektra (12) · Iron Fist (10)");
  const csvEvent = src.waitForEvent("download");
  await button(src, "Download list (CSV)").click();
  const csv = await csvEvent;
  assert.match(csv.suggestedFilename(), /\.csv$/);
  const text = await readFile(await csv.path(), "utf8");
  assert.equal(text.trim().split("\r\n").length, 23);
  assert.ok(!text.includes("63022"));
  assert.ok(
    text.includes('"64023","Punch, Reverse Punch","","Iron Fist","64023.jpg"'),
  );
  await load(src).setInputFiles([
    pack([demo]),
    { ...pixel, name: "CUSTOM01.PNG" },
  ]);
  await message(src, "Imported 1 card face.");
  await src.getByText(/Example card · custom01/).click();
  await message(src, "Private test entry.");
  await src.getByLabel("Search my cards").fill("Example");
  const event = src.waitForEvent("download");
  await button(src, "Export backup").click();
  const download = await event;
  const backup = JSON.parse(await readFile(await download.path(), "utf8"));
  assert.equal(backup.entries.length, 2);
  assert.ok(
    backup.entries.every(
      (e) => e.image.data === pixel.buffer.toString("base64"),
    ),
  );
  const dest = await open();
  await load(dest).setInputFiles(pack([demo]));
  await message(dest, "Imported 1 card face.");
  const bad = structuredClone(backup);
  bad.entries[1].image.data = "aGVsbG8=";
  await restore(dest).setInputFiles(pack(bad));
  await dest.locator(".local-library [role=alert]").waitFor();
  assert.equal(await dest.locator(".private-faces details").count(), 1);
  await restore(dest).setInputFiles(pack(backup));
  await message(dest, "Restored 2 entries.");
  assert.equal(
    await dest.locator(".private-faces img[src^='blob:']").count(),
    2,
  );
  await dest.reload();
  await dest
    .getByRole("button", { name: /Card library/i })
    .first()
    .click();
  await dest.locator(".local-library>summary").click();
  await dest.getByText(/Example card · custom01/).click();
  await message(dest, "Private test entry.");
  await restore(dest).setInputFiles(pack(backup));
  await message(dest, "Restored 0 entries. Kept 2 existing (63022, custom01).");
  await capture(dest, 390, "restored");
  await load(dest).setInputFiles(pack([{ ...demo, code: "new" }, demo]));
  await dest.locator(".local-library [role=alert]").waitFor();
  assert.equal(await dest.locator(".private-faces details").count(), 2);
  dest.on("dialog", (d) => d.accept());
  await button(dest, "Remove local entry").click();
  await message(dest, "Removed custom01.");
  await load(dest).setInputFiles(pack([{ ...demo, name: "Another one" }]));
  await message(dest, "Imported 1 card face.");
  await restore(dest).setInputFiles(pack(backup));
  await message(dest, "Restored 0 entries. Kept 2 existing (63022, custom01).");
  assert.equal(await dest.locator(".private-faces img").count(), 1);
  await dest.getByText(/Another one · custom01/).waitFor();
  await dest.locator(".missing-images > summary").click();
  const batch = dest.getByLabel("Choose missing card images");
  const choose = (...names) => names.map((name) => ({ ...pixel, name }));
  await batch.setInputFiles(
    choose("63028.png", "conditioned-by-the-hand.png", "Stone.png", "Aka.png"),
  );
  await message(dest, "1 matched · 3 skipped");
  assert.equal(await dest.locator(".local-skipped").count(), 3);
  await button(dest, "Cancel").click();
  assert.equal(await dest.locator(".local-batch").count(), 0);
  await batch.setInputFiles([
    ...choose("63028.png"),
    { ...pixel, name: "63029.png", buffer: Buffer.from("bad") },
  ]);
  await button(dest, "Save 2 images").click();
  await dest.getByText(/63029.png.*No files were saved/).waitFor();
  await message(dest, "Elektra (12) · Iron Fist (10)");
  const remaining = await dest.locator(".local-gaps code").allTextContents();
  await batch.setInputFiles(
    choose(
      ...remaining.map((code) =>
        code === "64023" ? "punch-reverse-punch.png" : code + ".png",
      ),
    ),
  );
  await message(dest, "22 matched · 0 skipped");
  assert.equal(await dest.locator(".local-library [role=alert]").count(), 0);
  await capture(dest, 320, "batch-review");
  await button(dest, "Save 22 images").click();
  await message(
    dest,
    "All missing catalog images have been added on this device.",
  );
  assert.equal(
    await dest.locator(".private-faces img[src^='blob:']").count(),
    23,
  );
  await load(dest).setInputFiles(
    pack({
      Name: "Demo",
      Cards: ["A", "B"].map((side) => ({
        Name: "Example " + side,
        Type: "Reminder",
        Rules: "Reading side " + side + ".",
        Printings: [{ ArtificialId: "Demo04" + side }],
      })),
    }),
  );
  await message(dest, "Imported 2 card faces.");
  await dest.getByText(/Example B · demo04b/).click();
  await message(dest, "Reading side B.");
  assert.deepEqual(errors, []);
  console.log(
    "Image search, CSV, batch review and upload, backup, additive restore, rollback, reload, mobile and accessibility passed.",
  );
} finally {
  await browser.close();
}
