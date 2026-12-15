import { isCompanionConscious } from "./companions";
import { getBriarholdDepartureErrors, getChapter5CompletionErrors, type Chapter5Outcome } from "./chapter5";
import { CHAPTER_5_CHECKS, CHAPTER_5_CONTRACT, type Chapter5Evidence } from "../story/chapter5";
import { CHAPTER_5_AFTERMATH, getChapter5FullOutcome } from "../story/chapter5Aftermath";
import { getChapter5WorkshopDiversion } from "../story/chapter5Narrative";
import type { Chapter5SaveState } from "./chapter5Runtime";
import { SILVER_FIZZPOP_RECIPES, type SilverFizzpopRecipe } from "../data/recipes";
import { canCraftRecipe, getSellPrice, hasItem } from "./inventory";
import type { Companion, Player, SkillCheckResult } from "./types";

export type WorkshopResolution = "bypassed" | "contained" | "fought" | "surrendered" | null;
export type Chapter5Progress = {
  workshopResolution: WorkshopResolution;
  rowanContainmentUsed: boolean;
  mossBypassUsed: boolean;
  cellsOpened: boolean;
  porterFreed: boolean;
  porterAtWorkshop: boolean;
  wardenFreed: boolean;
  evidence: Chapter5Evidence[];
  examinerLeadLearned: boolean;
  siblingsReunited: boolean;
  suppliesClaimed: boolean;
  brackenLootClaimed: boolean;
  postRescueRested: boolean;
  departed: boolean;
  woodsmanHeard: boolean;
  returnRoute: "safe-detour" | "tusker-hollow" | null;
  tuskersDefeated: boolean;
  tuskerBristlesSold: boolean;
  silverleafHarvested: boolean;
  highTrailRested: boolean;
  silverFizzpopRecipe: SilverFizzpopRecipe | null;
  silverFizzpopAttempts: number;
  returnConversationHeard: boolean;
  returnedToBramblecross: boolean;
  homecomingSeen: boolean;
  caseWallEvidenceRead: boolean;
  caseWallComplete: boolean;
};

export function buildChapter5Progress(): Chapter5Progress {
  return { workshopResolution: null, rowanContainmentUsed: false, mossBypassUsed: false,
    cellsOpened: false, porterFreed: false, porterAtWorkshop: true, wardenFreed: false, evidence: [],
    examinerLeadLearned: false, siblingsReunited: false, suppliesClaimed: false, brackenLootClaimed: false, postRescueRested: false,
    departed: false, woodsmanHeard: false, returnRoute: null, tuskersDefeated: false,
    tuskerBristlesSold: false, silverleafHarvested: false, highTrailRested: false, silverFizzpopRecipe: null, silverFizzpopAttempts: 0,
    returnConversationHeard: false, returnedToBramblecross: false, homecomingSeen: false,
    caseWallEvidenceRead: false, caseWallComplete: false };
}

export function getChapter5Outcome(s: Chapter5SaveState): Chapter5Outcome {
  return { brackenDefeated: s.brackenDefeated, brackenEscaped: s.brackenDefeated,
    lioSeenResisting: s.lioSeen, carriageStage: s.carriageStage,
    rescued: [...(s.carriageStage === "rescued" ? ["lio" as const] : []),
      ...(s.clerkFreed ? ["westroot-clerk" as const] : []), ...(s.porterFreed ? ["cellar-porter" as const] : []),
      ...(s.wardenFreed ? ["road-warden" as const] : [])], evidence: [...s.evidence],
    siblingsReunited: s.siblingsReunited, examinerLeadLearned: s.examinerLeadLearned,
    returnRoute: s.returnRoute, tuskersDefeated: s.tuskersDefeated,
    returnedToBramblecross: s.returnedToBramblecross, homecomingSeen: s.homecomingSeen,
    caseWallComplete: s.caseWallComplete };
}
export function isChapter5CleanupReady(s: Chapter5SaveState) {
  return getChapter5Outcome(s).rescued.length === 4 && CHAPTER_5_CONTRACT.requiredEvidence.every(id => s.evidence.includes(id));
}
export function areChapter5CaptivesGathered(s: Chapter5SaveState) {
  return s.carriageStage === "rescued" && s.clerkFreed && s.porterFreed && s.wardenFreed;
}
export function isChapter5Complete(s: Chapter5SaveState) { return getChapter5CompletionErrors(getChapter5Outcome(s)).length === 0; }
export function isChapter5ReturnCleared(s: Chapter5SaveState) {
  return s.woodsmanHeard && (s.returnRoute === "safe-detour" || s.returnRoute === "tusker-hollow" && s.tuskersDefeated);
}
const at = (s: Chapter5SaveState, node: Chapter5SaveState["node"]) => s.started && !!s.briarhold.entry && s.node === node && s.view === node && !s.pendingBattle;

export function resolveChapter5Workshop(s: Chapter5SaveState, method: Exclude<WorkshopResolution, "fought" | null>, companion?: Companion): Chapter5SaveState {
  if (!at(s, "workshop") || isChapter5WorkshopSecure(s)) return s;
  if (method === "bypassed" && s.workshopResolution !== null) return s;
  if (method === "contained" && (!isCompanionConscious(companion) || companion.id !== "rowan" || s.rowanContainmentUsed)) return s;
  if (method === "surrendered" && s.carriageStage !== "rescued") return s;
  if (s.brackenDefeated && method !== "surrendered") return s;
  return { ...s, workshopResolved: true, workshopResolution: method,
    rowanContainmentUsed: method === "contained" || s.rowanContainmentUsed,
    feedback: method === "contained" ? (s.workshopResolved && s.workshopResolution === "bypassed" ? "You retreat behind the cooling rack and wait for the pair to return from the quenching trough. The man sets the scrubbed batch beside the press. " + (s.porterAtWorkshop ? "The woman clips his lead back to the frame. " : "") + "She bends over the batch. " : "") + CHAPTER_5_AFTERMATH.containDessa : method === "surrendered" ? CHAPTER_5_AFTERMATH.workshopSurrender : getChapter5WorkshopDiversion(s.porterAtWorkshop) };
}
export function isChapter5WorkshopSecure(s: Chapter5SaveState) {
  return s.workshopResolved && s.workshopResolution !== null && ["contained", "fought", "surrendered"].includes(s.workshopResolution);
}
export function freeChapter5WorkshopCaptive(s: Chapter5SaveState): Chapter5SaveState {
  if (!at(s, "workshop") || !s.porterAtWorkshop || s.porterFreed || !isChapter5WorkshopSecure(s)) return s;
  return { ...s, porterFreed: true, feedback: CHAPTER_5_AFTERMATH.workshopPorter + (s.carriageStage === "rescued" ? " Lio comes to meet him at the doorway and leads him along the sheltered passage to the service court, where Orren sets the water beside the others." : "") };
}
export function bypassChapter5Feed(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  if (!at(s, "workshop") || !s.workshopResolved || s.briarhold.workshopDisabled || s.mossBypassUsed || !isCompanionConscious(companion) || companion.id !== "moss") return s;
  return { ...s, mossBypassUsed: true, briarhold: { ...s.briarhold, workshopDisabled: true }, feedback: CHAPTER_5_AFTERMATH.mossFeed };
}
export function acceptOfficerSurrender(s: Chapter5SaveState): Chapter5SaveState {
  if (!at(s, "ledger") || s.ledgerResolved || s.carriageStage !== "rescued") return s;
  return { ...s, ledgerResolved: true, ledgerOfficerDistracted: false, feedback: CHAPTER_5_AFTERMATH.officerSurrender };
}
export function collectChapter5Evidence(s: Chapter5SaveState, id: Chapter5Evidence): Chapter5SaveState {
  if (s.evidence.includes(id) || s.departed) return s;
  const accessible = id === "false-seals" ? at(s, "workshop") && s.workshopResolved
    : id === "examiner-transfer-record" ? at(s, "crown") && s.carriageStage === "rescued"
      : at(s, "ledger") && s.ledgerResolved && s.mapWaypoint !== "l02";
  if (!accessible) return s;
  return { ...s, evidence: [...s.evidence, id], feedback: CHAPTER_5_AFTERMATH[id] };
}
export function openChapter5Cells(s: Chapter5SaveState): Chapter5SaveState {
  return !at(s, "cells") || s.carriageStage !== "rescued" || s.cellsOpened ? s
    : { ...s, cellsOpened: true, feedback: CHAPTER_5_AFTERMATH.openCells };
}
export function freeChapter5CellCaptive(s: Chapter5SaveState, captive: "porter" | "warden"): Chapter5SaveState {
  const field = captive === "porter" ? "porterFreed" : "wardenFreed";
  return !at(s, "cells") || !s.cellsOpened || s[field] || captive === "porter" && s.porterAtWorkshop ? s
    : { ...s, [field]: true, feedback: CHAPTER_5_AFTERMATH[captive] };
}
export function hearChapter5Examiner(s: Chapter5SaveState): Chapter5SaveState {
  return !at(s, "gathering") || !isChapter5CleanupReady(s) || s.examinerLeadLearned ? s
    : { ...s, examinerLeadLearned: true, feedback: CHAPTER_5_AFTERMATH.examiner };
}
export function reuniteChapter5Siblings(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  return !at(s, "gathering") || !isChapter5CleanupReady(s) || !s.examinerLeadLearned || s.siblingsReunited ? s
    : { ...s, siblingsReunited: true, feedback: getChapter5FullOutcome("reunion", companion) };
}
export function packChapter5Supplies(s: Chapter5SaveState): Chapter5SaveState {
  return !at(s, "gathering") || !isChapter5CleanupReady(s) || s.suppliesClaimed ? s
    : { ...s, suppliesClaimed: true, feedback: CHAPTER_5_AFTERMATH.supplies };
}
export const CHAPTER_5_BRACKEN_LOOT = "brackens_sabre" as const;
export function claimChapter5BrackenLoot(s: Chapter5SaveState): Chapter5SaveState {
  return !at(s, "crown") || !s.brackenDefeated || s.carriageStage !== "rescued" || s.brackenLootClaimed || s.departed ? s
    : { ...s, brackenLootClaimed: true, feedback: CHAPTER_5_AFTERMATH.brackenLoot };
}
export function restChapter5Party(s: Chapter5SaveState): Chapter5SaveState {
  return !at(s, "gathering") || !areChapter5CaptivesGathered(s) || s.postRescueRested || s.departed ? s
    : { ...s, postRescueRested: true, feedback: CHAPTER_5_AFTERMATH.rest };
}
export function applyChapter5Rest(previous: Chapter5SaveState, next: Chapter5SaveState, player: Player, companion: Companion) {
  const restedAtCourt = !previous.postRescueRested && next.postRescueRested && areChapter5CaptivesGathered(next);
  const restedAtCamp = !previous.highTrailRested && next.highTrailRested && isAtChapter5HighTrailCamp(next);
  if (!restedAtCourt && !restedAtCamp) return { player, companion };
  return { player: { ...player, hp: player.maxHp }, companion: companion.recruited ? { ...companion, hp: companion.maxHp } : companion };
}
export function departChapter5Briarhold(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  return !at(s, "gathering") || s.departed || !s.postRescueRested || getBriarholdDepartureErrors(getChapter5Outcome(s)).length ? s
    : { ...s, departed: true, node: "dawn", view: "dawn", feedback: getChapter5FullOutcome("depart", companion) };
}
export function hearChapter5Woodsman(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  return !at(s, "woodsman") || !s.departed || s.woodsmanHeard ? s
    : { ...s, woodsmanHeard: true, view: null, feedback: getChapter5FullOutcome("woodsman", companion) };
}
export function hearChapter5ReturnTalk(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  return !at(s, "eastRoad") || !isChapter5ReturnCleared(s) || s.returnConversationHeard ? s
    : { ...s, returnConversationHeard: true, view: null, feedback: getChapter5FullOutcome("return-talk", companion) };
}
export const CHAPTER_5_SILVERLEAF_HARVEST = 3;
export function harvestChapter5Silverleaf(s: Chapter5SaveState): Chapter5SaveState {
  const atFernBank = s.mapWaypoint === "highTrailStoneGap";
  const missedOnHighTrail = s.returnRoute === "safe-detour" && !s.mapWaypoint && (s.node === "longTrail" || s.node === "eastRoad");
  if (!s.departed || !s.returnRoute || s.pendingBattle || s.silverleafHarvested || (!atFernBank && !missedOnHighTrail)) return s;
  return { ...s, silverleafHarvested: true,
    feedback: atFernBank ? CHAPTER_5_AFTERMATH.harvestSilverleaf : CHAPTER_5_AFTERMATH.harvestSilverleafLater };
}
export function isAtChapter5HighTrailCamp(s: Chapter5SaveState) {
  return s.departed && !s.pendingBattle && s.mapWaypoint === "highTrailShoulder";
}
export function restChapter5HighTrailCamp(s: Chapter5SaveState): Chapter5SaveState {
  return !isAtChapter5HighTrailCamp(s) || s.highTrailRested ? s
    : { ...s, highTrailRested: true, feedback: CHAPTER_5_AFTERMATH.highTrailRest };
}
export function canBrewChapter5SilverFizzpop(s: Chapter5SaveState, player: Player, recipe: SilverFizzpopRecipe) {
  return isAtChapter5HighTrailCamp(s) && s.silverleafHarvested &&
    canCraftRecipe(player, SILVER_FIZZPOP_RECIPES[recipe]);
}
export function brewChapter5SilverFizzpop(s: Chapter5SaveState, player: Player, recipe: SilverFizzpopRecipe, check: SkillCheckResult): Chapter5SaveState {
  const spec = CHAPTER_5_CHECKS.silverFizzpop;
  if (!canBrewChapter5SilverFizzpop(s, player, recipe) || check.stat !== spec.stat || check.dc !== spec.dc) return s;
  const hestaBonus = s.silverFizzpopAttempts === 0 ? Math.max(spec.hestaBonus, spec.dc - check.total) : spec.hestaBonus;
  const total = check.total + hestaBonus;
  const craftBonus = check.bonus < 0 ? `- ${Math.abs(check.bonus)}` : `+ ${check.bonus}`;
  const assisted = { ...check, bonus: check.bonus + hestaBonus, total, success: total >= spec.dc,
    label: `Craft check: ${check.roll} roll ${craftBonus} from Craft + ${hestaBonus} from Hesta = ${total} vs DC ${spec.dc}.` };
  const unassisted = `Without Hesta: ${check.total} vs DC ${spec.dc}${check.success ? "." : " (short of the target)."}`;
  return { ...s, silverFizzpopRecipe: recipe, silverFizzpopAttempts: s.silverFizzpopAttempts + 1, checks: { ...s.checks, silverFizzpop: assisted },
    feedback: `${assisted.label} ${unassisted} ${assisted.success ? CHAPTER_5_AFTERMATH.brewSilverFizzpop : CHAPTER_5_AFTERMATH.spoilSilverleaf}` };
}
export function sellChapter5TuskerBristles(s: Chapter5SaveState, player: Player): Chapter5SaveState {
  return !at(s, "square") || !s.homecomingSeen || !s.tuskersDefeated || s.tuskerBristlesSold || !hasItem(player, "tusker_bristles") ? s
    : { ...s, tuskerBristlesSold: true, feedback: CHAPTER_5_AFTERMATH.sellTuskerBristles };
}
export function seeChapter5Homecoming(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  return !at(s, "square") || !s.returnedToBramblecross || s.homecomingSeen ? s
    : { ...s, homecomingSeen: true, feedback: getChapter5FullOutcome("homecoming", companion) };
}
export function readChapter5CaseWall(s: Chapter5SaveState): Chapter5SaveState {
  return !at(s, "watchhouse") || !s.homecomingSeen || s.caseWallEvidenceRead ? s
    : { ...s, caseWallEvidenceRead: true, feedback: CHAPTER_5_AFTERMATH.caseReading };
}
export function finishChapter5CaseWall(s: Chapter5SaveState, companion: Companion): Chapter5SaveState {
  if (!at(s, "watchhouse") || !s.caseWallEvidenceRead || s.caseWallComplete) return s;
  const next = { ...s, caseWallComplete: true };
  return isChapter5Complete(next) ? { ...next, feedback: getChapter5FullOutcome("closing", companion) } : s;
}

export const CHAPTER_5_EVIDENCE_ITEMS = {
  "transfer-ledger": "briarhold_transfer_ledger", "genuine-office-instruction": "briarhold_office_instruction",
  "false-seals": "briarhold_seal_evidence", "examiner-transfer-record": "examiner_transfer_record",
} as const;
export function applyChapter5ProgressRewards(previous: Chapter5SaveState, next: Chapter5SaveState, player: Player): Player {
  const inventory = { ...player.inventory };
  if (next.brackenLootClaimed && !previous.brackenLootClaimed && next.brackenDefeated && next.carriageStage === "rescued")
    inventory[CHAPTER_5_BRACKEN_LOOT] = (inventory[CHAPTER_5_BRACKEN_LOOT] || 0) + 1;
  for (const id of next.evidence) inventory[CHAPTER_5_EVIDENCE_ITEMS[id]] = Math.max(1, inventory[CHAPTER_5_EVIDENCE_ITEMS[id]] || 0);
  if (next.evidence.includes("false-seals")) inventory.true_seal_fragment = Math.max(1, inventory.true_seal_fragment || 0);
  if (next.carriageStage === "rescued") inventory.briar_chain_link = Math.max(1, inventory.briar_chain_link || 0);
  const supplies = next.suppliesClaimed && !previous.suppliesClaimed;
  if (supplies) {
    inventory.healing_fizzpop = (inventory.healing_fizzpop || 0) + 2;
    inventory.trail_snack = (inventory.trail_snack || 0) + 2;
  }
  const defeatedTuskers = next.tuskersDefeated && !previous.tuskersDefeated;
  const soldBristles = next.tuskerBristlesSold && !previous.tuskerBristlesSold;
  if (defeatedTuskers) inventory.tusker_bristles = (inventory.tusker_bristles || 0) + 1;
  if (soldBristles) inventory.tusker_bristles -= 1;
  if (next.silverleafHarvested && !previous.silverleafHarvested) inventory.silverleaf = (inventory.silverleaf || 0) + CHAPTER_5_SILVERLEAF_HARVEST;
  const brew = next.checks.silverFizzpop;
  if (brew && next.silverFizzpopAttempts > previous.silverFizzpopAttempts && next.silverFizzpopRecipe) {
    const recipe = SILVER_FIZZPOP_RECIPES[next.silverFizzpopRecipe];
    const ingredients = brew.success ? recipe.ingredients : { silverleaf: recipe.ingredients.silverleaf };
    for (const [id, qty] of Object.entries(ingredients)) inventory[id] -= qty;
    if (brew.success) inventory[recipe.resultId] = (inventory[recipe.resultId] || 0) + recipe.resultQty;
  }
  return { ...player, inventory, gold: player.gold + (supplies ? 12 : 0) + (soldBristles ? getSellPrice("tusker_bristles") : 0),
    xp: player.xp + (defeatedTuskers ? 8 : 0) };
}

export function isChapter5ProgressValid(s: Chapter5SaveState) {
  if (![null, "bypassed", "contained", "fought", "surrendered"].includes(s.workshopResolution) ||
    ![null, "safe-detour", "tusker-hollow"].includes(s.returnRoute) ||
    ![null, "direct", "upgrade"].includes(s.silverFizzpopRecipe) || !!s.silverFizzpopRecipe !== !!s.checks.silverFizzpop ||
    !Number.isSafeInteger(s.silverFizzpopAttempts) || s.silverFizzpopAttempts < 0 || !!s.silverFizzpopAttempts !== !!s.checks.silverFizzpop ||
    !Array.isArray(s.evidence) ||
    new Set(s.evidence).size !== s.evidence.length || s.evidence.some(id => !CHAPTER_5_CONTRACT.requiredEvidence.includes(id))) return false;
  if ((s.workshopResolution === "bypassed" ? false : !!s.workshopResolution !== s.workshopResolved) || s.rowanContainmentUsed !== (s.workshopResolution === "contained") ||
    s.mossBypassUsed && (!s.workshopResolution || !s.briarhold.workshopDisabled) ||
    s.evidence.some(id => id === "false-seals" ? !s.workshopResolution : id === "examiner-transfer-record" ? s.carriageStage !== "rescued" : !s.ledgerResolved) ||
    s.cellsOpened && s.carriageStage !== "rescued" || s.wardenFreed && !s.cellsOpened ||
    s.brackenLootClaimed && (!s.brackenDefeated || s.carriageStage !== "rescued") ||
    s.postRescueRested && !areChapter5CaptivesGathered(s) ||
    s.porterFreed && (s.porterAtWorkshop ? !isChapter5WorkshopSecure(s) : !s.cellsOpened) ||
    (s.examinerLeadLearned || s.suppliesClaimed) && !isChapter5CleanupReady(s) ||
    s.siblingsReunited && (!s.examinerLeadLearned || !isChapter5CleanupReady(s)) ||
    s.departed && (!s.postRescueRested || getBriarholdDepartureErrors(getChapter5Outcome(s)).length) ||
    !s.departed && (s.woodsmanHeard || s.returnRoute || s.tuskersDefeated || s.returnConversationHeard || s.returnedToBramblecross) ||
    s.returnRoute && !s.woodsmanHeard || s.tuskersDefeated && !s.returnRoute ||
    (s.silverleafHarvested || s.highTrailRested) && !s.returnRoute || s.tuskerBristlesSold && (!s.tuskersDefeated || !s.homecomingSeen) ||
    s.returnConversationHeard && !isChapter5ReturnCleared(s) || s.returnedToBramblecross && !s.returnConversationHeard ||
    s.homecomingSeen && !s.returnedToBramblecross || s.caseWallEvidenceRead && !s.homecomingSeen ||
    s.caseWallComplete && (!s.caseWallEvidenceRead || !isChapter5Complete(s))) return false;
  const wilderness = ["dawn", "returnRidge", "woodsman", "fork", "detour", "longTrail", "hollow", "hollowEdge", "eastRoad"];
  const town = ["townGate", "square", "watchhouse"];
  if ((s.node === "cells" || s.node === "gathering") && s.carriageStage !== "rescued" ||
    wilderness.includes(s.node) && (!s.departed || s.returnedToBramblecross) ||
    town.includes(s.node) && !s.returnedToBramblecross ||
    s.returnedToBramblecross && !town.includes(s.node) ||
    s.departed && !s.returnedToBramblecross && !wilderness.includes(s.node)) return false;
  if (s.pendingBattle === "tuskers" && (s.node !== "hollow" || !s.departed || s.returnRoute !== "tusker-hollow" || s.tuskersDefeated) ||
    s.pendingBattle === "signalOfficer" && (s.node !== "lanterns" || !s.started || s.signalOfficerDefeated || s.brackenDefeated || s.briarhold.investigatorPending) ||
    s.pendingBattle === "officer" && (s.node !== "ledger" || s.ledgerResolved || s.brackenDefeated) ||
    s.pendingBattle === "workshop" && (s.node !== "workshop" || s.workshopResolved || s.brackenDefeated)) return false;
  return true;
}
