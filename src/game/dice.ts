import type { Companion, RollSpec, SkillCheckResult, StatBlock } from "./types";
import { fieldAssistance, keepBestTwo } from "./fieldAssistance";

export function successPercent(bonus: number, dc: number, assisted = false): number {
  let passes = 0;
  for (let a = 1; a <= 6; a++)
    for (let b = 1; b <= 6; b++)
      for (let c = 1; c <= (assisted ? 4 : 1); c++)
        if ((assisted ? keepBestTwo(a, b, c).roll : a + b) + bonus >= dc) passes++;
  return Math.round(100 * passes / (assisted ? 144 : 36));
}

export function resolveRoll({ count, sides, bonus = 0 }: RollSpec) {
  const rolls = Array.from({ length: count }, () => Math.max(1, Math.ceil(Math.random() * sides)));
  return {
    rolls,
    total: rolls.reduce((a, b) => a + b, 0) + bonus,
    notation: `${count}d${sides}${bonus > 0 ? `+${bonus}` : bonus < 0 ? bonus : ""}`,
  };
}

export function resolveSkillCheck(stats: StatBlock, stat: string, dc: number, aid?: { name: string; bonus: number },
  onRoll?: (check: SkillCheckResult, faces: [number,number]) => void, companion?: Companion | null): SkillCheckResult {
  // Save the sum in the original roll field so completed d20 checks never need rerolling.
  const d6 = () => Math.max(1, Math.ceil(Math.random() * 6));
  const first = d6();
  const second = d6();
  const name = fieldAssistance(companion, stat, aid);
  const d4 = name ? Math.max(1, Math.ceil(Math.random() * 4)) : 0;
  const { roll, replaced } = keepBestTwo(first, second, d4);
  const dice = name
    ? `2d6 (${first} + ${second}), ${name} d4 (${d4}) ${replaced === null ? "unused" : "replaces " + [first, second][replaced]}, best two ${roll}`
    : `2d6 (${first} + ${second})`;
  const bonus = (stats?.[stat] ?? 0) + (aid?.bonus ?? 0);
  const total = roll + bonus;
  const result = {
    stat,
    dc,
    roll,
    bonus,
    total,
    success: total >= dc,
    ...(name ? { assistance: { name, d4, replaced } } : {}),
    label: `${stat} Check: ${dice} + ${bonus} = ${total} vs ${dc}${aid ? ` (includes ${aid.name} +${aid.bonus})` : ""}`,
  };
  onRoll?.(result,[first,second]);
  return result;
}

export function checkSummary(check: SkillCheckResult) {
  return `${check.success ? "Success" : "Complication"} — ${check.label}`;
}
