import { describe, it, expect, vi, afterEach } from "vitest";
import {
  createLibraryBackup,
  readLibraryBackup,
  parseLocalPack,
} from "../src/local-library";

const [card] = parseLocalPack(
  [
    {
      name: "Ünicode",
      code: "f-a_01",
      pack_code: "Čudo",
      type_code: "Reminder",
      text: "<b>First</b><br>Second",
    },
  ],
  new Set(),
);
const entry = { code: card.code, card };
const png =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const data = (entries: unknown[], version = 1) =>
  new Blob([
    JSON.stringify({ format: "champions.private-library", version, entries }),
  ]);
const read = (blob: Blob) =>
  readLibraryBackup(blob, new Set(["reserved", "gap"]), new Set(["gap"]));
afterEach(() => vi.unstubAllGlobals());

describe("Local card backups", () => {
  it("preserves Unicode, line breaks and image bytes for private and image-only entries", async () => {
    const close = vi.fn();
    vi.stubGlobal("createImageBitmap", async () => ({ close }));
    const image = new Blob([Buffer.from(png, "base64")], { type: "image/png" });
    const parts = await createLibraryBackup([
      { ...entry, image },
      { code: "gap", image },
    ]);
    expect(parts).toHaveLength(1);
    const rows = await read(parts[0]);
    expect(rows.map((r) => r.card)).toEqual([card, undefined]);
    expect(rows[0].card?.text).toBe("First\nSecond");
    for (const r of rows)
      expect(await r.image!.arrayBuffer()).toEqual(await image.arrayBuffer());
    expect(close).toHaveBeenCalledTimes(2);
  });
  it("rejects an empty or unsupported backup and duplicate or reserved codes", async () => {
    await expect(createLibraryBackup([])).rejects.toThrow();
    await expect(read(data([]))).rejects.toThrow();
    await expect(read(data([entry], 2))).rejects.toThrow();
    await expect(read(data([entry, entry]))).rejects.toThrow(/Duplicate/);
    for (const code of ["reserved", "gap"])
      await expect(
        read(data([{ code, card: { ...card, code } }])),
      ).rejects.toThrow(/built-in/);
  });
  it("rejects invalid or mismatched text, extra fields and orphaned artwork", async () => {
    for (const record of [
      { ...entry, code: "bad/path" },
      { ...entry, card: { ...card, code: "other" } },
      { ...entry, card: { ...card, text: "x".repeat(10001) } },
      { ...entry, card: { ...card, text: 4 } },
      { ...entry, card: { ...card, name: " " } },
      { ...entry, externalURL: "invalid" },
      { code: "gap" },
      { code: "reserved", image: { type: "image/png", data: png } },
      { code: "orphan", image: { type: "image/png", data: png } },
    ])
      await expect(read(data([record]))).rejects.toThrow();
  });
  it("checks image type, bytes, base64 and decoding before a restore", async () => {
    const decode = vi.fn().mockRejectedValue(new Error());
    vi.stubGlobal("createImageBitmap", decode);
    for (const image of [
      { type: "image/png", data: "not base64" },
      { type: "image/jpeg", data: png },
      { type: "image/png", data: btoa("<svg/>") },
      { type: "image/svg+xml", data: png },
      { type: "image/png", data: png },
    ])
      await expect(read(data([{ ...entry, image }]))).rejects.toThrow(/image/i);
    expect(decode).toHaveBeenCalledTimes(1);
  });
});
