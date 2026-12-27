import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import {
  Check,
  Copy,
  DownloadSimple,
  FileImage,
  UploadSimple,
  ArrowCounterClockwise,
} from "@phosphor-icons/react";
import { card, CATALOG_CARDS, DB, imageFor, plain } from "./game/cards";
import { productForCard } from "./game/catalog";
import { matchesSearch, searchTerms, searchText } from "./search";
import {
  exportLocalFiles,
  listenForCards,
  localCards,
  privateArt,
  importLocalFiles,
  missingImageCsv,
  planImageBatch,
  removeLocalFile,
  restoreLocalFiles,
} from "./local-library";
import "./local-library.css";

const imageTypes = ".png,.jpg,.jpeg,.webp";

function FilePicker({
  children,
  label,
  onChoose,
  disabled,
  accept,
  multiple = false,
}: {
  children: ReactNode;
  label: string;
  onChoose: (files: File[]) => void;
  disabled: boolean;
  accept: string;
  multiple?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {children}
      </button>
      <input
        hidden
        ref={input}
        type="file"
        multiple={multiple}
        disabled={disabled}
        aria-label={label}
        accept={accept}
        onChange={(event) => {
          const files = Array.from(event.target.files || []);
          event.target.value = "";
          if (files.length) onChoose(files);
        }}
      />
    </>
  );
}

function download(file: Blob, part = "") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  const date = new Date().toISOString().slice(0, 10);
  link.download = file.type.startsWith("text/csv")
    ? "missing-card-images-" + date + ".csv"
    : "my-card-files-" + date + part + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

function MissingImages({
  gaps,
  busy,
  load,
  clearMessage,
}: {
  gaps: typeof CATALOG_CARDS;
  busy: boolean;
  load: (files: File[]) => Promise<boolean>;
  clearMessage: () => void;
}) {
  const [query, search] = useState("");
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState(false);
  const [batch, setBatch] = useState<File[]>([]);
  const missing = gaps
    .filter((c) => !privateArt(c.code))
    .map(({ code, name, subname }) => ({
      code,
      name,
      subname,
      pack: productForCard(code)?.name || "Other",
    }));
  const counts = new Map<string, number>();
  for (const c of missing) counts.set(c.pack, (counts.get(c.pack) || 0) + 1);
  const { matches, skipped } = planImageBatch(batch, missing);
  function selectBatch(files: File[]) {
    setCopied("");
    clearMessage();
    setBatch(files);
  }
  async function saveBatch() {
    const images = matches.map(
      ({ file, card }) =>
        new File(
          [file],
          card.code + file.name.slice(file.name.lastIndexOf(".")),
          {
            type: file.type,
          },
        ),
    );
    if (await load(images)) setBatch([]);
  }
  const terms = searchTerms(query);
  const results = missing.filter((c) =>
    matchesSearch(
      searchText([c.code, c.name, c.subname, c.pack].join(" ")),
      terms,
    ),
  );
  async function copy(code: string, el: HTMLButtonElement) {
    try {
      await navigator.clipboard.writeText(code);
      setManual(false);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el.querySelector("code")!);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      setManual(true);
    }
    setCopied(code);
  }
  if (!gaps.length) return null;
  if (!missing.length)
    return (
      <p role="status">
        All missing catalog images have been added on this device.
      </p>
    );
  return (
    <details className="missing-images">
      <summary>
        {missing.length} missing {missing.length === 1 ? "image" : "images"}
      </summary>
      <span role="status">
        {[...counts].map(([name, n]) => name + " (" + n + ")").join(" · ")}
      </span>
      <p>
        Name each image by card code or title, such as{" "}
        <code>{missing[0].code}.jpg</code> or <code>{missing[0].name}.png</code>
        . JPEG, PNG or WebP up to 5 MB each, 100 MB per batch. Add individual
        images below with any filename.
      </p>
      <div className="local-actions local-batch-actions">
        <FilePicker
          label="Choose missing card images"
          accept={imageTypes}
          multiple
          disabled={busy}
          onChoose={selectBatch}
        >
          <FileImage size={18} />{" "}
          {batch.length ? "Choose again" : "Choose images"}
        </FilePicker>
        <button
          type="button"
          disabled={busy}
          onClick={() => download(missingImageCsv(missing))}
        >
          <DownloadSimple size={18} /> Download list (CSV)
        </button>
      </div>
      {!!batch.length && (
        <div className="local-batch">
          <span role="status">
            {matches.length} matched · {skipped.length} skipped
          </span>
          <ul aria-label="Image matches" tabIndex={0}>
            {skipped.map(({ file, reason }, i) => (
              <li key={"skip-" + i} className="local-skipped">
                <b>{file.name}</b> — {reason}
              </li>
            ))}
            {matches.map(({ file, card }) => (
              <li key={card.code}>
                <b>{file.name}</b> → {card.code} · {card.name}
                {card.subname && " (" + card.subname + ")"}
              </li>
            ))}
          </ul>
          <div className="local-actions local-batch-actions">
            <button
              type="button"
              disabled={!matches.length || busy}
              onClick={saveBatch}
            >
              <Check size={18} /> Save {matches.length}{" "}
              {matches.length === 1 ? "image" : "images"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => selectBatch([])}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <div className="local-search">
        <input
          type="search"
          value={query}
          placeholder="Name, pack or code"
          aria-label="Search missing images"
          onChange={(e) => {
            search(e.target.value);
            setCopied("");
          }}
        />
        <span role="status">
          {results.length} of {missing.length}
        </span>
      </div>
      <span role="status">
        {copied &&
          (manual
            ? "Copy the selected code " + copied + " manually."
            : "Copied " + copied + ".")}
      </span>
      {!results.length && <p>No missing images match this search.</p>}
      <ul className="local-gaps">
        {results.map((c) => (
          <li key={c.code}>
            <span>
              <b>{c.name}</b>
              <small>{[c.subname, c.pack].filter(Boolean).join(" · ")}</small>
            </span>
            <button
              type="button"
              onClick={(e) => void copy(c.code, e.currentTarget)}
              aria-label={"Copy code " + c.code}
            >
              <code>{c.code}</code>
              {copied === c.code && !manual ? (
                <Check size={16} />
              ) : (
                <Copy size={16} />
              )}
            </button>
            <FilePicker
              label={"Choose image for " + c.code}
              accept={imageTypes}
              disabled={busy}
              onChoose={([file]) => {
                setCopied("");
                load([
                  new File([file], c.code + "." + file.type.split("/")[1], {
                    type: file.type,
                  }),
                ]);
              }}
            >
              <FileImage size={19} />
              <span className="local-image-label">Add image</span>
              <span className="local-visually-hidden">
                {" "}
                for {c.name} {c.code}
              </span>
            </FilePicker>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function LocalLibrary() {
  const rows = useSyncExternalStore(listenForCards, localCards);
  const [query, search] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, say] = useState("");
  const [error, setError] = useState("");
  const [parts, setParts] = useState<Blob[]>([]);
  // Include filled gaps when validating a restore from the same browser.
  const { gaps, builtIn, allowed } = useMemo(() => {
    const gaps = open
      ? CATALOG_CARDS.filter((c) => {
          const src = imageFor(c.code);
          return src.startsWith("data:") || src === privateArt(c.code);
        })
      : [];
    return {
      gaps,
      builtIn: new Set(open ? Object.keys(DB) : []),
      allowed: new Set(gaps.map((c) => c.code)),
    };
  }, [open]);
  const visible = rows.filter((r) =>
    [
      r.code,
      r.card?.name || card(r.code)?.name,
      r.card?.pack || productForCard(r.code)?.name,
      r.card?.type,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function clearMessage() {
    setError("");
    say("");
  }
  async function run(label: string, work: () => Promise<string>) {
    setBusy(label);
    clearMessage();
    setParts([]);
    try {
      say(await work());
      return true;
    } catch (e) {
      setError(
        e instanceof SyntaxError
          ? "That file is not valid JSON."
          : e instanceof Error
            ? e.message
            : "Could not read files.",
      );
      return false;
    } finally {
      setBusy("");
    }
  }
  const load = (files: File[]) =>
    run("Checking files…", async () => {
      const count = await importLocalFiles(files, builtIn, allowed);
      search("");
      return (
        "Imported " + count + " card " + (count === 1 ? "face." : "faces.")
      );
    });
  const restore = ([file]: File[]) =>
    run("Validating backup…", async () => {
      const { saved, skipped } = await restoreLocalFiles(
        file,
        builtIn,
        allowed,
      );
      search("");
      const summary =
        "Restored " + saved + (saved === 1 ? " entry." : " entries.");
      return skipped.length
        ? summary +
            " Kept " +
            skipped.length +
            " existing (" +
            skipped.slice(0, 5).join(", ") +
            (skipped.length > 5 ? "…" : "") +
            ")."
        : summary;
    });
  const backup = () =>
    run("Preparing backup…", async () => {
      const files = await exportLocalFiles();
      if (files.length === 1) {
        download(files[0]);
        return "Backup ready. Keep the downloaded JSON file private.";
      }
      setParts(files);
      return "Download every part before leaving this screen. Restore them one at a time.";
    });
  const remove = (code: string) => {
    if (!window.confirm("Remove your local entry for " + code + "?")) return;
    void run("Removing entry…", async () => {
      await removeLocalFile(code);
      return "Removed " + code + ".";
    });
  };
  return (
    <details
      className="local-library"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>My card files · {rows.length}</summary>
      {open && (
        <div>
          <p>
            Reference cards and artwork stay in this browser profile. Anyone
            using it can see them. Private cards have no automated rules.
          </p>
          <div className="local-actions">
            <FilePicker
              label="Import local cards or artwork"
              accept={".json," + imageTypes}
              multiple
              disabled={!!busy}
              onChoose={load}
            >
              <UploadSimple size={18} /> Import files
            </FilePicker>
            <button
              type="button"
              onClick={backup}
              disabled={!!busy || !rows.length}
            >
              <DownloadSimple size={18} /> Export backup
            </button>
            <FilePicker
              label="Choose a card library backup"
              accept=".json"
              disabled={!!busy}
              onChoose={restore}
            >
              <ArrowCounterClockwise size={18} /> Restore backup
            </FilePicker>
          </div>
          <span role="status">{busy || message}</span>
          {error && <p role="alert">{error}</p>}
          {!!parts.length && (
            <div className="local-actions">
              {parts.map((file, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    download(file, "-part-" + (i + 1) + "-of-" + parts.length)
                  }
                >
                  Part {i + 1} of {parts.length}
                </button>
              ))}
            </div>
          )}
          <details className="local-help">
            <summary>File formats and backups</summary>
            <p>
              Choose a JSON array of cards with a unique <code>code</code> and{" "}
              <code>name</code>. You can include <code>pack_code</code>,{" "}
              <code>type_code</code> and <code>text</code>.
            </p>
            <code>[{JSON.stringify({ code: "demo01", name: "Lookout" })}]</code>
            <p>
              Single-pack exports can also use <code>Name</code> and one
              <code> Printings</code> entry with an <code>ArtificialId</code>{" "}
              per face. Each side needs a different code.
            </p>
            <p>
              Add your own PNG, JPEG or WebP images up to 5 MB each. Match the
              code, for example <code>demo01.png</code>. You can import cards
              and images together.
            </p>
            <p>
              A backup includes all your reference cards and images, even when
              filtered. Restore keeps existing entries and adds missing ones.
              Export before clearing site data.
            </p>
          </details>
          <MissingImages
            gaps={gaps}
            busy={!!busy}
            load={load}
            clearMessage={clearMessage}
          />
          {!!rows.length && (
            <div className="local-saved">
              <div className="local-search">
                <input
                  type="search"
                  placeholder="Search my cards"
                  aria-label="Search my cards"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                <span role="status">
                  {visible.length} of {rows.length}
                </span>
              </div>
              <div className="private-faces">
                {visible.map(({ card: face, code, image }) => (
                  <details key={code}>
                    <summary>
                      {face?.name || card(code)?.name} · {code}
                    </summary>
                    <small>
                      {face ? face.pack + " · " + face.type : "Local artwork"}
                    </small>
                    {image && (
                      <img
                        src={privateArt(code)}
                        alt={face?.name || card(code)?.name}
                        loading="lazy"
                      />
                    )}
                    <p>
                      {face?.text || (!face ? plain(card(code)?.text) : "")}
                    </p>
                    <button
                      type="button"
                      className="secondary-button"
                      disabled={!!busy}
                      onClick={() => remove(code)}
                    >
                      Remove local entry
                    </button>
                  </details>
                ))}
                {!visible.length && <p>No matching cards.</p>}
              </div>
            </div>
          )}
        </div>
      )}
    </details>
  );
}
