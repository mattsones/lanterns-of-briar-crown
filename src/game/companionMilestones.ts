import { areChapter5CaptivesGathered } from "./chapter5Progress";
import type { Chapter5SaveState } from "./chapter5Runtime";
import { awardCompanionMilestone } from "./companionGrowth";
import type { Companion } from "./types";

// The inner door opens on victory or with the key. Pay for the same event
// on both routes, before the Chapter 5 checkpoint is written.
export function awardRescueMilestones(companion: Companion, before: Chapter5SaveState, after: Chapter5SaveState) {
  let next = companion;
  if (!before.briarhold.innerDoorOpened && after.briarhold.innerDoorOpened)
    next = awardCompanionMilestone(next, "inner-post", 8);
  if (before.carriageStage !== "rescued" && after.carriageStage === "rescued")
    next = awardCompanionMilestone(next, "free-lio", 6);
  if (!areChapter5CaptivesGathered(before) && areChapter5CaptivesGathered(after))
    next = awardCompanionMilestone(next, "gather-captives", 6);
  return next;
}
