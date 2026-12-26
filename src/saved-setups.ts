import { readStorage, writeStorage } from "./browser-storage";
import { validMissionSetup, type MissionSetup } from "./mission-history";

export const SETUP_KEY = "champions.mission-setups.v1";
export type SetupSeat = MissionSetup["heroes"][number] & {
  deckName?: string;
  deckOrigin?: "source";
};
export type SetupDraft = Omit<MissionSetup, "heroes"> & {
  heroes: SetupSeat[];
  modules: string[];
  seedText: string;
  // Keep a blank field distinct from a manually chosen zero.
  captureInputs?: string[];
};
export type SavedSetup = SetupDraft & { id: string; name: string };

function validPreset(value: unknown): value is SavedSetup {
  if (!validMissionSetup(value)) return false;
  const preset = value as SavedSetup;
  return (
    typeof preset.id === "string" &&
    !!preset.id &&
    typeof preset.name === "string" &&
    !!preset.name.trim() &&
    preset.name.length <= 60 &&
    typeof preset.seedText === "string" &&
    preset.seedText.length <= 40 &&
    Array.isArray(preset.modules) &&
    preset.heroes.every(
      (seat) =>
        (seat.deckName === undefined || typeof seat.deckName === "string") &&
        (seat.deckOrigin === undefined || seat.deckOrigin === "source") &&
        (!seat.deckAspects || !!seat.deckCards),
    ) &&
    (preset.captureInputs === undefined ||
      (Array.isArray(preset.captureInputs) &&
        preset.villainId === "project_wideawake" &&
        preset.captureInputs.length === preset.heroes.length &&
        preset.captureInputs.every(
          (n, i) =>
            typeof n === "string" &&
            (n === "" ||
              (Number.isInteger(Number(n)) &&
                Number(n) === preset.captureAllocation?.[i])),
        )))
  );
}

export function readSetups() {
  const raw = readStorage(SETUP_KEY);
  let values: unknown;
  try {
    values = JSON.parse(raw ?? "[]");
  } catch {
    values = null;
  }
  const items: SavedSetup[] = [];
  const ids = new Set<string>();
  const skipped: unknown[] = [];
  if (Array.isArray(values)) {
    for (const entry of values) {
      try {
        if (validPreset(entry) && !ids.has(entry.id)) {
          items.push(entry);
          ids.add(entry.id);
          continue;
        }
      } catch {
        // A retired deck or scenario must not hide the other saved setups.
      }
      skipped.push(entry);
    }
  }
  return { items, skipped, raw, damaged: !Array.isArray(values) };
}

export function writeSetups(
  previous: ReturnType<typeof readSetups>,
  items: SavedSetup[],
) {
  if (previous.damaged)
    return "Saved setups could not be read. The original data is still on this device.";
  if (readStorage(SETUP_KEY) !== previous.raw)
    return "Setups changed in another tab. Reopen saved setups to refresh.";
  if (!items.every(validPreset))
    return "Check the team, decks and scenario settings before saving.";
  const raw = JSON.stringify([...items, ...previous.skipped]);
  if (!writeStorage(SETUP_KEY, raw))
    return "Could not save on this device. Check browser storage and try again.";
  return null;
}
