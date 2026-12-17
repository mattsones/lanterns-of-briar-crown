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

export function getBriarholdCompanionAbility(companion?: Partial<Companion> | null) {
  const ability = getCompanionCommandAbility(companion);
  if (ability?.name !== "Pocket Tricks") return ability;
  return {
    ...ability,
    description: "Uses the route-table cover to deal 1d4 damage and give both party members 4 Guard.",
    effect: { ...ability.effect, heroGuard: 4 },
  };
}

export function getBriarholdCompanionGuard(
  companion: Companion | undefined, heroGuard: number, bossFight: boolean,
) {
  if (!bossFight || !isCompanionConscious(companion)) return 0;
  const sharedGuard = getBriarholdCompanionAbility(companion)?.effect.heroGuard || 0;
  return heroGuard >= sharedGuard ? sharedGuard : 0;
}
