import { searchText } from "./search.js";

export type PrivateFace = {
  code: string;
  name: string;
  pack: string;
  type: string;
  text: string;
};
export type LibraryEntry = { code: string; card?: PrivateFace; image?: Blob };
const libraryName = "champions.private-library";
const codePattern = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const maxImageBytes = 5 * 1024 ** 2;
const maxPartBytes = 150 * 1024 ** 2;
const maxPartEntries = 20_000;
let snapshot: LibraryEntry[] = [];
const urls = new Map<string, string>();
const listeners = new Set<() => void>();
export function privateArt(code: string) {
  return urls.get(code);
}
export const localCards = () => snapshot;
export function listenForCards(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export type MissingImage = {
  code: string;
  name: string;
  subname?: string;
  pack: string;
};

export function missingImageCsv(missing: MissingImage[]) {
  const rows = [
    ["Code", "Name", "Subtitle", "Pack", "Suggested filename"],
    ...missing.map(({ code, name, subname, pack }) => [
      code,
      name,
      subname || "",
      pack,
      code + ".jpg",
    ]),
  ];
  const csv = rows
    .map((row) =>
      row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  return new Blob(["\uFEFF", csv, "\r\n"], { type: "text/csv;charset=utf-8" });
}

// Only offer exact matches from the current gaps. If two files would fill
// the same gap, neither wins by file-picker order.
export function planImageBatch(files: File[], missing: MissingImage[]) {
  const names = new Map<string, Set<MissingImage>>();
  for (const card of missing) {
    const full = [card.name, card.subname].filter(Boolean).join(" ");
    for (const title of [card.name, full]) {
      const key = searchText(title);
      if (!key) continue;
      if (!names.has(key)) names.set(key, new Set());
      names.get(key)!.add(card);
    }
  }
  const pending = new Map<MissingImage, File[]>();
  const skipped: { file: File; reason: string }[] = [];
  for (const file of files) {
    const base = /^(.+)\.(webp|png|jpe?g)$/i.exec(file.name)?.[1];
    if (!base || !file.size || file.size > maxImageBytes) {
      skipped.push({ file, reason: "Use a JPEG, PNG or WebP up to 5 MB." });
      continue;
    }
    const byCode = missing.find((c) => c.code === base.toLowerCase());
    const byName = names.get(searchText(base));
    const card = byCode || (byName?.size === 1 && [...byName][0]);
    if (!card) {
      skipped.push({
        file,
        reason: byName
          ? "Ambiguous name. Use the card code."
          : "No matching missing image.",
      });
      continue;
    }
    if (!pending.has(card)) pending.set(card, []);
    pending.get(card)!.push(file);
  }
  const matches: { file: File; card: MissingImage }[] = [];
  for (const [card, candidates] of pending) {
    if (candidates.length === 1) matches.push({ file: candidates[0], card });
    else
      for (const file of candidates)
        skipped.push({
          file,
          reason: "Multiple files for " + card.code + ". Choose one.",
        });
  }
  return { matches, skipped };
}

export function parseLocalPack(
  data: unknown,
  known: Set<string>,
): PrivateFace[] {
  const obj = data as {
    cards?: unknown;
    name?: unknown;
    Cards?: unknown;
    Name?: unknown;
  };
  const cards = Array.isArray(data) ? data : (obj?.cards ?? obj?.Cards);
  if (!Array.isArray(cards) || !cards.length || cards.length > 500)
    throw Error("Choose a JSON array of 1 to 500 card faces.");
  const seen = new Set<string>();
  const str = (v: unknown, limit = 170) =>
    typeof v === "string" ? v.trim().slice(0, limit) : "";
  return cards.map((c, i) => {
    // A single-pack export can store the face code on its printing.
    // Never guess which printing the owner meant to import.
    const printings = c?.Printings;
    const nested = !c?.code && Array.isArray(printings);
    if (nested && printings.length !== 1)
      throw Error(
        "Row " + (i + 1) + " needs one printing or an explicit code.",
      );
    const code = str(
      nested ? printings[0]?.ArtificialId : c?.code,
    ).toLowerCase();
    const name = str(c?.name) || str(c?.Name);
    if (!codePattern.test(code) || !name)
      throw Error("Row " + (i + 1) + " needs a valid code and name.");
    if (known.has(code) || seen.has(code))
      throw Error("Duplicate or built-in code " + code + ".");
    seen.add(code);
    return {
      code,
      name,
      pack: str(c.pack_code) || str(obj?.name) || str(obj?.Name) || "My pack",
      type: str(c.type_code) || str(c.Type) || "Card",
      text: (
        str(c.text, 10000) ||
        [str(c.Rules, 10000), str(c.Special, 10000)]
          .filter(Boolean)
          .join("\n")
          .slice(0, 10000)
      )
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, ""),
    };
  });
}

function connect(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(libraryName, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("cards", { keyPath: "code" });
    request.onerror = () => reject(Error("Device storage unavailable."));
    request.onsuccess = () => resolve(request.result);
  });
}

async function transaction<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore, fail: (message: string) => void) => () => T,
) {
  const db = await connect();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction("cards", mode);
      let reason = "Could not save. Check available browser storage.";
      const result = work(tx.objectStore("cards"), (message) => {
        reason = message;
        tx.abort();
      });
      tx.oncomplete = () => resolve(result());
      tx.onabort = () => reject(Error(reason));
    });
  } finally {
    db.close();
  }
}
function readLibrary(): Promise<LibraryEntry[]> {
  return transaction("readonly", (store) => {
    const req = store.getAll();
    return () => req.result;
  });
}
export async function refreshLibrary() {
  const rows = await readLibrary();
  for (const url of urls.values()) URL.revokeObjectURL(url);
  urls.clear();
  for (const row of rows)
    if (row.image) urls.set(row.code, URL.createObjectURL(row.image));
  snapshot = rows;
  for (const cb of listeners) cb();
}

async function checkImage(image: Blob) {
  if (!image.size || image.size > maxImageBytes)
    throw Error("Select JPEG, PNG or WebP files up to 5 MB each.");
  const header = new Uint8Array(await image.slice(0, 12).arrayBuffer());
  const starts = (...signature: number[]) =>
    signature.every((byte, i) => byte === header[i]);
  const valid =
    (image.type === "image/jpeg" && starts(255, 216, 255)) ||
    (image.type === "image/png" && starts(137, 80, 78, 71, 13, 10, 26, 10)) ||
    (image.type === "image/webp" &&
      starts(82, 73, 70, 70) &&
      String.fromCharCode(...header.slice(8)) === "WEBP");
  if (!valid) throw Error("Choose a valid JPEG, PNG or WebP image.");
  try {
    const bitmap = await createImageBitmap(image);
    bitmap.close();
  } catch {
    throw Error("That image could not be decoded.");
  }
}

// Look up each code inside the write transaction. A second tab may have
// changed the library while the user was selecting or decoding files.
async function saveEntries(
  rows: LibraryEntry[],
  missing: Set<string>,
  restoring: boolean,
) {
  const result = await transaction("readwrite", (store, fail) => {
    let saved = 0;
    const skipped: string[] = [];
    for (const row of rows) {
      const req = store.get(row.code);
      req.onsuccess = () => {
        const old: LibraryEntry | undefined = req.result;
        if (!old && !row.card && !missing.has(row.code)) {
          fail("No missing artwork or private card matches " + row.code + ".");
          return;
        }
        if (!old) store.add(row);
        else if (restoring) {
          // A newer backup can supply artwork for a previously text-only
          // entry, but never attach it to a different card with the same ID.
          if (
            old.image ||
            !row.image ||
            !old.card ||
            !row.card ||
            old.card.name !== row.card.name ||
            old.card.pack !== row.card.pack ||
            old.card.type !== row.card.type ||
            old.card.text !== row.card.text
          ) {
            skipped.push(row.code);
            return;
          }
          store.put({ ...old, image: row.image });
        } else if (row.card || old.image) {
          fail(
            "Already imported " + row.code + ". Remove the old entry first.",
          );
          return;
        } else {
          store.put({ ...old, image: row.image });
        }
        saved++;
      };
    }
    return () => ({ saved, skipped });
  });
  await refreshLibrary();
  return result;
}

export async function importLocalFiles(
  files: File[],
  builtIn: Set<string>,
  missing: Set<string>,
) {
  if (
    !files.length ||
    files.length > 500 ||
    files.reduce((n, file) => n + file.size, 0) > 100 * 1024 ** 2
  )
    throw Error("Choose up to 500 files and 100 MB at once.");
  const rows = new Map<string, LibraryEntry>();
  for (const f of files.filter((f) => /\.json$/i.test(f.name))) {
    if (f.size > 4 * 1024 ** 2) throw Error("Pack JSON must be under 4 MB.");
    const data = JSON.parse(await f.text());
    if (data?.format === libraryName)
      throw Error("Use Restore backup to open this file.");
    const pack = parseLocalPack(data, builtIn);
    for (const card of pack) {
      if (rows.has(card.code))
        throw Error("Duplicate code " + card.code + " in the selected packs.");
      rows.set(card.code, { code: card.code, card });
    }
  }
  for (const f of files.filter((f) => !/\.json$/i.test(f.name))) {
    const code = /^([a-z0-9][a-z0-9_-]{0,39})\.(webp|png|jpe?g)$/i
      .exec(f.name)?.[1]
      ?.toLowerCase();
    if (!code || (builtIn.has(code) && !missing.has(code)))
      throw Error("No missing artwork or private card matches " + f.name + ".");
    if (rows.get(code)?.image)
      throw Error("An image already exists for " + code + ".");
    try {
      await checkImage(f);
    } catch (error) {
      throw Error(
        f.name +
          " — " +
          (error instanceof Error ? error.message : "Invalid image.") +
          " No files were saved.",
      );
    }
    rows.set(code, { ...rows.get(code), code, image: f });
  }
  // All files must validate before the single atomic write.
  return (await saveEntries([...rows.values()], missing, false)).saved;
}
export async function removeLocalFile(code: string) {
  await transaction("readwrite", (store) => {
    store.delete(code);
    return () => undefined;
  });
  await refreshLibrary();
}

async function backupImage(image: Blob) {
  const bytes = new Uint8Array(await image.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return { type: image.type, data: btoa(binary) };
}

// Keep one card and its artwork together. Large collections split into
// independently restorable JSON files instead of one enormous JS string.
export async function createLibraryBackup(rows: LibraryEntry[]) {
  if (!rows.length) throw Error("There are no card files to export.");
  const parts: Blob[] = [];
  const prefix = '{"format":"' + libraryName + '","version":1,"entries":[';
  let chunks: BlobPart[] = [];
  let size = prefix.length + 2;
  const finish = () => {
    parts.push(
      new Blob([prefix, ...chunks, "]}"], { type: "application/json" }),
    );
    chunks = [];
    size = prefix.length + 2;
  };
  for (const { code, card, image } of rows) {
    const entry = new Blob([
      JSON.stringify({
        code,
        card,
        image: image ? await backupImage(image) : undefined,
      }),
    ]);
    if (
      chunks.length &&
      (size + entry.size + 1 > maxPartBytes ||
        chunks.length >= 2 * maxPartEntries - 1)
    )
      finish();
    if (chunks.length) {
      chunks.push(",");
      size++;
    }
    chunks.push(entry);
    size += entry.size;
  }
  finish();
  return parts;
}

export async function exportLocalFiles() {
  return createLibraryBackup(await readLibrary());
}

function objectWithKeys(
  value: unknown,
  keys: string[],
): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => keys.includes(key))
  );
}
function validLabel(value: unknown): value is string {
  return typeof value === "string" && !!value.trim() && value.length <= 170;
}

async function restoreImage(value: unknown) {
  if (
    !objectWithKeys(value, ["type", "data"]) ||
    typeof value.type !== "string" ||
    !["image/png", "image/jpeg", "image/webp"].includes(value.type) ||
    typeof value.data !== "string" ||
    !value.data ||
    value.data.length > 4 * Math.ceil(maxImageBytes / 3)
  )
    throw Error("Invalid image in backup.");
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    const binary = atob(value.data);
    if (btoa(binary) !== value.data) throw Error();
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } catch {
    throw Error("Invalid image encoding in backup.");
  }
  const image = new Blob([bytes], { type: value.type });
  await checkImage(image);
  return image;
}

export async function readLibraryBackup(
  file: Blob,
  builtIn: Set<string>,
  missing: Set<string>,
) {
  if (file.size > maxPartBytes)
    throw Error("Choose one backup part up to 150 MB.");
  const json = new TextDecoder("utf-8", { fatal: true }).decode(
    await file.arrayBuffer(),
  );
  const data: unknown = JSON.parse(json);
  if (
    !objectWithKeys(data, ["format", "version", "entries"]) ||
    data.format !== libraryName ||
    data.version !== 1 ||
    !Array.isArray(data.entries) ||
    !data.entries.length ||
    data.entries.length > maxPartEntries
  )
    throw Error("Choose a card library backup. Use Import files for a pack.");
  const rows: LibraryEntry[] = [];
  const seen = new Set<string>();
  for (const entry of data.entries) {
    if (
      !objectWithKeys(entry, ["code", "card", "image"]) ||
      typeof entry.code !== "string" ||
      !codePattern.test(entry.code)
    )
      throw Error("Invalid card code in backup.");
    const { code, card, image } = entry;
    if (seen.has(code)) throw Error("Duplicate code " + code + " in backup.");
    seen.add(code);
    const row: LibraryEntry = { code };
    if (card !== undefined) {
      if (builtIn.has(code))
        throw Error("Cannot replace built-in card " + code + ".");
      if (
        !objectWithKeys(card, ["code", "name", "pack", "type", "text"]) ||
        card.code !== code ||
        !validLabel(card.name) ||
        !validLabel(card.pack) ||
        !validLabel(card.type) ||
        typeof card.text !== "string" ||
        card.text.length > 10000
      )
        throw Error("Invalid reference card " + code + " in backup.");
      row.card = {
        code,
        name: card.name,
        pack: card.pack,
        type: card.type,
        text: card.text,
      };
    } else if (
      !builtIn.has(code) ||
      !missing.has(code) ||
      image === undefined
    ) {
      throw Error("No missing built-in artwork matches " + code + ".");
    }
    if (image !== undefined) row.image = await restoreImage(image);
    rows.push(row);
  }
  return rows;
}

export async function restoreLocalFiles(
  file: Blob,
  builtIn: Set<string>,
  missing: Set<string>,
) {
  const entries = await readLibraryBackup(file, builtIn, missing);
  return saveEntries(entries, missing, true);
}
