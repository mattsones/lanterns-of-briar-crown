import { enemyTraits } from "./contact";

export function tickCooldowns(cooldowns: Record<string, number> = {}) {
  return Object.fromEntries(
    Object.entries(cooldowns)
      .map(([id, value]) => [id, Math.max(0, (value || 0) - 1)] as const)
      .filter(([, value]) => value > 0),
  );
}

export type AttackSpec = { count: number; sides: number; bonus?: number };

export type EnemyIntentEffect = {
  guardSelf?: number;
  guardAlly?: number;
  heroAttackPenalty?: number;
  heroGuardBypass?: number;
  guardNarration?: string;
  shakenNarration?: string;
};

export type BattleEnemy = {
  battleId: string;
  name: string;
  icon?: string;
  artwork?: { src: string; alt: string };
  hp: number;
  maxHp: number;
  intent: string;
  intentA: string;
  intentB: string;
  currentAttackSpec: AttackSpec;
  attackA: AttackSpec;
  attackB: AttackSpec;
  currentEffect?: EnemyIntentEffect;
  effectA?: EnemyIntentEffect;
  effectB?: EnemyIntentEffect;
  guard?: number;
  traits?: import("./contact").CombatTraits;
  lastDodge?: boolean;
  followUp?: number;
  readsAttacks?: boolean;
  lastHeroMove?: string;
  anticipatedMove?: string;
  guardBroken?: boolean;
  weakened?: boolean;
};

export function prepareBattleEnemies(enemies: Omit<BattleEnemy, "battleId">[]): BattleEnemy[] {
  return enemies.map((enemy, index) => ({
    ...enemy,
    traits: enemy.traits ?? enemyTraits("default"),
    battleId: `enemy-${index + 1}`,
  }));
}

export function getLivingEnemies(enemies: BattleEnemy[] = []) {
  return enemies.filter((enemy) => enemy.hp > 0);
}

export function getSelectedBattleEnemy(
  enemies: BattleEnemy[] = [],
  selectedTargetId?: string | null,
) {
  return (
    enemies.find((enemy) => enemy.battleId === selectedTargetId && enemy.hp > 0) ||
    getLivingEnemies(enemies)[0] ||
    null
  );
}

// A trained opponent learns the hero's pattern independently. A companion's
// action, using supplies or selecting another foe doesn't erase that memory.
export function readAttack(enemy: BattleEnemy, move: string, power: number) {
  return enemy.readsAttacks && enemy.anticipatedMove === move ? Math.floor(power / 2) : power;
}

export function signatureOpening(enemy: BattleEnemy | null, skill: { id: string; signature?: boolean }) {
  return !!(enemy?.readsAttacks && enemy.guard && skill.signature &&
    enemy.lastHeroMove && enemy.lastHeroMove !== skill.id);
}

// An anticipated Guard breaker removes one point before normal absorption.
// A stronger installed fitting can still strip Guard, but the two never add.
export function attackGuard(enemy: BattleEnemy, skill: {id:string; guardBreak?:boolean; signature?:boolean},
  fittingStrip = 0, predictedStrip: number | null = 1) {
  const anticipated = !!(enemy.readsAttacks && enemy.anticipatedMove === skill.id);
  const predictedBreaker = anticipated && !!skill.guardBreak && predictedStrip !== null;
  const opening = signatureOpening(enemy, skill);
  const breaksGuard = (!!skill.guardBreak && !predictedBreaker) || opening;
  const strip = breaksGuard ? 0 : Math.min(enemy.guard || 0,
    Math.max(fittingStrip, predictedBreaker ? predictedStrip : 0));
  return { anticipated, predictedBreaker, opening, breaksGuard, strip };
}

export function damageBattleEnemy(
  enemies: BattleEnemy[],
  battleId: string,
  damage: number,
  effects: { weaken?: boolean; guardBreak?: boolean; dodged?: boolean; followUp?: number; heroMove?: string } = {},
) {
  return enemies.map((enemy) =>
    enemy.battleId === battleId
      ? (() => {
          const memory = enemy.readsAttacks && effects.heroMove ? {
            lastHeroMove: effects.heroMove,
            anticipatedMove: enemy.lastHeroMove === effects.heroMove ? effects.heroMove : undefined,
          } : {};
          if (effects.dodged) return { ...enemy, ...memory, lastDodge: true };
          const availableGuard = effects.guardBreak ? 0 : (enemy.guard || 0);
          const absorbed = Math.min(availableGuard, Math.max(0, damage));
          return {
            ...enemy,
            ...memory,
            ...(damage > 0 ? { lastDodge: false, followUp: effects.followUp || 0 } : {}),
            hp: Math.max(0, enemy.hp - Math.max(0, damage - absorbed)),
            guard: effects.guardBreak ? 0 : availableGuard - absorbed,
            weakened: !!effects.weaken || enemy.weakened,
            guardBroken: !!effects.guardBreak || enemy.guardBroken,
          };
        })()
      : enemy,
  );
}

export function resolveEnemyIntentEffects(enemies: BattleEnemy[]) {
  let nextEnemies = enemies.map((enemy) => ({ ...enemy }));
  let heroAttackPenalty = 0;
  const logs: string[] = [];

  getLivingEnemies(enemies).forEach((actingEnemy) => {
    const effect = actingEnemy.currentEffect;
    if (!effect) return;
    const guardedNames: string[] = [];

    if (effect.guardSelf) {
      nextEnemies = nextEnemies.map((enemy) =>
        enemy.battleId === actingEnemy.battleId
          ? { ...enemy, guard: Math.max(enemy.guard || 0, effect.guardSelf || 0) }
          : enemy,
      );
      guardedNames.push(actingEnemy.name);
    }

    if (effect.guardAlly) {
      const ally = getLivingEnemies(nextEnemies).find(
        (enemy) => enemy.battleId !== actingEnemy.battleId,
      );
      if (ally) {
        nextEnemies = nextEnemies.map((enemy) =>
          enemy.battleId === ally.battleId
            ? { ...enemy, guard: Math.max(enemy.guard || 0, effect.guardAlly || 0) }
            : enemy,
        );
        guardedNames.push(ally.name);
      }
    }

    if (guardedNames.length) {
      logs.push(`${actingEnemy.name} ${effect.guardNarration || "braces"}, granting ${effect.guardSelf || effect.guardAlly} Guard to ${guardedNames.join(" and ")}.`);
    }

    if (effect.heroAttackPenalty) {
      heroAttackPenalty = Math.max(heroAttackPenalty, effect.heroAttackPenalty);
      logs.push(`${actingEnemy.name} ${effect.shakenNarration || "breaks the hero's focus"}: Shaken, -${effect.heroAttackPenalty} damage on the next attack.`);
    }
  });

  return { enemies: nextEnemies, heroAttackPenalty, logs };
}

export function describeEnemyIntentEffect(enemy: BattleEnemy) {
  const effect = enemy.currentEffect;
  if (!effect) return null;
  const parts = [
    effect.guardSelf && effect.guardAlly
      ? `${effect.guardSelf} Guard to self + ally`
      : effect.guardSelf
        ? `${effect.guardSelf} Guard to self`
        : effect.guardAlly
          ? `${effect.guardAlly} Guard to ally`
          : null,
    effect.heroAttackPenalty
      ? `Shaken: -${effect.heroAttackPenalty} next attack`
      : null,
    effect.heroGuardBypass
      ? `bypasses ${effect.heroGuardBypass} party Guard`
      : null,
  ].filter(Boolean);
  return parts.join(" • ") || null;
}

export function rotateEnemyIntent(enemy: BattleEnemy): BattleEnemy {
  const usedIntentA = enemy.intent === enemy.intentA;
  return {
    ...enemy,
    intent: usedIntentA ? enemy.intentB : enemy.intentA,
    currentAttackSpec: usedIntentA ? enemy.attackB : enemy.attackA,
    currentEffect: usedIntentA ? enemy.effectB : enemy.effectA,
    weakened: false,
    guardBroken: false,
  };
}
