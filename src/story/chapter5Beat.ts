import type { Chapter5SaveState } from "../game/chapter5Runtime";
import type { Companion } from "../game/types";
import { CHAPTER_5_AFTERMATH, getChapter5FullArrival, getChapter5FullOutcome } from "./chapter5Aftermath";
import { checkSummary } from "../game/dice";
import { CHAPTER_5_ACTION_NARRATIVE, getChapter5Arrival, getChapter5BattleAftermath, getChapter5BrakeNarrative, getChapter5CulvertGrateNarrative,
  getChapter5SceneParagraphs, getChapter5SignalNarrative } from "./chapter5Narrative";

export function getChapter5DisplayParagraphs(state: Chapter5SaveState, companion: Companion) {
  const { view, feedback } = state;
  const scene = getChapter5SceneParagraphs(state, companion);
  if (view === "crown" && state.brackenDefeated && feedback.startsWith("You return past the inspection grille to the broken fittings around the route table.")) {
    return { feedbackParagraphs: [], sceneContext: scene };
  }
  // Earlier saves kept a full climb in feedback. Never stack it with the shorter arrival.
  if (view === "overlook" && (feedback.startsWith("You climb toward the shelter in silence") ||
      feedback === CHAPTER_5_ACTION_NARRATIVE.crossRidge)) {
    return { feedbackParagraphs: state.recoveryUsed ? [] : [CHAPTER_5_ACTION_NARRATIVE.crossRidge], sceneContext: scene };
  }
  const returnArrival = view === "fork" || view === "eastRoad" || view === "square" || view === "watchhouse";
  const stationArrival = view === "ridge" || view === "runoff" || view === "culvert" || view === "gate" ||
    view === "ledger" || view === "door" || view === "hub";
  if (feedback && (returnArrival && feedback === getChapter5FullArrival(state, view) ||
    stationArrival && feedback === getChapter5Arrival(state, view))) {
    return { feedbackParagraphs: [], sceneContext: scene };
  }
  const outcomeFillsScene = feedback && (
    view === "dawn" ||
    view === "overlook" && state.recoveryUsed && (feedback === CHAPTER_5_ACTION_NARRATIVE.recover ||
      CHAPTER_5_ACTION_NARRATIVE.recover.startsWith(feedback + "\n\n")) ||
    view === "woodsman" && feedback === getChapter5FullOutcome("woodsman", companion) ||
    view === "eastRoad" && feedback === getChapter5FullOutcome("return-talk", companion) ||
    view === "square" && feedback === getChapter5FullOutcome("homecoming", companion) ||
    view === "watchhouse" && (feedback === CHAPTER_5_AFTERMATH.caseReading || feedback === getChapter5FullOutcome("closing", companion)) ||
    view === "hollow" && feedback === CHAPTER_5_AFTERMATH.tuskersDefeated ||
    view === "gathering" && (feedback === CHAPTER_5_AFTERMATH.examiner || feedback === CHAPTER_5_AFTERMATH.rest ||
      feedback === getChapter5FullOutcome("reunion", companion)) ||
    view === "cells" && (feedback === CHAPTER_5_AFTERMATH.porter || feedback === CHAPTER_5_AFTERMATH.warden)
  );
  const outcomeReplacesOpening = (
    view === "culvert" && state.checks.culvert && feedback === getChapter5CulvertGrateNarrative(state.checks.culvert) ||
    view === "landing" && feedback === getChapter5BattleAftermath("gate") ||
    view === "ledger" && feedback === CHAPTER_5_ACTION_NARRATIVE.distractLedger ||
    view === "cells" && feedback === CHAPTER_5_AFTERMATH.openCells ||
    view === "investigator" && feedback === getChapter5SignalNarrative("meaningless", state.briarhold)
  );
  const openOfficerAftermath = view === "ledger" && feedback && (feedback === CHAPTER_5_AFTERMATH.officerDefeated ||
    CHAPTER_5_AFTERMATH.officerDefeated.startsWith(feedback + "\n\n"));
  const brakeApplied = view === "carriage" && state.carriageStage === "free-lio";
  const carriageRescued = state.node === "carriage" && state.carriageStage === "rescued";
  const closedRelease = carriageRescued && !view && feedback.startsWith(CHAPTER_5_ACTION_NARRATIVE.releaseLio);
  const legacyBrakeFeedback = brakeApplied && state.brakeCheck && feedback.endsWith(` ${checkSummary(state.brakeCheck)}.`);
  const litBrakeFeedback = brakeApplied && state.briarhold.lanternsRestored && feedback.startsWith("You grab the handle and haul it down.");
  const displayedFeedback = legacyBrakeFeedback || litBrakeFeedback
    ? getChapter5BrakeNarrative(state.briarhold.lanternsRestored, state.brakeCheck, Number(feedback.match(/\((\d+) HP\)/)?.[1] ?? 0))
    : closedRelease ? "" : openOfficerAftermath ? CHAPTER_5_AFTERMATH.officerDefeated : feedback;
  const feedbackParagraphs = displayedFeedback ? displayedFeedback.split("\n\n") : [];
  const postBattleTable = view === "crown" && state.brackenDefeated;
  const context = outcomeFillsScene ? [] : brakeApplied || carriageRescued || postBattleTable ? scene : state.beatContext ?? scene;
  const sceneContext = context.filter(paragraph => !feedbackParagraphs.includes(paragraph) &&
    !(outcomeReplacesOpening && paragraph === scene[0]) &&
    !(openOfficerAftermath && (paragraph === scene[0] || paragraph === scene[1])) &&
    !(view === "signalLanding" && feedback.startsWith(CHAPTER_5_ACTION_NARRATIVE.restoreGold) && paragraph === scene[1]));
  return { feedbackParagraphs, sceneContext };
}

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
