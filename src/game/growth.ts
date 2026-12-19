import { STAT_ORDER } from "../data/character";
import { addBonuses } from "./stats";
import type { Player, StatBlock } from "./types";

type Growth = { name: string; bonuses: StatBlock };

export function customGrowth(stats: string[]): Growth | null {
  if (stats.length !== 2 || stats[0] === stats[1] || !stats.every(stat => STAT_ORDER.includes(stat))) return null;
  return { name: "Custom", bonuses: { [stats[0]]: 1, [stats[1]]: 1 } };
}

export function growthHpGain(growth: Growth) {
  return 4 + 2 * (growth.bonuses.Vitality || 0);
}

// Apply only this level's changes. Legacy saves keep all previously earned HP.
export function applyHeroGrowth(player: Player, target: number, growth: Growth): Player {
  const { bonuses } = growth;
  if (!customGrowth(Object.keys(bonuses)) || !Object.values(bonuses).every(value => value === 1)) return player;
  if (!(target > 0 && player.xp >= target)) return player;
  const gain = growthHpGain(growth);
  const maxHp = player.maxHp + gain;
  return {
    ...player,
    level: player.level + 1,
    xp: player.xp - target,
    maxHp,
    hp: Math.min(maxHp, player.hp + gain),
    baseStats: addBonuses(player.baseStats, bonuses),
  };
}
