import { resolveEnemyIntentEffects, type BattleEnemy } from "./battle";
import { getCompanionCommandAbility, isCompanionConscious } from "./companions";
import type { Companion } from "./types";

// Briarhold's formation protects the next exchange, not every later exchange.
// Older chapters retain their existing Guard-pool behavior.
export function resolveBriarholdBossIntentEffects(enemies: BattleEnemy[]) {
  const result = resolveEnemyIntentEffects(enemies.map(enemy => ({ ...enemy, guard: 0 })));
  const exposed = enemies.filter(enemy => enemy.hp > 0 && (enemy.guard || 0) > 0 &&
    !result.enemies.find(next => next.battleId === enemy.battleId)?.guard);
  if (exposed.length) result.logs.unshift(`The previous Guard falls away from ${exposed.map(enemy => enemy.name).join(" and ")}.`);
  return result;
}

export function getBriarholdCompanionAbility(companion?: Partial<Companion> | null, heart = 0) {
  const ability = getCompanionCommandAbility(companion);
  if (ability?.name === "Shielding Step") {
    return { ...ability, description: "Rowan grants 4 Guard and pushes aside up to 2 enemy Guard when you hit." };
  }
  if (ability?.name === "Field Mending" && heart >= 4) {
    const boost = Math.min(2, Math.floor(heart / 4));
    return {
      ...ability,
      description: `Heart helps Moss restore ${4 + boost} HP to you and ${2 + boost} HP to himself.`,
      effect: { ...ability.effect, heroHeal: 4 + boost, companionHeal: 2 + boost },
    };
  }
  if (ability?.name !== "Pocket Tricks") return ability;
  return {
    ...ability,
    description: "Uses the route-table cover to deal 1d4 damage and give both party members 4 Guard.",
    effect: { ...ability.effect, heroGuard: 4 },
  };
}

// At the Crown Table, Rowan can hold a shield out of the way for a blow.
// Only offsets actual Guard. A hammer already breaks it all on its own.
export function shieldAssist(companion: Companion, guard: number, bossFight: boolean) {
  if (!bossFight || !guard || !isCompanionConscious(companion)) return 0;
  return getCompanionCommandAbility(companion)?.name === "Shielding Step" ? Math.min(2, guard) : 0;
}

export function getBriarholdCompanionGuard(
  companion: Companion | undefined, heroGuard: number, bossFight: boolean,
) {
  if (!bossFight || !isCompanionConscious(companion)) return 0;
  const sharedGuard = getBriarholdCompanionAbility(companion)?.effect.heroGuard || 0;
  return heroGuard >= sharedGuard ? sharedGuard : 0;
}
