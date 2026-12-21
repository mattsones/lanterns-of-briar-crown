import { BASE_STATS } from "../data/character";
import { ITEM_DB } from "../data/items";
import type { Player, StatBlock } from "./types";

export function addBonuses(base: StatBlock, bonuses: Partial<StatBlock> = {}) {
  const next = { ...base };
  Object.entries(bonuses).forEach(([stat, value]) => {
    next[stat] = (next[stat] || 0) + (value || 0);
  });
  return next;
}

export function getDerivedStats(player?: Partial<Player> | null) {
  let stats = { ...((player?.baseStats as StatBlock) || BASE_STATS) };
  Object.values(player?.equipment || {}).forEach((itemId) => {
    if (itemId && ITEM_DB[itemId]?.bonuses) stats = addBonuses(stats, ITEM_DB[itemId].bonuses);
  });
  return stats;
}

// Saves before equipment Vitality stored only permanent HP. Track the portion
// already included so reloading and swapping preserve earned HP at every level.
export function syncEquipmentHp(player: Player): Player {
  const equipmentHpBonus = Object.values(player.equipment).reduce(
    (total, id) => total + (id ? ITEM_DB[id]?.bonuses?.Vitality ?? 0 : 0) * 2,
    0,
  );
  const previous = player.equipmentHpBonus ?? 0;
  if (previous === equipmentHpBonus) return player;
  const maxHp = player.maxHp - previous + equipmentHpBonus;
  return { ...player, equipmentHpBonus, maxHp, hp: Math.min(player.hp, maxHp) };
}

export function formatBonuses(bonuses: Partial<StatBlock> = {}) {
  return Object.entries(bonuses).map(([stat, value]) => `${stat} +${value}`).join(" • ");
}
