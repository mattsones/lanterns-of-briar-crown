import type { Companion, Player } from "./types";
import type { CompanionAbility } from "./companions";
import { completeClaspLesson } from "./companionGrowth";
import { learnEquipmentRecipe } from "./equipmentCrafting";

export const CLASP_LESSONS = {
  rowan: { id: "guardians_knot", name: "Guardian’s Knot", line: "Rowan loops the binding twice. “Leave a little iron for the one walking beside you.”" },
  tilda: { id: "second_thought", name: "The Second Thought", line: "Tilda turns the clasp over. “See? No snagging on fences. That took three attempts.”" },
  moss: { id: "last_light", name: "The Last Light", line: "Moss closes your hand around the clasp. “A stone holds a little warmth long after sunset.”" },
} as const;

export function finishCompanionRest(player: Player, companion: Companion) {
  const rested = player.lastLightSpent ? { ...player, lastLightSpent: false } : player;
  const teacher = completeClaspLesson(companion);
  const lesson = teacher !== companion && teacher.id ? CLASP_LESSONS[teacher.id] : undefined;
  if (!lesson) return { player: rested, companion, lesson: undefined };
  const taught = learnEquipmentRecipe(rested, lesson.id);
  return { player: taught, companion: teacher, lesson: taught === rested ? undefined : lesson };
}

// Keep one-use effects on the battle, never on a saved companion.
export type CompanionTrainingState = {
  defended?: boolean;
  supported?: boolean;
  attacked?: boolean;
  lastFeintTarget?: string;
  switched?: boolean;
  duelistUsed?: boolean;
};

export function trainedCommand(
  companion: Companion, hero: Pick<Player, "hp" | "maxHp">, ability: CompanionAbility,
  previous: CompanionTrainingState = {}, target?: { battleId: string; hp: number; maxHp: number },
) {
  const state = { ...previous };
  const effect = { ...ability.effect };
  const path = companion.level >= 5 ? companion.futurePath : null;
  let companionGuard = 0, guardStrip = 0, extraWeaken = 0, bonusDamage = 0;
  let clearShaken = false;
  if (ability.command === "Defend Me" && !state.defended) {
    state.defended = true;
    if (companion.level >= 2) {
      if (companion.id === "tilda") extraWeaken = 1;
      else if (effect.heroGuard) effect.heroGuard++;
    }
    if (path === "bulwark") companionGuard = 2;
  } else if (ability.command === "Use Support Skills" && !state.supported) {
    state.supported = true;
    clearShaken = companion.id === "moss" && companion.level >= 4;
    if (path === "bannerguard") {
      effect.heroHeal += 2;
      effect.companionHeal += 2;
    }
    if (path === "trickrunner") effect.weaken = true;
    if (path === "wayhealer") {
      if (hero.maxHp - hero.hp >= companion.maxHp - companion.hp) effect.heroHeal += 3;
      else effect.companionHeal += 3;
    }
  } else if (ability.command === "Attack Freely" && target) {
    if (companion.id === "rowan" && companion.level >= 4) guardStrip = 1;
    if (companion.id === "tilda" && companion.level >= 4) {
      if (state.lastFeintTarget && state.lastFeintTarget !== target.battleId && !state.switched) {
        state.switched = true;
        bonusDamage += 2;
      }
      state.lastFeintTarget = target.battleId;
      if (path === "duelist" && target.hp < target.maxHp && !state.duelistUsed) {
        state.duelistUsed = true;
        bonusDamage += 2;
      }
    }
    if (path === "veilseer" && !state.attacked) effect.weaken = true;
    state.attacked = true;
  }
  return { state, effect, companionGuard, guardStrip, extraWeaken, bonusDamage, clearShaken };
}
