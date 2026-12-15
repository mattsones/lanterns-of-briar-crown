import type { Chapter5SaveState } from "../game/chapter5Runtime";
import type { Companion } from "../game/types";
import { CHAPTER_5_ACTION_NARRATIVE, getChapter5SceneParagraphs } from "./chapter5Narrative";

/** Save the context shown with the result so a reload reproduces the same beat. */
export function rememberChapter5Beat(previous: Chapter5SaveState, next: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  if (previous.view === "crown" && next.view === "crown" && !previous.brackenAnswered && next.brackenAnswered) {
    const earlier = getChapter5SceneParagraphs(previous, companion);
    return { ...next, beatContext: getChapter5SceneParagraphs(next, companion).filter(paragraph => !earlier.includes(paragraph)) };
  }
  if (!next.briarhold.entry || next.departed || !next.view || !next.feedback) {
    return next.beatContext === null ? next : { ...next, beatContext: null };
  }
  if (previous.node === next.node && previous.view === next.view &&
    previous.mapWaypoint === next.mapWaypoint && previous.feedback === next.feedback) return next;

  const paragraphs = getChapter5SceneParagraphs(next, companion);
  if (next.feedback === CHAPTER_5_ACTION_NARRATIVE.disableWorkshop || previous.hubInterlude && !next.hubInterlude) {
    return { ...next, beatContext: [] };
  }
  if (previous.node === next.node && previous.view === next.view) {
    const earlier = getChapter5SceneParagraphs(previous, companion);
    return { ...next, beatContext: paragraphs.filter(paragraph => !earlier.includes(paragraph)) };
  }
  if (next.view === "landing" && next.briarhold.entry === "receiving-gate" || next.view === "workshop" && !next.workshopResolved) {
    return { ...next, beatContext: paragraphs.slice(1) };
  }
  return { ...next, beatContext: null };
}
