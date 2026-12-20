import { getChapter5MapPosition, getChapter5PaintedLayout, isChapter5CourtPassageOpen, isChapter5MapWaypoint, type Chapter5MapDirection, type Chapter5MapPoint } from "../data/chapter5Maps";
import { canLeaveChapter5Scene, getChapter5Edges, hasChapter5ActiveWorkshop, isChapter5GuardBayOccupied, isChapter5SignalOfficerOnDeck, leaveChapter5Scene, moveChapter5, presentChapter5Arrival, type Chapter5Node, type Chapter5SaveState } from "./chapter5Runtime";
import type { Companion } from "./types";
import { harvestChapter5Silverleaf } from "./chapter5Progress";
import { CHAPTER_5_AFTERMATH } from "../story/chapter5Aftermath";
import { CHAPTER_5_ACTION_NARRATIVE } from "../story/chapter5Narrative";

const reverse = { up: "down", down: "up", left: "right", right: "left" } as const;
const movementBlocked = (s: Chapter5SaveState) => !canLeaveChapter5Scene(s);
const hubArrivalFrom: Partial<Record<Chapter5Node, Chapter5Node>> = {
  landing: "hub", hub: "landing", door: "hub", grille: "door", gathering: "landing",
};

export function getChapter5MapNeighbors(s: Chapter5SaveState, source = getChapter5MapPosition(s)) {
  const layout = getChapter5PaintedLayout(s);
  if (!layout || movementBlocked(s)) return [];
  return layout.edges.flatMap(edge => {
    if (edge.gate === "workshop-visited" && s.node !== "workshop") return [];
    if (edge.gate === "ledger-secured" && !s.ledgerResolved) return [];
    if (edge.gate === "court-passage" && !isChapter5CourtPassageOpen(s) ||
      edge.gate === "culvert-arrival" && (s.briarhold.entry !== "culvert" || s.carriageStage === "rescued")) return [];
    if (edge.gate === "first-sight" && !s.lioSeen || edge.gate === "boss" && !s.brackenDefeated || edge.gate === "rescued" && s.carriageStage !== "rescued") return [];
    // The unacknowledged first sight cannot be backed out of through a raw save.
    if (source === "grille" && !s.lioSeen) return [];
    if (edge.from !== source && edge.to !== source) return [];
    const directions = edge.alternateDirection ? [edge.direction, edge.alternateDirection] : [edge.direction];
    return directions.map(direction => edge.from === source ? { id: edge.to, direction } : { id: edge.from, direction: reverse[direction] });
  });
}

export function stepChapter5Map(s: Chapter5SaveState, target: Chapter5MapPoint, companion?: Companion): Chapter5SaveState {
  if (!getChapter5MapNeighbors(s).some(n => n.id === target)) return s;
  const layout = getChapter5PaintedLayout(s);
  const source = getChapter5MapPosition(s);
  if (isChapter5GuardBayOccupied(s)) {
    if (layout?.id === "briarholdHub" && source === "guardBend" && target === "guardBay") {
      return { ...s, view: "guardPeek", feedback: "" };
    }
    if (layout?.id === "briarholdHub" && (target === "guardBay" || source === "guardBay" && target !== "guardBend")) {
      return { ...leaveChapter5Scene(s, companion), node: "door", mapWaypoint: "guardBay", view: "guardChallenge", feedback: "" };
    }
  }
  const leavingDistraction = s.view === "ledger" && s.ledgerOfficerDistracted;
  s = leaveChapter5Scene(s, companion);
  if (hasChapter5ActiveWorkshop(s) && source === "w00" && target === "w01") {
    return { ...s, node: "workshop", mapWaypoint: "w01", view: "workshopPlan", feedback: "" };
  }
  if (source === "s00" && target === "lanterns") return { ...s, node: "lanterns", mapWaypoint: "s02",
    view: isChapter5SignalOfficerOnDeck(s) ? "lanterns" : null, feedback: "" };
  if (source === "s02" && target === "signalLanding") return { ...s, node: "signalLanding", mapWaypoint: "s00", feedback: "" };
  if (source === "w03" && target === "signalLanding") return { ...s, node: "signalLanding", mapWaypoint: "s05", feedback: "",
    workshopResolved: s.workshopResolution === "bypassed" ? false : s.workshopResolved };
  if (source === "s05" && target === "workshop") return { ...s, node: "workshop", mapWaypoint: "w03", feedback: "" };
  if (source === "guardStair" && target === "signalLanding") return { ...s, node: "signalLanding", mapWaypoint: "s06", feedback: "" };
  if (source === "s06" && target === "door") return { ...s, node: "door", mapWaypoint: "guardStair", feedback: "" };
  if (layout?.id === "briarholdHub") {
    // The tower stairs already use the door's logical node. Reaching the lock
    // from the empty chairs still needs to present the door interaction.
    if (source === "guardBay" && target === "door" && s.node === "door" && !s.briarhold.innerDoorOpened) {
      return presentChapter5Arrival(s, { ...s, mapWaypoint: null, feedback: "" }, companion);
    }
    if (target === "ledger" || target === "workshop") {
      return { ...s, node: "hub", mapWaypoint: target === "ledger" ? "l00" : "w00", feedback: "" };
    }
    if (target === "grille" && s.briarhold.innerDoorOpened) return { ...s, node: "door", mapWaypoint: "r00", feedback: "" };
  }
  if (target === "hub" && (source === "l00" || source === "w00")) {
    return { ...s, mapWaypoint: source === "l00" ? "h02" : "h03", feedback: "" };
  }
  if (target === "s04" && isChapter5SignalOfficerOnDeck(s)) return { ...s, mapWaypoint: "s04", view: "lanterns", feedback: "" };
  if (target === "r02" && !s.brackenDefeated) return { ...s, node: "crown", mapWaypoint: "r02", view: "crown", feedback: "" };
  if (target === "l03") return { ...s, mapWaypoint: "l03", view: "ledger", feedback: "You cross the aisle to the writing desk. Mara joins you beside the captive's chair." };
  if (target === "highTrailStoneGap") return harvestChapter5Silverleaf({ ...s, mapWaypoint: target, feedback: "" });
  if (target === "highTrailShoulder") return { ...s, mapWaypoint: target, feedback: CHAPTER_5_AFTERMATH.highTrailCamp };
  if (target === "escapeDoor") return { ...s, mapWaypoint: target, feedback: CHAPTER_5_ACTION_NARRATIVE.escapeDoor };
  if (isChapter5MapWaypoint(target)) return { ...s, mapWaypoint: target, feedback: leavingDistraction ? s.feedback : "" };
  if (target === s.node && (source === "s00" || source === "s01" || source === "s04" ||
    source === "s05" || source === "s06" || source === "w02" || source === "courtApproach")) {
    return presentChapter5Arrival(s, { ...s, mapWaypoint: null, feedback: "" }, companion);
  }
  if (target === s.node) return { ...s, mapWaypoint: null };
  let origin = s.node;
  if (!getChapter5Edges(s).some(([a, b]) => a === origin && b === target || b === origin && a === target)) {
    const mainFloorOrigin = layout?.id === "briarholdHub" ? hubArrivalFrom[target] : undefined;
    if (mainFloorOrigin) origin = mainFloorOrigin;
    else if (target === "door" && s.lioSeen) origin = "grille";
    else if (target === "carriage" && s.brackenDefeated || target === "grille" && s.lioSeen) origin = "crown";
    else return s;
  }
  return moveChapter5({ ...s, node: origin, mapWaypoint: null }, target as Chapter5Node, companion);
}

// A named-landmark click follows the same checked corridor as individual arrow
// steps. It cannot cross another unseen scene, a gate, or the rescue emergency.
export function walkChapter5MapTo(s: Chapter5SaveState, target: Chapter5MapPoint, companion?: Companion): Chapter5SaveState {
  const layout = getChapter5PaintedLayout(s);
  if (!layout) {
    if (isChapter5MapWaypoint(target)) return s;
    const ready = leaveChapter5Scene(s, companion);
    const next = moveChapter5(ready, target, companion);
    return next === ready ? s : next;
  }
  if (movementBlocked(s) || !layout.nodes[target]) return s;
  if (isChapter5MapWaypoint(target) || layout.id === "rainrootHighTrail") return stepChapter5Map(s, target, companion);
  const approachingBracken = target === "crown" && layout.id === "briarholdCrownTable" && s.lioSeen && !s.brackenDefeated;
  const adjacent = approachingBracken || target === s.node || getChapter5Edges(s).some(([a, b]) => a === s.node && b === target || b === s.node && a === target);
  if (!adjacent && layout.id !== "briarholdHub" && !(layout.id === "briarholdCrownTable" && target === "door" && s.lioSeen)) return s;
  if (approachingBracken) {
    if (getChapter5MapPosition(s) === "r02") return { ...s, view: "crown" };
    target = "r02";
  }
  const queue: Chapter5MapPoint[][] = [[getChapter5MapPosition(s)]];
  const visited = new Set<Chapter5MapPoint>();
  while (queue.length) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    if (current === target) {
      let next = leaveChapter5Scene(s, companion);
      for (const point of path.slice(1)) {
        const moved = stepChapter5Map(next, point, companion);
        if (moved.view === "guardPeek" || moved.view === "guardChallenge" || moved.view === "workshopPlan") return moved;
        if (moved === next || moved.view && point !== target) return s;
        next = moved;
      }
      return next;
    }
    if (visited.has(current)) continue;
    visited.add(current);
    for (const neighbor of getChapter5MapNeighbors(s, current)) if (!visited.has(neighbor.id)) queue.push([...path, neighbor.id]);
  }
  return s;
}

export function moveChapter5OnMap(s: Chapter5SaveState, direction: Chapter5MapDirection, companion?: Companion): Chapter5SaveState {
  const target = getChapter5MapNeighbors(s).find(n => n.direction === direction);
  if (!target) return s;
  return stepChapter5Map(s, target.id, companion);
}
