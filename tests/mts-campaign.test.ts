import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { allyCount, makePiece, newGame } from "../src/game/engine.js";
import { heroStats } from "../src/game/cards.js";
import { paymentSources } from "../src/game/payment.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  MTS_CAMPAIGN_SCRIPT_CODES,
  mtsCampaignOutcome,
  type MtsCampaignSetup,
} from "../src/game/mts-campaign.js";
import { seatView } from "../src/game/team.js";
import { helaCanAttach } from "../src/game/hela.js";
import { card } from "../src/game/card-definitions.js";
import { command, finish, native, passId, pay } from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

const KEEP_DOWN = "01104";
const SECURE_THE_LANDING_PAD = "21180a";
const COSMO = "21180b";
const SECURITY_BREACH = "21181";
const SAVE_THE_SHAWARMA_PLACE = "21182a";
const BLACK_SWAN = "21182b";
const SHAWARMA = "21183";
const HACK = "21184a";
const PROTOCOLS = "21184b";
const SYSTEM_SHOCK = "21185";
const NORN_STONES = "21186a";
const ODINS_ARMOR = "21186b";
const NORN_STONE = "21187a";
const NORN_STONE_B = "21187b";
const SUMMONED_BACK = "21188";
const DUNGEONS = "21189a";
const JORMUNGAND = "21189b";
const LADY_SIF = "21190";
const FANDRAL = "21191";
const HOGUN = "21192";
const VOLSTAGG = "21193";
const ODIN_KING = "21139b";

const setup = (extra: Partial<MtsCampaignSetup> = {}): MtsCampaignSetup => ({
  campaign: "mts",
  expert: false,
  stage: 0,
  seats: [{}],
  records: [],
  ...extra,
});
const VILLAINS = ["ebony_maw", "tower_defense", "thanos", "hela", "loki"];
function game(
  campaign: MtsCampaignSetup | undefined,
  villainId = VILLAINS[campaign?.stage || 0],
  heroes = ["spider_man"],
) {
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId,
    seed: 21180,
    pacing: "expert",
    difficulty: "standard",
    ...(campaign ? { campaign } : {}),
  });
}
/** Keep the opening hands; resolve the setup, preferring the first option
 * of each campaign choice. */
function begin(s: GameState) {
  // A scenario's setup can interrupt the opening hands with a prompt.
  for (let n = 0; n < 8 && (s.phase === "mulligan" || s.prompt); n++)
    s = s.prompt ? finish(s, first) : command(s, { type: "MULLIGAN", ids: [] });
  return s;
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
const allies = (s: GameState, i = 0) =>
  seatView(s, s.players[i].id).player.inPlay;
/** A quiet encounter deck, so that nothing is revealed by accident. */
function quiet(s: GameState) {
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const scheme = (s: GameState, code: string) =>
  s.sideSchemes.find((p) => p.code === code)!;
/** Remove the last threat from a side scheme and resolve its defeat. */
function defeat(
  s: GameState,
  code: string,
  prefer?: (v: GameState) => string | undefined,
) {
  const p = scheme(s, code);
  p.counters = 1;
  s = native(s, { type: "thwart", target: p.id, amount: 1, source: "hero" });
  return finish(s, prefer);
}
/** Pass when possible (allowing threat rather than interrupting it);
 * otherwise take the first option. */
const first = (v: GameState) =>
  passId(v)
    ? undefined
    : v.prompt?.options.find((o) => o.id === "allow")?.id ||
      v.prompt?.options[0]?.id;

describe("The Mad Titan's Shadow campaign cards", () => {
  it("registers the twenty campaign faces and Odin's King side", () => {
    const faces = (raw as { code: string; set_code?: string }[]).filter(
      (c) => c.set_code === "mts_campaign" && c.code !== SHAWARMA,
    );
    expect(faces).toHaveLength(19);
    expect([...faces.map((c) => c.code), ODIN_KING].sort()).toEqual(
      [...MTS_CAMPAIGN_SCRIPT_CODES].sort(),
    );
    for (const code of MTS_CAMPAIGN_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
  });

  it("Ebony Maw: Secure the Landing Pad enters play and Security Breach joins the encounter deck", () => {
    const s = game(setup());
    const pad = scheme(s, SECURE_THE_LANDING_PAD);
    // Fixed base threat 2, hinder 1 per player.
    expect(pad.counters).toBe(3);
    expect(pad.ownerId).toBeUndefined();
    expect(codes(s.encounter.deck)).toContain(SECURITY_BREACH);
    expect(s.mtsCampaign?.setup?.stage).toBe(0);
  });

  it("Secure the Landing Pad flips to Cosmo, who follows the first player and does not count against the ally limit", () => {
    let s = quiet(
      begin(game(setup(), "ebony_maw", ["spider_man", "she_hulk"])),
    );
    s = defeat(s, SECURE_THE_LANDING_PAD);
    const cosmo = allies(s, 0).find((p) => p.code === COSMO)!;
    expect(cosmo).toBeTruthy();
    expect(s.sideSchemes.some((p) => p.code === SECURE_THE_LANDING_PAD)).toBe(
      false,
    );
    expect(allyCount(seatView(s, s.players[0].id))).toBe(0);
    expect(mtsCampaignOutcome(s).landingPad).toBe(true);
    // The first player token passes: Cosmo changes control.
    s.firstPlayerId = s.players[1].id;
    s = native(s);
    expect(allies(s, 1).some((p) => p.code === COSMO)).toBe(true);
    expect(allies(s, 0).some((p) => p.code === COSMO)).toBe(false);
    // Forced Interrupt: when Cosmo leaves play, remove him from the game.
    const id = allies(s, 1).find((p) => p.code === COSMO)!.id;
    s = native(s, { type: "discardPiece", id });
    expect(codes(s.removed)).toContain(COSMO);
    expect(
      s.players.every((seat) =>
        seatView(s, seat.id).player.discard.every((p) => p.code !== COSMO),
      ),
    ).toBe(true);
  });

  it("Security Breach takes a random card from each hand and returns them when defeated (Victory 2)", () => {
    let s = quiet(
      begin(game(setup(), "ebony_maw", ["spider_man", "she_hulk"])),
    );
    const breach = makePiece(s, SECURITY_BREACH);
    expect(breach.ownerId).toBeUndefined();
    s.encounter.deck.unshift(breach);
    const before = s.players.map(
      (seat) => seatView(s, seat.id).player.hand.length,
    );
    s = native(s, {
      type: "reveal",
      piece: s.encounter.deck.shift(),
      fromEncounterDeck: true,
    });
    s = finish(s, first);
    const p = scheme(s, SECURITY_BREACH);
    // Fixed base threat 2 and hinder 2 per player.
    expect(p.counters).toBe(2 + 2 * 2);
    expect(p.storedCards).toHaveLength(2);
    expect(
      s.players.map((seat) => seatView(s, seat.id).player.hand.length),
    ).toEqual(before.map((n) => n - 1));
    s = defeat(s, SECURITY_BREACH);
    expect(
      s.players.map((seat) => seatView(s, seat.id).player.hand.length),
    ).toEqual(before);
    expect(codes(s.victoryDisplay || [])).toContain(SECURITY_BREACH);
  });

  it("Save the Shawarma Place shuffles Shawarma into each deck and flips to Black Swan", () => {
    let s = quiet(begin(game(setup({ stage: 1 }))));
    expect(scheme(s, SAVE_THE_SHAWARMA_PLACE).counters).toBe(3);
    expect(codes(s.encounter.deck)).not.toContain(SECURITY_BREACH);
    const handSize = s.player.hand.length;
    s = defeat(s, SAVE_THE_SHAWARMA_PLACE, first);
    expect(codes(s.player.deck)).toContain(SHAWARMA);
    const swan = s.minions.find((m) => m.code === BLACK_SWAN)!;
    expect(swan.engagedWith).toBe(s.firstPlayerId);
    expect(swan.tough).toBe(true);
    // Forced Response: after Black Swan engages you, discard 1 card.
    expect(s.player.hand.length).toBe(handSize - 1);
    expect(mtsCampaignOutcome(s).shawarmaPlace).toBe(true);
    // Victory 2 (her tough status card goes first).
    s = native(s, { type: "damage", target: swan.id, amount: 20 });
    s = native(s, { type: "damage", target: swan.id, amount: 20 });
    s = finish(s, first);
    expect(codes(s.victoryDisplay || [])).toContain(BLACK_SWAN);
    expect(mtsCampaignOutcome(s).blackSwan).toBe(true);
  });

  it("Thanos: Cosmo, Security Breach, Shawarma, Black Swan and a Damaged Avengers Tower", () => {
    const s = begin(
      game(
        setup({
          stage: 2,
          records: [
            "cosmo",
            "securityBreach",
            "shawarma",
            "blackSwan",
            "towerDamaged",
          ],
        }),
      ),
    );
    expect(scheme(s, HACK).counters).toBe(3);
    expect(allies(s).some((p) => p.code === COSMO)).toBe(true);
    expect(codes(s.encounter.deck)).toContain(SECURITY_BREACH);
    expect(codes([...s.player.deck, ...s.player.discard])).toContain(SHAWARMA);
    expect(s.minions.some((m) => m.code === BLACK_SWAN)).toBe(true);
    const full = game(setup({ stage: 2 }));
    expect(s.player.hp).toBe(full.player.hp - 3);
  });

  it("Hack Sanctuary's Computer: each player searches for a card, then Defensive Protocols crashes the system", () => {
    let s = quiet(begin(game(setup({ stage: 2 }))));
    let wanted = "";
    s = defeat(s, HACK, (v) => {
      if (v.prompt?.title !== "Hack Sanctuary's Computer") return undefined;
      wanted = v.prompt.options[v.prompt.options.length - 1].id;
      return wanted;
    });
    expect(s.player.hand.some((p) => p.id === wanted)).toBe(true);
    const protocols = scheme(s, PROTOCOLS);
    expect(protocols.counters).toBe(2 + 2);
    // Forced Interrupt: when the player phase ends, a crash counter; at
    // the second, a System Shock for each hand and the card is removed.
    s = native(s, {
      type: "mtsc:crash",
      id: protocols.id,
      actorId: s.firstPlayerId,
    });
    expect(s.mtsCampaign?.crash?.[protocols.id]).toBe(1);
    s = native(s, {
      type: "mtsc:crash",
      id: protocols.id,
      actorId: s.firstPlayerId,
    });
    expect(codes(s.player.hand)).toContain(SYSTEM_SHOCK);
    expect(s.sideSchemes.some((p) => p.code === PROTOCOLS)).toBe(false);
    expect(codes(s.removed)).toContain(PROTOCOLS);
    expect(mtsCampaignOutcome(s).protocols).toBe(false);
  });

  it("System Shock cannot be chosen to discard and leaves through its Alter-Ego Action", () => {
    let s = quiet(begin(game(setup({ stage: 2 }))));
    const shock = makePiece(s, SYSTEM_SHOCK);
    shock.ownerId = s.activePlayerId;
    s.player.hand.push(shock);
    expect(paymentSources(s).some((src) => src.id === shock.id)).toBe(false);
    if (s.player.form !== "alter") s = finish(command(s, { type: "FLIP" }));
    const mental = makePiece(s, "01091");
    mental.ownerId = s.activePlayerId;
    s.player.hand.push(mental);
    s = command(s, {
      type: "ABILITY",
      id: shock.id,
      action: "mts-shock",
    } as never);
    expect(s.prompt?.kind).toBe("payment");
  });

  it("Find the Norn Stones is locked until Hela is Wounded; it gives Norn Stones and flips to Retrieve Odin's Armor", () => {
    let s = begin(
      game(setup({ stage: 3, records: ["shawarma", "systemShock"] })),
    );
    expect(codes(s.encounter.deck)).toContain(SUMMONED_BACK);
    s = quiet(s);
    const stones = scheme(s, NORN_STONES);
    expect(stones.counters).toBe(3);
    const everything = codes([...s.player.deck, ...s.player.discard]);
    expect(everything).toContain(SHAWARMA);
    expect(everything).toContain(SYSTEM_SHOCK);
    // Locked while Hela is on her Mystic side.
    s = native(s, {
      type: "thwart",
      target: stones.id,
      amount: 2,
      source: "hero",
    });
    expect(scheme(s, NORN_STONES).counters).toBe(3);
    // Hela's Wounded side.
    s.villain.code = "21136b";
    s = defeat(s, NORN_STONES, first);
    expect(allies(s).some((p) => p.code === NORN_STONE)).toBe(true);
    const armor = scheme(s, ODINS_ARMOR);
    expect(armor.counters).toBe(2 + 2);
    expect(mtsCampaignOutcome(s).nornStones).toBe(true);
  });

  it("Infinity Stones 1B: each player discards the top half of their deck", () => {
    const plain = begin(game(setup({ stage: 3 })));
    const s = begin(game(setup({ stage: 3, records: ["stones"] })));
    const n = plain.player.deck.length;
    expect(s.player.deck.length).toBe(n - Math.ceil(n / 2));
    expect(s.player.discard.length).toBe(
      plain.player.discard.length + Math.ceil(n / 2),
    );
  });

  it("Loki: Open the Dungeons, Norn Stones and Odin's King side; captives and Jormungand", () => {
    let s = quiet(
      begin(game(setup({ stage: 4, records: ["nornStone", "odin"] }))),
    );
    expect(scheme(s, DUNGEONS).counters).toBe(3);
    expect(codes(allies(s))).toEqual(
      expect.arrayContaining([NORN_STONE, ODIN_KING]),
    );
    expect(allyCount(s)).toBe(0);
    // Norn Stone: +1 THW, ATK and DEF.
    if (s.player.form !== "hero") s = finish(command(s, { type: "FLIP" }));
    const plain = quiet(begin(game(setup({ stage: 4 }))));
    if (plain.player.form !== "hero")
      Object.assign(plain, finish(command(plain, { type: "FLIP" })));
    expect(heroStats(s).attack).toBe(heroStats(plain).attack + 1);
    expect(heroStats(s).thwart).toBe(heroStats(plain).thwart + 1);
    expect(heroStats(s).defense).toBe(heroStats(plain).defense + 1);
    const hp = s.villain.maxHp;
    s = defeat(s, DUNGEONS, (v) =>
      v.prompt?.title === "Open the Dungeons" ? HOGUN : undefined,
    );
    expect(codes(allies(s))).toContain(HOGUN);
    const jormungand = s.attachments.find((p) => p.code === JORMUNGAND)!;
    expect(jormungand.attachedTo).toBe(s.villain.id);
    expect(s.villain.maxHp).toBe(hp + 4);
  });
  it("Retrieve Odin's Armor needs the first player to control Odin; it turns him to his King side", () => {
    let s = quiet(begin(game(setup({ stage: 3 }))));
    const armor = makePiece(s, ODINS_ARMOR);
    armor.counters = 4;
    s.sideSchemes.push(armor);
    // Odin is still a Captive attached to the main scheme.
    s = native(s, {
      type: "thwart",
      target: armor.id,
      amount: 1,
      source: "hero",
    });
    expect(scheme(s, ODINS_ARMOR).counters).toBe(4);
    // Odin is freed under the first player's control.
    const i = s.attachments.findIndex((p) => p.id === s.hela!.odinId);
    const [odin] = s.attachments.splice(i, 1);
    delete odin.attachedTo;
    odin.damage = 2;
    s.player.inPlay.push(odin);
    s = defeat(s, ODINS_ARMOR, first);
    const king = allies(s).find((p) => p.id === odin.id)!;
    expect(king.code).toBe(ODIN_KING);
    expect(king.damage).toBe(0);
    expect(helaCanAttach(s, king.id)).toBe(true);
    expect(codes(s.victoryDisplay || [])).toContain(ODINS_ARMOR);
    expect(mtsCampaignOutcome(s).armor).toBe(true);
    // Forced Interrupt: when Odin (King) leaves play, he is removed from the
    // game, and the players do not lose.
    s = native(s, { type: "discardPiece", id: odin.id });
    expect(codes(s.removed)).toContain(ODIN_KING);
    expect(s.phase).not.toBe("lost");
  });

  it("Summoned Back puts your nemesis minion into play engaged with you; it is an encounter card", () => {
    let s = quiet(begin(game(setup({ stage: 3 }))));
    const back = makePiece(s, SUMMONED_BACK);
    expect(back.ownerId).toBeUndefined();
    s.encounter.deck.unshift(back);
    s = native(s, {
      type: "reveal",
      piece: s.encounter.deck.shift(),
      fromEncounterDeck: true,
    });
    s = finish(s, first);
    expect(
      s.minions.some(
        (m) =>
          m.engagedWith === s.activePlayerId &&
          (card(m.code).set_code || "").endsWith("_nemesis"),
      ),
    ).toBe(true);
    expect(codes(s.encounter.discard)).toContain(SUMMONED_BACK);
    expect(codes(s.player.discard)).not.toContain(SUMMONED_BACK);
  });

  it("System Shock: no hand-size discard, no payment; its Alter-Ego Action removes it", () => {
    let s = quiet(begin(game(setup({ stage: 2 }))));
    if (s.player.form !== "alter") s = finish(command(s, { type: "FLIP" }));
    const shock = makePiece(s, SYSTEM_SHOCK);
    shock.ownerId = s.activePlayerId;
    s.player.hand.push(shock);
    expect(paymentSources(s).some((src) => src.id === shock.id)).toBe(false);
    // The end of the player phase: System Shock cannot be discarded.
    const extra = Array.from({ length: 4 }, () => {
      const p = makePiece(s, "01088");
      p.ownerId = s.activePlayerId;
      return p;
    });
    s.player.hand.push(...extra);
    const probe = native(structuredClone(s), {
      type: "prepareDiscard",
      actorId: s.activePlayerId,
    });
    expect(probe.prompt?.kind).toBe("select");
    expect(probe.prompt?.options.some((o) => o.id === shock.id)).toBe(false);
    // Alter-Ego Action: spend a mental resource to remove it from the game.
    const genius = makePiece(s, "01089");
    genius.ownerId = s.activePlayerId;
    s.player.hand.push(genius);
    s = command(s, {
      type: "ABILITY",
      id: shock.id,
      action: "mts-shock",
    } as never);
    expect(s.prompt?.kind).toBe("payment");
    s = finish(pay(s, [genius]), first);
    expect(s.player.hand.some((p) => p.id === shock.id)).toBe(false);
    expect(codes(s.removed)).toContain(SYSTEM_SHOCK);
  });

  it("Norn Stone: its Hero Action readies the hero and flips it; the other side heals 1 in alter-ego form", () => {
    let s = quiet(begin(game(setup({ stage: 4, records: ["nornStone"] }))));
    if (s.player.form !== "hero") s = finish(command(s, { type: "FLIP" }));
    const stone = allies(s).find((p) => p.code === NORN_STONE)!;
    s.player.exhausted = true;
    s = finish(
      command(s, {
        type: "ABILITY",
        id: stone.id,
        action: "mts-norn-ready",
      } as never),
      first,
    );
    expect(s.player.exhausted).toBe(false);
    expect(allies(s).find((p) => p.id === stone.id)!.code).toBe(NORN_STONE_B);
    s.player.flipped = false;
    s = finish(command(s, { type: "FLIP" }), first);
    s.player.hp -= 3;
    const hp = s.player.hp;
    s = finish(
      command(s, {
        type: "ABILITY",
        id: stone.id,
        action: "mts-norn-heal",
      } as never),
      first,
    );
    expect(s.player.hp).toBe(hp + 1);
    expect(allies(s).find((p) => p.id === stone.id)!.exhausted).toBe(true);
  });

  it("Lady Sif readies for a physical resource; Fandral's thwart ignores crisis; Hogun's attacks pierce", () => {
    let s = quiet(begin(game(setup({ stage: 2 }))));
    const put = (code: string) => {
      const p = makePiece(s, code);
      p.ownerId = s.activePlayerId;
      s.player.inPlay.push(p);
      return p;
    };
    const sif = put(LADY_SIF);
    sif.exhausted = true;
    const strength = makePiece(s, "01090");
    strength.ownerId = s.activePlayerId;
    s.player.hand.push(strength);
    s = command(s, { type: "ABILITY", id: sif.id, action: "mts-sif" } as never);
    s = finish(pay(s, [strength]), first);
    expect(allies(s).find((p) => p.id === sif.id)!.exhausted).toBe(false);
    // Hack Sanctuary's Computer carries a crisis icon.
    const fandral = put(FANDRAL);
    s.scheme.threat = 5;
    const threat = s.scheme.threat;
    s = command(s, {
      type: "ABILITY",
      id: fandral.id,
      action: "thwart",
    } as never);
    expect(s.prompt?.options.some((o) => o.id === "main")).toBe(true);
    s = finish(command(s, { type: "CHOOSE", id: "main" }), first);
    expect(s.scheme.threat).toBe(Math.max(0, threat - 3));
    const hogun = put(HOGUN);
    const target = makePiece(s, "01103");
    target.engagedWith = s.activePlayerId;
    target.tough = true;
    s.minions.push(target);
    s = command(s, {
      type: "ABILITY",
      id: hogun.id,
      action: "attack",
    } as never);
    s = finish(command(s, { type: "CHOOSE", id: target.id }), first);
    const hit = s.minions.find((m) => m.id === target.id);
    expect(!hit || (!hit.tough && hit.damage > 0)).toBe(true);
  });

  it("Black Swan engages each new first player, who discards a card", () => {
    let s = quiet(
      begin(
        game(setup({ stage: 2, records: ["blackSwan"] }), "thanos", [
          "spider_man",
          "she_hulk",
        ]),
      ),
    );
    const swan = s.minions.find((m) => m.code === BLACK_SWAN)!;
    expect(swan.engagedWith).toBe(s.players[0].id);
    const second = s.players[1].id;
    const before = seatView(s, second).player.hand.length;
    s.firstPlayerId = second;
    s = finish(native(s), first);
    expect(s.minions.find((m) => m.id === swan.id)!.engagedWith).toBe(second);
    expect(seatView(s, second).player.hand.length).toBe(before - 1);
  });

  it("Jormungand leaves the game when Loki is defeated; the next Loki has his own hit points", () => {
    let s = quiet(begin(game(setup({ stage: 4 }))));
    const base = s.villain.maxHp;
    s = defeat(s, DUNGEONS, first);
    expect(s.villain.maxHp).toBe(base + 4);
    s = native(s, { type: "damage", target: s.villain.id, amount: 99 });
    s = finish(s, first);
    expect(codes(s.removed)).toContain(JORMUNGAND);
    expect(s.attachments.some((p) => p.code === JORMUNGAND)).toBe(false);
    if (s.phase !== "won") expect(s.villain.hp).toBe(s.villain.maxHp);
  });

  it("captive allies: each player chooses one; Volstagg enters with toughness", () => {
    let s = quiet(begin(game(setup({ stage: 4 }))));
    s = defeat(s, DUNGEONS, (v) =>
      v.prompt?.title === "Open the Dungeons" ? VOLSTAGG : first(v),
    );
    const volstagg = allies(s).find((p) => p.code === VOLSTAGG)!;
    expect(volstagg.tough).toBe(true);
    expect(volstagg.ownerId).toBe(s.activePlayerId);
  });

  it("expert campaign: recorded hit points, healing by an acceleration token, Tower Defense's choice of main scheme", () => {
    const full = game(setup({ stage: 2 }));
    expect(
      game(setup({ stage: 2, expert: true, seats: [{ hp: 5 }] })).player.hp,
    ).toBe(5);
    const healed = game(
      setup({ stage: 2, expert: true, seats: [{ healed: true }] }),
    );
    expect(healed.player.hp).toBe(full.player.hp);
    expect(healed.encounter.acceleration).toBe(full.encounter.acceleration + 1);
    const tower = game(
      setup({ stage: 1, expert: true, seats: [{ healed: true }] }),
    );
    const plainTower = game(setup({ stage: 1 }));
    expect(tower.encounter.acceleration).toBe(
      plainTower.encounter.acceleration,
    );
    let s = tower;
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    s = finish(s, (v) =>
      v.prompt?.title === "Expert campaign" ? "corvus" : first(v),
    );
    expect(s.mtsCampaign?.towerTokens).toEqual({ corvus: 1 });
  });

  it("victory facts: Attack on Knowhere 1B, The Infinity Stones 1B and a Damaged Avengers Tower", () => {
    const maw = game(setup());
    expect(mtsCampaignOutcome(maw).knowhere).toBe(false);
    maw.ebonyMaw!.currentMain.code = "21075b";
    expect(mtsCampaignOutcome(maw).knowhere).toBe(true);
    const thanos = game(setup({ stage: 2 }));
    expect(mtsCampaignOutcome(thanos).stones).toBe(false);
    thanos.thanos!.currentMain.code = "21115b";
    expect(mtsCampaignOutcome(thanos).stones).toBe(true);
    const tower = game(setup({ stage: 1 }));
    expect(mtsCampaignOutcome(tower).towerDamaged).toBe(false);
    tower.environments!.find((p) => p.code === "21100a")!.code = "21100b";
    expect(mtsCampaignOutcome(tower).towerDamaged).toBe(true);
  });
});
