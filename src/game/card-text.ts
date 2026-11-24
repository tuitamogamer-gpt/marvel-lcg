import { magikPending, magikTopPlayable } from "./magik.js";
import { echoStoredPlayable } from "./echo.js";
import catalog from "../data/catalog-cards.json" with { type: "json" };
import players from "../data/core-player.json" with { type: "json" };
import type { Card, GameState, Piece } from "./types.js";
import { novaIronheartPackTextBlank } from "./nova-ironheart-pack.js";

const definitions = new Map(
  ([...catalog, ...players] as Card[]).map((c) => [c.code, c]),
);

const seatViewForBlank = (s: GameState, id: string) =>
  id === s.activePlayerId
    ? s.player
    : s.players.find((seat) => seat.id === id)!.player;

/** Lost Child blanks the complete printed text box, including printed traits.
 * Externally granted traits, including Regressed, remain separate effects. */
export function isPrintedTraitsBlank(s: GameState, p: Piece | undefined) {
  return !!(
    p?.treatedAsMinion &&
    p.jubileeLostController &&
    s.attachments.some(
      (a) => a.code === "47027" && a.attachedTo === p.id && !isTextBlank(s, a),
    )
  );
}

/** Tech Theft blanks printed text, while retaining stats, traits and icons. */
/** Printed "cannot be canceled" text. The Sinister Six's "In expert mode,
 * this card gains ... and cannot be canceled" applies only in expert mode. */
export function uncancelableText(
  s: Pick<GameState, "difficulty">,
  text: string | undefined,
): boolean {
  let printed = text || "";
  if (s.difficulty !== "expert")
    printed = printed.replace(/In expert mode, this card gains[^.]*\./gi, "");
  return /cannot be cancel(?:ed|led)/i.test(printed);
}
/** The active player's identity, in its current form, has a blank printed
 * text box (Inhibitor Collar, Memories of Armageddon...). */
export function identityTextBlank(s: GameState): boolean {
  const form = s.player.form === "hero" ? "hero" : "alter_ego";
  const identity = [...definitions.values()].find(
    (c) => c.set_code === s.heroId && c.type_code === form,
  );
  return !!identity && isTextBlank(s, identity.code);
}
export function isTextBlank(
  s: GameState,
  p: (Pick<Piece, "code"> & { id?: string }) | string,
  options: { ignoreInducedPanic?: boolean } = {},
) {
  if (typeof p !== "string" && "treatedAsAlly" in p && p.treatedAsAlly)
    return true;
  // Coup de Grâce defeats a minion ignoring its "When Defeated" abilities.
  if (typeof p !== "string" && "cwhIgnoreText" in p && p.cwhIgnoreText)
    return true;
  const targetId = typeof p !== "string" ? p.id : undefined;
  // Induced Panic: its player's hero printed text box is treated as blank.
  if (
    !options.ignoreInducedPanic &&
    definitions.get(typeof p === "string" ? p : p.code)?.type_code === "hero" &&
    s.attachments?.some(
      (a) => a.code === "27153" && a.attachedTo === `hero:${s.activePlayerId}`,
    )
  )
    return true;
  // Guard the Bell Tower: the Bell Tower's printed text box is blank.
  if (
    targetId &&
    ["27077a", "27077b"].includes(typeof p === "string" ? p : p.code) &&
    s.sideSchemes?.some((q) => q.code === "27079")
  )
    return true;
  // Family Matters: each support its player controls has a blank text box.
  if (targetId) {
    const support = definitions.get(typeof p === "string" ? p : p.code);
    if (
      support?.type_code === "support" &&
      s.players?.some((seat) => {
        const zone = seatViewForBlank(s, seat.id).inPlay;
        return (
          zone.some((q) => q.id === targetId) &&
          zone.some((q) => q.code === "39061")
        );
      })
    )
      return true;
  }
  // Panic in the Streets: Location and Persona supports have blank text.
  if (targetId && s.sideSchemes?.some((q) => q.code === "27127")) {
    const support = definitions.get(typeof p === "string" ? p : p.code);
    if (
      support?.type_code === "support" &&
      /(^|\.\s*)(Location|Persona)\./.test(support.traits || "")
    )
      return true;
  }
  if (
    targetId &&
    s.minions.some((m) => m.id === targetId) &&
    s.players.some((seat) =>
      (seat.id === s.activePlayerId ? s.player : seat.player).inPlay.some(
        (a) =>
          a.code === "49007" && a.attachedTo === targetId && !isTextBlank(s, a),
      ),
    )
  )
    return true;
  const printedCode = typeof p === "string" ? p : p.code;
  if (["40037a", "40037b"].includes(printedCode)) {
    const id = typeof p === "string" ? undefined : p.id;
    const owner = s.players.find(
      (seat) =>
        seat.heroId === "domino" &&
        (!id || id === "hero" || id === `hero:${seat.id}`),
    );
    if (
      owner &&
      seatViewForBlank(s, owner.id).inPlay.some((q) => q.code === "40065")
    )
      return true;
  }
  // Inhibitor Collar blanks the printed text box of the identity it is
  // attached to.
  const collarIdentity = definitions.get(printedCode);
  const collarSeat = ["hero", "alter_ego"].includes(
    collarIdentity?.type_code || "",
  )
    ? s.players.find((seat) => seat.heroId === collarIdentity?.set_code)
    : undefined;
  if (
    collarSeat &&
    s.attachments.some(
      (a) =>
        a.code === "40092" &&
        a.attachedTo === `hero:${collarSeat.id}` &&
        !isTextBlank(s, a),
    )
  )
    return true;
  // Pestilence: the identity's text box is blank until the next villain
  // phase begins.
  if (collarSeat && s.horsemen?.blank?.includes(collarSeat.id)) return true;
  const dpIdentity = definitions.get(printedCode);
  const dpSeat = ["hero", "alter_ego"].includes(dpIdentity?.type_code || "")
    ? s.players.find((seat) => seat.heroId === dpIdentity?.set_code)
    : undefined;
  const dpTarget =
    (dpSeat ? `hero:${dpSeat.id}` : undefined) ||
    (typeof p !== "string" ? p.id : undefined);
  if (
    dpTarget &&
    s.players.some(
      (seat) =>
        (seat.id === s.activePlayerId ? s.flags : seat.flags)[
          `deadpoolRay:${dpTarget}`
        ],
    )
  )
    return true;
  if (
    dpTarget &&
    s.attachments.some((a) => a.code === "44035" && a.attachedTo === dpTarget)
  )
    return true;
  if (
    dpTarget &&
    s.attack &&
    s.attachments.some(
      (a) => a.code === "44040" && a.attachedTo === s.attack!.attacker,
    )
  ) {
    const target =
      s.attack.defender && s.attack.defender !== "none"
        ? s.attack.defender
        : s.attack.originalTarget ||
          `hero:${s.attack.targetPlayerId || s.activePlayerId}`;
    if (
      dpTarget ===
      (target === "hero"
        ? `hero:${s.attack.targetPlayerId || s.activePlayerId}`
        : target)
    )
      return true;
  }
  if (
    typeof p !== "string" &&
    p.id &&
    s.minions.some((m) => m.id === p.id) &&
    s.players.some(
      (seat) =>
        (seat.id === s.activePlayerId ? s.flags : seat.flags)[
          `stormBlank:${p.id}`
        ] === s.round,
    )
  )
    return true;
  const kelly = s.sabretooth?.kelly;
  if (
    printedCode === "32066" &&
    kelly &&
    (typeof p === "string" || !p.id || p.id === kelly.id) &&
    s.scheme.code === "32063b" &&
    s.sideSchemes.some(
      (scheme) => scheme.code === "32065a" && scheme.id === kelly.attachedTo,
    )
  )
    return true;
  if (["31001b", "31002b"].includes(printedCode)) return false;
  const physical =
    typeof p !== "string" && p.id
      ? [{ id: p.id }]
      : [
          s.villain,
          ...s.minions,
          ...s.sideSchemes,
          ...s.attachments,
          ...s.players.flatMap((seat) =>
            seat.id === s.activePlayerId ? s.player.inPlay : seat.player.inPlay,
          ),
        ].filter(
          (piece) => piece.code === (typeof p === "string" ? p : p.code),
        );
  if (physical.some((piece) => novaIronheartPackTextBlank(s, piece)))
    return true;
  if (typeof p !== "string" && "treatedAsMinion" in p && p.treatedAsMinion)
    return true;
  const physicalCode = typeof p === "string" ? p : p.code;
  if (["26002", "26002b"].includes(physicalCode)) {
    const owner = [
      s.player,
      ...s.players
        .filter((seat) => seat.id !== s.activePlayerId)
        .map((seat) => seat.player),
    ].find((player) =>
      player.inPlay.some((piece) =>
        typeof p !== "string" && p.id
          ? piece.id === p.id
          : piece.code === physicalCode,
      ),
    );
    if (owner?.inPlay.some((piece) => piece.code === "26028")) return true;
  }
  if (
    !s.sideSchemes.some(
      (scheme) =>
        scheme.code === "12026" && !novaIronheartPackTextBlank(s, scheme),
    )
  )
    return false;
  const code = typeof p === "string" ? p : p.code;
  const inPlay = [
    s.player,
    ...s.players
      .filter((seat) => seat.id !== s.activePlayerId)
      .map((seat) => seat.player),
  ].some((player) =>
    player.inPlay.some((piece) =>
      typeof p !== "string" && p.id ? piece.id === p.id : piece.code === code,
    ),
  );
  if (!inPlay) return false;
  const c = definitions.get(code);
  return (
    !!c &&
    c.faction_code !== "encounter" &&
    (c.traits || "").split(/\.\s*/).includes("Tech")
  );
}

/** Event sources available only for native PLAY. George permits the actual
 * attached event as if in hand; random discards, resource sources and explicit
 * hand costs continue to use the physical hand directly. */
export function eventPlaySources(s: GameState): Piece[] {
  if (Number(s.flags.ghostSpiderColdBloodLock || 0) > 0) return [];
  const event = (p: Piece) => definitions.get(p.code)?.type_code === "event";
  return [
    ...s.player.hand.filter(event),
    ...[magikTopPlayable(s)].filter((p): p is Piece => !!p && event(p)),
    ...s.player.inPlay
      .filter((p) => p.code === "27007" && !isTextBlank(s, p))
      .flatMap((p) => (p.storedCards || []).filter(event)),
    // Photographic Reflexes plays an event tucked under Echo.
    ...echoStoredPlayable(s),
  ];
}

/** Revalidate a native event PLAY continuation after its source may have been
 * staged for payment. Pending events are never added to availability lists. */
export function eventPlaySource(s: GameState, id: string): Piece | undefined {
  return (
    eventPlaySources(s).find((p) => p.id === id) ||
    s.resolving.find(
      (p) =>
        p.id === id &&
        p.ownerId === s.activePlayerId &&
        definitions.get(p.code)?.type_code === "event" &&
        magikPending(s, p),
    )
  );
}

/** Actual Defense events available to this controller. Jocasta permits playing
 * its attached events as if they were in hand, without exposing or moving them
 * before the native PLAY resolves. Stored cards remain separate from resources. */
export function defenseEventSources(s: GameState): Piece[] {
  if (Number(s.flags.ghostSpiderColdBloodLock || 0) > 0) return [];
  const defense = (p: Piece) => {
    const c = definitions.get(p.code);
    return (
      c?.type_code === "event" &&
      (c.traits || "").split(/\.\s*/).includes("Defense")
    );
  };
  return [
    ...s.player.hand.filter(defense),
    ...[magikTopPlayable(s)].filter((p): p is Piece => !!p && defense(p)),
    ...s.player.inPlay
      .filter((p) => ["26013", "27007"].includes(p.code) && !isTextBlank(s, p))
      .flatMap((p) => (p.storedCards || []).filter(defense)),
    ...echoStoredPlayable(s).filter(defense),
  ];
}

/** Read-only view for older continuous-effect adapters. Physical zones in the
 * real state remain intact; only sources of printed continuous text are hidden. */
export function textActiveState(s: GameState): GameState {
  if (
    !s.sideSchemes.some(
      (scheme) =>
        scheme.code === "12026" && !novaIronheartPackTextBlank(s, scheme),
    ) &&
    !s.players.some((seat) =>
      (seat.id === s.activePlayerId
        ? s.player.inPlay
        : seat.player.inPlay
      ).some((piece) => novaIronheartPackTextBlank(s, piece)),
    )
  )
    return s;
  const player = (p: GameState["player"]) => ({
    ...p,
    inPlay: p.inPlay.filter((piece) => !isTextBlank(s, piece)),
  });
  return {
    ...s,
    player: player(s.player),
    players: s.players.map((seat) => ({
      ...seat,
      player: player(seat.player),
    })),
  };
}
