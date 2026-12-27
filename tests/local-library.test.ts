import { describe, it, expect, vi, afterEach } from "vitest";
import {
  createLibraryBackup,
  importLocalFiles,
  missingImageCsv,
  planImageBatch,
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

describe("Single-pack reference files", () => {
  const face = (id: string) => ({
    Name: "Lookout",
    Type: "Support",
    Rules: "<b>Watch</b>",
    Special: "Second line",
    Printings: [{ ArtificialId: id }],
    imageUrl: "https://example.org/ignored",
  });
  it("keeps both sides, the pack title and plain text without external resources", () => {
    const cards = parseLocalPack(
      { Name: "Demo", Cards: [face("X01A"), face("X01B")] },
      new Set(),
    );
    expect(cards.map((c) => c.code)).toEqual(["x01a", "x01b"]);
    expect(cards[0]).toEqual({
      name: "Lookout",
      code: "x01a",
      pack: "Demo",
      type: "Support",
      text: "Watch\nSecond line",
    });
  });
  it("rejects conflicts with installed codes and ambiguous printings", () => {
    expect(() =>
      parseLocalPack([face("Reserved")], new Set(["reserved"])),
    ).toThrow(/Duplicate/);
    expect(() =>
      parseLocalPack([{ ...face("x"), Printings: [{}, {}] }], new Set()),
    ).toThrow(/one printing/);
    expect(() => parseLocalPack([face("X"), face("x")], new Set())).toThrow(
      /Duplicate/,
    );
  });
});

describe("Missing catalog artwork", () => {
  const gaps = [
    { code: "gap01", name: 'One, "Two"', pack: "Ünicode" },
    { code: "gap02", name: "Lookout", subname: "Scout", pack: "Demo" },
    { code: "gap03", name: "Lookout", subname: "Captain", pack: "Demo" },
  ];
  const file = (name: string) =>
    new File([Buffer.from(png, "base64")], name, { type: "image/png" });
  it("exports only the supplied gaps with filenames and escaped CSV fields", async () => {
    const csv = missingImageCsv(gaps.slice(0, 2));
    expect(csv.type).toContain("text/csv");
    expect((await csv.text()).split("\r\n")).toEqual([
      '"Code","Name","Subtitle","Pack","Suggested filename"',
      '"gap01","One, ""Two""","","Ünicode","gap01.jpg"',
      '"gap02","Lookout","Scout","Demo","gap02.jpg"',
      "",
    ]);
  });
  it("matches by code, normalized title and subtitle, without guessing ambiguous or partial names", () => {
    const { matches, skipped } = planImageBatch(
      [
        "GAP02.PNG",
        "one-two.png",
        "Lookout (Captain).png",
        "Lookout.png",
        "One.png",
        "other.png",
      ].map(file),
      gaps,
    );
    expect(matches.map(({ card }) => card.code)).toEqual([
      "gap02",
      "gap01",
      "gap03",
    ]);
    expect(skipped.map(({ file }) => file.name)).toEqual([
      "Lookout.png",
      "One.png",
      "other.png",
    ]);
    expect(skipped[0].reason).toMatch(/Ambiguous/);
  });
  it("skips both conflicting files, empty files and non-image formats", () => {
    const { matches, skipped } = planImageBatch(
      [
        file("gap01.png"),
        file("one-two.png"),
        new File([], "gap02.png"),
        file("gap03.svg"),
      ],
      gaps,
    );
    expect(matches).toEqual([]);
    expect(skipped).toHaveLength(4);
    expect(
      skipped.filter(({ reason }) => /Multiple files/.test(reason)),
    ).toHaveLength(2);
  });
  it("reports the failed filename and stops before attempting storage", async () => {
    vi.stubGlobal("createImageBitmap", async () => ({ close: vi.fn() }));
    const codes = new Set(gaps.map((g) => g.code));
    await expect(
      importLocalFiles(
        [
          file("gap01.png"),
          new File(["bad"], "gap02.png", { type: "image/png" }),
        ],
        codes,
        codes,
      ),
    ).rejects.toThrow(/gap02.png.*No files were saved/);
  });
});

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
