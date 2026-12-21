import { BASE_STATS } from "../data/character";
import { ITEM_DB } from "../data/items";
import { SKILL_DB } from "../data/skills";
import type { Player, StatBlock } from "./types";

function skillScaling(stats: StatBlock, skill) {
  const attributes: string[] = skill.stats || [];
  const total = attributes.reduce((sum, stat) => sum + (stats?.[stat] || 0), 0);
  const divisor = skill.divisor || 2;
  return { attributes, divisor, base: skill.baseBonus || 0, steps: Math.floor(total / divisor) };
}

export function getSkillBonus(stats: StatBlock, skill) {
  const { base, steps } = skillScaling(stats, skill);
  return base + steps;
}

// The pack previews the same attribute breakpoints used when resolving a hit.
export function weaponFormula(skill, stats: StatBlock) {
  const { attributes, divisor, base, steps } = skillScaling(stats, skill);
  const combined = attributes.length > 1;
  const term = combined ? "(" + attributes.join(" + ") + ")" : attributes[0];
  const dice = (skill.count || 1) + "d" + (skill.sides || 6);
  return {
    formula: dice + (base ? " + " + base : "") + " + " + term + " ÷ " + divisor,
    threshold: "Round down. Next +1 damage at " + (steps + 1) * divisor + (combined ? " combined." : " " + term + "."),
  };
}

export function getSkillNotation(skill, stats: StatBlock = BASE_STATS) {
  if (!skill) return "";
  const cooldownText = skill.cooldown ? ` • Cooldown ${skill.cooldown}` : "";
  if (skill.kind === "guardHeal") {
    const bonus = getSkillBonus(stats, skill);
    return `Heal ${skill.baseHeal + bonus} • Guard ${skill.baseGuard + bonus}${cooldownText}`;
  }
  return `${skill.count || 1}d${skill.sides || 6}+${getSkillBonus(stats, skill)}${cooldownText}`;
}

export function buildCombatSkill(skillId: string, stats: StatBlock = BASE_STATS) {
  const skill = SKILL_DB[skillId];
  if (!skill) return null;
  const computedBonus = getSkillBonus(stats, skill);
  return {
    ...skill,
    computedBonus,
    spec: skill.kind === "attack" ? { count: skill.count || 1, sides: skill.sides || 6, bonus: computedBonus } : null,
    description: `${getSkillNotation(skill, stats)} • ${skill.description}`,
  };
}

export function getEquippedSkillIds(player?: Partial<Player> | null) {
  return [
    ...new Set(
      Object.values(player?.equipment || {}).flatMap((itemId) => (itemId ? ITEM_DB[itemId]?.skills || [] : [])),
    ),
  ];
}
