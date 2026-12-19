import type { RollSpec, SkillCheckResult, StatBlock } from "./types";

export function successPercent(bonus: number, dc: number): number {
  let passes = 0;
  for (let a = 1; a <= 6; a++)
    for (let b = 1; b <= 6; b++)
      if (a + b + bonus >= dc) passes++;
  return Math.round(100 * passes / 36);
}

export function resolveRoll({ count, sides, bonus = 0 }: RollSpec) {
  const rolls = Array.from({ length: count }, () => Math.max(1, Math.ceil(Math.random() * sides)));
  return {
    rolls,
    total: rolls.reduce((a, b) => a + b, 0) + bonus,
    notation: `${count}d${sides}${bonus > 0 ? `+${bonus}` : bonus < 0 ? bonus : ""}`,
  };
}

export function resolveSkillCheck(stats: StatBlock, stat: string, dc: number, aid?: { name: string; bonus: number }): SkillCheckResult {
  // Save the sum in the original roll field so completed d20 checks never need rerolling.
  const d6 = () => Math.max(1, Math.ceil(Math.random() * 6));
  const first = d6();
  const second = d6();
  const roll = first + second;
  const bonus = (stats?.[stat] ?? 0) + (aid?.bonus ?? 0);
  const total = roll + bonus;
  return {
    stat,
    dc,
    roll,
    bonus,
    total,
    success: total >= dc,
    label: `${stat} Check: 2d6 (${first} + ${second}) + ${bonus} = ${total} vs ${dc}${aid ? ` (includes ${aid.name} +${aid.bonus})` : ""}`,
  };
}

export function checkSummary(check: SkillCheckResult) {
  return `${check.success ? "Success" : "Complication"} — ${check.label}`;
}
