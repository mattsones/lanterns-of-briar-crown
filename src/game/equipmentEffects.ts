import { hasEquippedRecipe as wears } from "./equipmentCrafting";
import { ITEM_DB } from "../data/items";
import type { Player } from "./types";

export function weaponFitting(player: Player, move: string, guard: number, afterSignature: boolean) {
  const isWeapon = move === "strike" || ITEM_DB[player.equipment.weapon]?.skills?.includes(move);
  const combo = isWeapon && afterSignature && wears(player,"counterbalanced_grip") ? 2 : 0;
  const edge = isWeapon && !guard && wears(player,"thornbound_edge") ? 2 : 0;
  const strip = isWeapon && wears(player,"gatebreaker_fitting") ? Math.min(guard,3) : 0;
  return { bonus: combo + edge, strip, note: [
    combo && "Counterbalanced Grip +2", edge && "Thornbound Edge +2", strip && "Gatebreaker strips " + strip + " Guard",
  ].filter(Boolean).join(" · ") };
}

export function itemHeal(player: Player, amount: number) {
  return amount && wears(player,"silverleaf_lining") ? amount + 2 : amount;
}

export function moonmintHeal(player: Player, defeatedBefore: number, newKills: number) {
  return wears(player,"moonmint_cushioning") ? 2 * Math.min(newKills, Math.max(0,2-defeatedBefore)) : 0;
}

const thornFoes = new Set(["Thorncoat Ruffian","Thorny Hound","Briar Knot Warden","Briar Roadwatcher",
  "Thorn-Collared Hound","Thornseal Guard","Thornroot Sentry"]);
const melee = new Set(["Wild Charge","Knife Rush","Snap Lunge","Claw Flurry","Root Snap","Pack Rush",
  "Gnawing Lunge","Root-Cracking Bite","Denward Shoulder","Chain Slam","Thorn Lash","Scrape Mark",
  "Collar-Snap","Forced Lunge","Bar the Route","Seal-Cloth Strike","Seal-Cloth Feint","Thornseal Bash",
  "Tusk Sweep","Briar Sweep"]);

export type ArmorState = {
  ironHits?: number; thornHits?: number; secondThought?: boolean; thorncrest?: boolean;
  knotUsed?: boolean; knotGuard?: number;
};

// Each enemy turn gets its own copy. A clasp can change the result of a later
// attack in the same turn. Only the unspent Guard carries into the next turn.
export function defendRound(player: Player, previous: ArmorState = {}) {
  const state = {...previous};
  const logs: string[] = [];
  let hp = player.hp, spent = !!player.lastLightSpent;
  let retaliate: string | null = null;
  const activeGuard = state.knotGuard || 0;
  state.knotGuard = 0;
  function heroHit(enemy: {name:string;intent:string;battleId:string}, hit: {note:string;power:number;dodged:boolean}, base:number, defense:number) {
    if (hit.dodged || hp <= 0) return {damage:0, dodged:hit.dodged};
    if (hit.note === "Partial dodge" && !state.secondThought && wears(player,"second_thought")) {
      state.secondThought = true;
      logs.push("The Second Thought turns a partial dodge into a full dodge.");
      return {damage:0, dodged:true};
    }
    let power = hit.power;
    if (hit.note === "Critical hit" && wears(player,"bristle_padding")) {
      power -= Math.ceil((power-base)/2);
      logs.push("Bristle Padding softens the critical hit.");
    }
    let damage = Math.max(1,power-defense);
    if ((state.ironHits || 0) < 3 && wears(player,"ironroot_reinforcement")) {
      state.ironHits = (state.ironHits || 0)+1;
      logs.push("Ironroot Reinforcement absorbs " + Math.min(damage,2) + ".");
      damage = Math.max(0,damage-2);
    }
    if (damage && (state.thornHits || 0)<2 && thornFoes.has(enemy.name) && wears(player,"briarproof_weave")) {
      state.thornHits = (state.thornHits || 0)+1;
      logs.push("Briarproof Weave absorbs 1.");
      damage--;
    }
    if (damage && !retaliate && melee.has(enemy.intent) && wears(player,"briarspike_plating")) {
      retaliate = enemy.battleId;
      logs.push("Briarspike Plating strikes " + enemy.name + " for 2.");
    }
    if (damage >= hp && !spent && wears(player,"last_light")) {
      spent = true;
      damage = hp - 1;
      logs.push("The Last Light leaves you at 1 HP. Rest to renew it.");
    }
    hp = Math.max(0,hp-damage);
    return {damage, dodged:false};
  }
  function companionHit(before:number, max:number, damage:number) {
    if (!state.knotUsed && before >= max/2 && before-damage > 0 && before-damage < max/2 && wears(player,"guardians_knot")) {
      state.knotUsed = true;
      state.knotGuard = 4;
      logs.push("Guardian’s Knot grants your companion 4 Guard.");
    }
  }
  function shaken(amount:number) {
    if (amount > 0 && !state.thorncrest && wears(player,"thorncrest")) {
      state.thorncrest = true;
      logs.push("Thorncrest prevents Shaken.");
      return 0;
    }
    return amount;
  }
  return { state, logs, heroHit, companionHit, shaken, guard: () => activeGuard + state.knotGuard,
    counter: () => retaliate, spent: () => spent };
}
