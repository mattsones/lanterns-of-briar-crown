import { isCompanionConscious } from "./companions";
import type { Companion, CompanionId } from "./types";

export const FIELD_ASSISTS: Record<string, {
  name: string; stats: readonly [string, string]; companion: string;
}> = {
  rowan: { name: "Shoulder to Shoulder", stats: ["Might", "Grit"], companion: "Rowan" },
  tilda: { name: "Quick Hands", stats: ["Agility", "Precision"], companion: "Tilda" },
  moss: { name: "A Second Reading", stats: ["Wit", "Will"], companion: "Moss" },
} as const satisfies Record<CompanionId, unknown>;

export function fieldAssistance(
  companion: Partial<Companion> | null | undefined, stat: string, aid?: { name: string },
): string | null {
  if (!companion?.id || (companion.level ?? 0) < 7 || !isCompanionConscious(companion)) return null;
  const skill = FIELD_ASSISTS[companion.id];
  if (!skill?.stats?.includes(stat)) return null;
  // Keep guaranteed companion bonuses in preference to rolling a second benefit.
  const source = aid?.name?.split(" ")[0];
  if (source && Object.values(FIELD_ASSISTS).some(s => s.companion === source)) return null;
  return skill.companion;
}

export function keepBestTwo(first: number, second: number, d4: number) {
  const replaced: 0 | 1 | null = d4 <= Math.min(first, second) ? null : first <= second ? 0 : 1;
  return { replaced, roll: (replaced === 0 ? d4 : first) + (replaced === 1 ? d4 : second) };
}
