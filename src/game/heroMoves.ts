import type { StatBlock } from "./types";

export type AttackProperty = "Accurate" | "Unerring" | "Heavy" | "Sweeping" | "Keen" | "Devastating";

type StartingMove = {
  id: string;
  name: string;
  kind: "attack";
  spec: { count: number; sides: number; bonus: number };
  notation: string;
  description: string;
  property?: AttackProperty;
  signature?: boolean;
  pierce?: boolean;
  weaken?: boolean;
  grantGuard?: number;
  healAlly?: number;
  burn?: number;
  expose?: number;
};

type Signature = Pick<StartingMove, "id" | "name" | "property" | "pierce" | "weaken" |
  "grantGuard" | "healAlly" | "burn" | "expose"> & {
  stats: readonly [string, string];
  effect: string;
};

function signatureFor(raceId: string, strength: number): Signature {
  switch (raceId) {
    case "stonekin":
      return {
        id: "stonewall_bash", name: "Stonewall Bash", stats: ["Guard", "Grit"],
        grantGuard: strength, effect: `Gain ${strength} Guard on contact.`,
      };
    case "sylvan":
      return {
        id: "leafstep_strike", name: "Leafstep Strike", stats: ["Agility", "Instinct"],
        pierce: true, effect: "Slip past basic defense. Temporary Guard still absorbs damage.",
      };
    case "emberling":
      return {
        id: "kindled_blow", name: "Kindled Blow", stats: ["Might", "Will"],
        burn: strength + 2, effect: `Leave embers for +${strength + 2} damage on the next hit against this foe.`,
      };
    case "tideborn":
      return {
        id: "turning_tide", name: "Turning Tide", stats: ["Instinct", "Heart"],
        healAlly: strength + 1, effect: `Heal a conscious companion for ${strength + 1} HP, or yourself if fighting alone.`,
      };
    case "cloudling":
      return {
        id: "guststep", name: "Guststep", stats: ["Agility", "Precision"],
        property: "Sweeping", effect: "Sweeping • Cannot be fully dodged. Keep ¾ power on a partial dodge.",
      };
    case "mossback":
      return {
        id: "rootbound_slam", name: "Rootbound Slam", stats: ["Vitality", "Guard"],
        weaken: true, effect: "Weaken this foe’s next attack by 2.",
      };
    case "moonmark":
      return {
        id: "glimmer_strike", name: "Glimmer Strike", stats: ["Wit", "Will"],
        property: "Keen", expose: strength + 1,
        effect: `Keen • More critical hits. Expose this foe for +${strength + 1} on the next hit.`,
      };
    default:
      return {
        id: "focus_step", name: "Focus Step", stats: ["Precision", "Wit"],
        property: "Accurate", effect: "Accurate • Harder to dodge.",
      };
  }
}

function attack(
  move: Omit<StartingMove, "kind" | "spec" | "description" | "notation">,
  count: number, sides: number, bonus: number, detail: string,
): StartingMove {
  const notation = `${count}d${sides}+${bonus}`;
  return { ...move, kind: "attack", spec: { count, sides, bonus }, notation, description: `${notation} • ${detail}` };
}

/** Pass stats including gear. Rebuild on level-up or equipment change, never persist rolls in a save. */
export function buildHeroMoves(raceId: string, level: number, stats: StatBlock): [StartingMove, StartingMove] {
  const tier = Math.min(3, Math.max(0, Math.floor((level - 1) / 2)));
  const strike = attack(
    { id: "strike", name: "Strike" }, 1, 6 + tier * 2, 2 + Math.floor(stats.Might / 2),
    "Might • A dependable blow.",
  );
  // Smaller dice leave room for a useful secondary effect. Keep gear scaling
  // modest because defensive gear already rewards the same attributes twice.
  const { stats: [first, second], effect, ...move } = signatureFor(raceId, 1 + Math.floor(tier / 2));
  const total = stats[first] + stats[second];
  const twin = move.id === "guststep";
  const divisor = twin ? 4 : move.id === "focus_step" ? 2 : 3;
  const signature = attack(
    { ...move, signature: true }, twin ? 2 : 1, twin ? 3 + tier : 4 + tier * 2, Math.floor(total / divisor),
    `${first} + ${second} • ${effect}`,
  );
  return [strike, signature];
}
