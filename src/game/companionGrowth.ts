import { COMPANION_XP_THRESHOLDS } from "../data/companions";
import { isCompanionConscious } from "./companions";
import { getCompanionGrowthPreview } from "./progression";
import type { Companion } from "./types";

const maxLevel = COMPANION_XP_THRESHOLDS.length;

// The original rewards only accumulated XP. Some older checkpoints also
// granted a level and extra HP independently, so preserve both as floors.
export function normalizeCompanionGrowth(c: Companion): Companion {
  const paths = getCompanionGrowthPreview(c.id);
  if (!paths.length) return c;
  const previous = Number.isInteger(c.level) ? Math.min(maxLevel, Math.max(1, c.level)) : 1;
  const xp = Math.max(COMPANION_XP_THRESHOLDS[previous - 1], Number.isSafeInteger(c.xp) ? c.xp : 0);
  const level = COMPANION_XP_THRESHOLDS.filter(threshold => xp >= threshold).length;
  const hpGain = previous < 2 && level >= 2 ? 2 : 0;
  const futurePath = level === maxLevel && paths.some(path => path.id === c.futurePath) ? c.futurePath : null;
  return {
    ...c, level, xp, futurePath,
    maxHp: c.maxHp + hpGain,
    hp: c.hp > 0 ? c.hp + hpGain : c.hp,
    ...(level > previous ? { levelUpFrom: c.levelUpFrom ?? previous } : {}),
    // False distinguishes a completed lesson from an older save with no lesson field.
    ...(level >= 3 ? { claspLessonPending: c.claspLessonPending ?? true } : {}),
    ...(level === maxLevel ? { specializationPending: !futurePath } : {}),
  };
}

export function awardCompanionXp(c: Companion, amount: number): Companion {
  if (!c.id || !c.recruited || !Number.isSafeInteger(amount) || amount <= 0) return c;
  return normalizeCompanionGrowth({ ...c, xp: c.xp + amount });
}

export function awardCompanionVictory(c: Companion, amount = 8): Companion {
  return isCompanionConscious(c) ? awardCompanionXp(c, amount) : c;
}

// Use one event ID across mutually exclusive routes. Story flags must also
// close the encounter globally so swapping companions cannot replay it.
export function awardCompanionMilestone(c: Companion, eventId: string, amount: number): Companion {
  if (!eventId || !isCompanionConscious(c) || c.rewardedMilestones?.includes(eventId)) return c;
  const next = awardCompanionXp(c, amount);
  return next === c ? c : { ...next, rewardedMilestones: [...(c.rewardedMilestones ?? []), eventId] };
}

export function acknowledgeCompanionGrowth(c: Companion): Companion {
  if (!c.levelUpFrom) return c;
  const { levelUpFrom, ...rest } = c;
  return rest;
}

export function completeClaspLesson(c: Companion): Companion {
  return c.claspLessonPending && isCompanionConscious(c) ? { ...c, claspLessonPending: false } : c;
}

export function chooseCompanionSpecialization(c: Companion, pathId: string): Companion {
  if (c.level !== maxLevel || !c.specializationPending || c.futurePath ||
      !getCompanionGrowthPreview(c.id).some(path => path.id === pathId)) return c;
  return { ...c, futurePath: pathId, specializationPending: false };
}
