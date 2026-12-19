import type { AttackProperty } from "./heroMoves";

export type CombatTraits = { Agility: number; Precision: number; Instinct: number };

// Chapter 1 foes never reach the full-dodge threshold against a starting hero.
export function enemyTraits(id: string): CombatTraits {
  switch (id) {
    case "briar_cargo_runner":
    case "tunnel_rat":
    case "false_sign_scratcher":
      return { Agility: 5, Precision: 3, Instinct: 3 };
    case "bracken_voss":
    case "crown_whisperer":
      return { Agility: 4, Precision: 5, Instinct: 4 };
    case "thornroot_sentry":
    case "seal_forged_sentry":
    case "rainroot_tusker":
      return { Agility: 1, Precision: 3, Instinct: 2 };
    case "bramble_boar":
    case "thorncoat_ruffian":
    case "thorny_hound":
    case "rustroot_skulk":
    case "briar_knot_warden":
      return { Agility: 2, Precision: 3, Instinct: 0 };
    default:
      return { Agility: 3, Precision: 3, Instinct: 2 };
  }
}

export function contactOdds(agility: number, precision: number, instinct: number,
  property?: AttackProperty, lastDodge = false) {
  const gap = agility - precision + (property === "Heavy" ? 1 : property === "Accurate" ? -2 : 0);
  const evade = property === "Unerring" ? 0 : Math.min(45, Math.max(0, 10 + 5 * gap));
  const full = !lastDodge && gap >= 2 && evade && property !== "Sweeping" ? 5 : 0;
  const critical = Math.min(10, instinct + (property === "Keen" ? 3 : 0));
  return { full, partial: evade - full, critical };
}

// One sample per action, even for multiple dice. Crit chance is conditional on a normal hit.
export function contact(power: number, odds: ReturnType<typeof contactOdds>, sample: number, property?: AttackProperty) {
  const n = sample * 100;
  const evade = odds.full + odds.partial;
  if (n < odds.full) return { power: 0, dodged: true, note: "Full dodge" };
  if (n < evade) return { power: Math.max(1, Math.floor(power * (property === "Sweeping" ? .75 : .5))), dodged: false, note: "Partial dodge" };
  if (odds.critical && n >= 100 - (100 - evade) * odds.critical / 100)
    return { power: Math.floor(power * (property === "Devastating" ? 2 : 1.5)), dodged: false, note: "Critical hit" };
  return { power, dodged: false, note: "" };
}

export function shakenPenalty(penalty: number, grit: number) {
  return Math.max(0, penalty - Math.max(0, Math.floor((grit - 3) / 2)));
}
