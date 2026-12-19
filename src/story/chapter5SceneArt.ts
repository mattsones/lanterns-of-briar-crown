import { CHAPTER_5_SCENES } from "../data/chapter5Art";
import type { Chapter5SaveState } from "../game/chapter5Runtime";
import { CHAPTER_5_AFTERMATH } from "./chapter5Aftermath";
import { CHAPTER_5_ACTION_NARRATIVE } from "./chapter5Narrative";

export function getChapter5SceneArtKey(state: Chapter5SaveState): keyof typeof CHAPTER_5_SCENES | undefined {
  switch (state.view) {
    case "opening": return state.approachStage ? undefined : "signal-window";
    case "overlook": return "same-night-approach";
    case "landing": return "service-landing";
    case "hub":
      if (state.hubInterlude === "lamp") return "hub-searching-lamp";
      if (state.hubInterlude === "load") return "hub-timber-passage";
      return;
    case "guardPeek":
      return state.briarhold.investigatorRemoved === "none" ? "inner-guard-bay-peek" : "inner-guard-bay-peek-one";
    case "ledger":
      if (state.clerkFreed && (
        state.feedback.startsWith(CHAPTER_5_ACTION_NARRATIVE.freeClerk) ||
        state.feedback === CHAPTER_5_AFTERMATH.freeClerkAfterRescue
      )) return "records-clerk-released";
      if (!state.ledgerResolved && !state.ledgerOfficerDistracted && state.carriageStage !== "rescued") return "upper-records-room";
      return;
    case "workshopPlan": return "lower-seal-workshop";
    case "workshop":
      if (state.porterFreed && state.feedback.startsWith(CHAPTER_5_AFTERMATH.workshopPorter)) return "workshop-porter-released";
      if (!state.porterAtWorkshop || state.carriageStage === "rescued" || state.porterFreed) return;
      if (state.workshopResolved && state.workshopResolution === "bypassed") return "workshop-diversion";
      return;
    case "signalLanding":
      if (state.briarhold.lanternsRestored) return "signal-landing-open";
      return state.goldChannelUncovered ? "bound-guide-shutter" : "signal-landing";
    case "lanterns": return state.brackenDefeated || state.signalOfficerDefeated ? undefined : "signal-platform";
    case "investigator": return "signal-investigator";
    case "grille": return state.brackenDefeated ? undefined : "first-grille-sight";
    case "crown": return !state.brackenDefeated && !state.briarhold.workshopDisabled ? "crown-table" : undefined;
    case "carriage":
      if (state.carriageStage === "rescued") return "immediate-reunion";
      if (state.brackenDefeated && state.carriageStage === "secure-carriage") return "cart-rescue";
      return;
    case "cells":
      return state.cellsOpened && state.porterAtWorkshop && !state.wardenFreed ? "adjoining-cells" : undefined;
    case "gathering": return state.postRescueRested ? "service-court-rest" : undefined;
    case "dawn": return "dawn-departure";
    case "woodsman": return "garrick-clearing";
    case "detour":
    case "longTrail": return "high-fir-trail";
    case "hollow": return state.tuskersDefeated ? undefined : "tusker-hollow";
    case "eastRoad": return state.returnConversationHeard ? undefined : "return-bridge";
    case "square": return state.homecomingSeen ? "bramblecross-welcome" : undefined;
    case "watchhouse":
      return state.caseWallEvidenceRead && (!state.caseWallComplete || state.feedback === CHAPTER_5_AFTERMATH.caseReading)
        ? "private-case-reading" : undefined;
    default: return;
  }
}
