import type { Chapter5Node, Chapter5SaveState } from "../game/chapter5Runtime";

// Registered from the accepted revision-4 metre-space masters, not CH5_NODES'
// schematic grid. Keep source paintings and the full model under assets/reference.
const HUB_WAYPOINTS = ["h01", "h02", "h03", "guardCorridor", "guardBend", "guardBay", "courtApproach", "h05", "h06"] as const;
export const CH5_MAP_WAYPOINTS = ["a01", "a02", "a03", "a04", "a05", "r00", "r01", "r02", "r03", "r04", "r05", "r06", "l00", "w00", "w01", "w02", "w03", "s00", "s01", "s02", ...HUB_WAYPOINTS] as const;
export type Chapter5MapWaypoint = typeof CH5_MAP_WAYPOINTS[number];
export type Chapter5MapPoint = Chapter5Node | Chapter5MapWaypoint;
export type Chapter5MapDirection = "up" | "down" | "left" | "right";
export type Chapter5PaintedLayout = {
  id: "briarholdApproach" | "briarholdHub" | "briarholdCrownTable" | "briarholdLedger" | "briarholdWorkshop" | "briarholdSignalLanding" | "briarholdSignalDeck";
  bounds: readonly [number, number, number, number];
  aspectRatio: string;
  background: string;
  openBackground?: string;
  nodes: Partial<Record<Chapter5MapPoint, { point: readonly [number, number]; label?: string; portal?: boolean }>>;
  edges: { from: Chapter5MapPoint; to: Chapter5MapPoint; direction: Chapter5MapDirection; via?: readonly [number, number]; gate?: "first-sight" | "boss" | "rescued" | "workshop-visited" }[];
};
export const CH5_HUB_MAP: Chapter5PaintedLayout = {
  id: "briarholdHub", bounds: [21.5, 11.5, 22, 16.5], aspectRatio: "4 / 3",
  background: new URL("../../assets/maps/briarhold-hub-closed-v03.webp", import.meta.url).href,
  openBackground: new URL("../../assets/maps/briarhold-hub-open-v03.webp", import.meta.url).href,
  nodes: {
    landing: { point: [32, 17.3] },
    h01: { point: [35, 17.3], label: "Covered service passage" },
    hub: { point: [37.7, 17.3], label: "Shelter behind the pier" },
    h02: { point: [37.7, 15.4], label: "Upper stair" },
    ledger: { point: [37.7, 13.6] },
    h03: { point: [35.18, 19.45], label: "Lower stair turn" },
    workshop: { point: [35.18, 22.4] },
    guardCorridor: { point: [38.39, 17.3], label: "Narrow guard corridor" },
    guardBend: { point: [38.39, 21], label: "Turn into the guard bay" },
    guardBay: { point: [41.61, 21], label: "Inner guard bay" },
    door: { point: [41.61, 17.3] },
    signalLanding: { point: [41.61, 22.65] },
    grille: { point: [43.1, 17.3], portal: true },
    courtApproach: { point: [32, 20], label: "Court approach" },
    h05: { point: [32, 22.9], label: "Court passage" },
    h06: { point: [29.6, 22.9], label: "Court threshold" },
    gathering: { point: [26, 22.9], label: "Sheltered court" },
  },
  edges: [
    { from: "landing", to: "h01", direction: "right" },
    { from: "h01", to: "hub", direction: "right" },
    { from: "hub", to: "h02", direction: "up" },
    { from: "h02", to: "ledger", direction: "up" },
    { from: "h01", to: "h03", direction: "down" },
    { from: "h03", to: "workshop", direction: "down" },
    { from: "hub", to: "guardCorridor", direction: "right" },
    { from: "guardCorridor", to: "guardBend", direction: "down" },
    { from: "guardBend", to: "guardBay", direction: "right" },
    { from: "guardBay", to: "door", direction: "up" },
    { from: "guardBay", to: "signalLanding", direction: "down" },
    { from: "door", to: "grille", direction: "right" },
    { from: "landing", to: "courtApproach", direction: "down", gate: "rescued" },
    { from: "courtApproach", to: "h05", direction: "down", gate: "rescued" },
    { from: "h05", to: "h06", direction: "left", gate: "rescued" },
    { from: "h06", to: "gathering", direction: "left", gate: "rescued" },
  ],
};
export const CH5_CART_ART = new URL("../../assets/icons/map-tokens/briarhold-rescue-cart-v01.webp", import.meta.url).href;

export const CH5_APPROACH_MAP: Chapter5PaintedLayout = {
  id: "briarholdApproach", bounds: [0, 7.8, 46, 25.875], aspectRatio: "16 / 9",
  background: new URL("../../assets/maps/briarhold-approach-v05.webp", import.meta.url).href,
  nodes: {
    overlook: { point: [5.3, 12.9] }, a01: { point: [5.2, 17.7], label: "Unmarked uphill scramble" },
    a02: { point: [13, 20], label: "Fern bend" }, ridge: { point: [17, 16.5] },
    a03: { point: [21.3, 15.4], label: "Gate-side cover" }, gate: { point: [26, 16.9] },
    a04: { point: [17.6, 19.5], label: "Lower root bank" }, runoff: { point: [18.4, 22.3] },
    a05: { point: [19.3, 28.3], label: "Wet streambed below the retaining wall" }, culvert: { point: [26, 28.3] },
  },
  edges: [
    { from: "overlook", to: "a01", direction: "down" }, { from: "a01", to: "a02", direction: "right" },
    { from: "a02", to: "ridge", direction: "right" }, { from: "ridge", to: "a03", direction: "right" },
    { from: "a03", to: "gate", direction: "right" }, { from: "ridge", to: "a04", direction: "down" },
    { from: "a04", to: "runoff", direction: "down" }, { from: "runoff", to: "a05", direction: "down" },
    { from: "a05", to: "culvert", direction: "right" },
  ],
};
export const CH5_RESCUE_MAP: Chapter5PaintedLayout = {
  id: "briarholdCrownTable", bounds: [42, 10.5, 20, 15], aspectRatio: "4 / 3",
  background: new URL("../../assets/maps/briarhold-rescue-closed-v02.webp", import.meta.url).href,
  openBackground: new URL("../../assets/maps/briarhold-rescue-open-v02.webp", import.meta.url).href,
  nodes: {
    door: { point: [42.2, 17.3], portal: true }, r00: { point: [43.9, 17.3], label: "Gallery entry" },
    r01: { point: [43.9, 19.65], label: "Gallery bend" }, grille: { point: [43.9, 14] },
    r02: { point: [47.8, 19.65], label: "Entrance below the console" }, r03: { point: [49.3, 19.65], label: "South aisle" },
    r04: { point: [51.3, 19.65], label: "Far end of the south aisle" }, r05: { point: [53, 18.4], label: "East bend" },
    crown: { point: [54, 16.8] }, carriage: { point: [52.85, 19.1] },
    r06: { point: [57.8, 16.8], label: "East aisle" }, cells: { point: [57.8, 21.9] },
  },
  edges: [
    { from: "r00", to: "grille", direction: "up" },
    { from: "r00", to: "door", direction: "left" },
    { from: "r00", to: "r01", direction: "down", gate: "first-sight" },
    { from: "r01", to: "r02", direction: "right", gate: "first-sight" },
    { from: "r02", to: "r03", direction: "right" }, { from: "r03", to: "r04", direction: "right" },
    { from: "r04", to: "r05", direction: "right" }, { from: "r05", to: "crown", direction: "up" },
    { from: "r05", to: "carriage", direction: "down", gate: "boss" },
    { from: "crown", to: "r06", direction: "right", gate: "rescued" },
    { from: "r06", to: "cells", direction: "down", gate: "rescued" },
  ],
};

export const CH5_RECORDS_MAP: Chapter5PaintedLayout = {
  id: "briarholdLedger", bounds: [34.5, 5.5, 10, 10], aspectRatio: "1 / 1",
  background: new URL("../../assets/maps/briarhold-records-v06.webp", import.meta.url).href,
  nodes: {
    hub: { point: [37.7, 14.5], portal: true },
    l00: { point: [37.7, 13.6], label: "Upper stair" },
    ledger: { point: [36.06, 11.73] },
  },
  edges: [
    { from: "hub", to: "l00", direction: "up" },
    { from: "l00", to: "ledger", direction: "up", via: [37.7, 11.73] },
  ],
};

export const CH5_WORKSHOP_MAP: Chapter5PaintedLayout = {
  id: "briarholdWorkshop", bounds: [28, 21, 12, 12], aspectRatio: "1 / 1",
  background: new URL("../../assets/maps/briarhold-workshop-v02.webp", import.meta.url).href,
  nodes: {
    hub: { point: [35.18, 21.2], portal: true },
    w00: { point: [35.18, 22.4], label: "Lower stair" },
    w01: { point: [34.7, 25.57], label: "Foot of the stair" },
    w02: { point: [34.68, 27], label: "Lamplit aisle" },
    workshop: { point: [34.55, 29.65] },
    w03: { point: [37, 27], label: "Stair foot" },
    signalLanding: { point: [39.1, 27], portal: true },
  },
  edges: [
    { from: "hub", to: "w00", direction: "down" },
    { from: "w00", to: "w01", direction: "down" },
    { from: "w01", to: "w02", direction: "down" },
    { from: "w02", to: "workshop", direction: "down" },
    { from: "w02", to: "w03", direction: "right", gate: "workshop-visited" },
    { from: "w03", to: "signalLanding", direction: "right" },
  ],
};

export const CH5_SIGNAL_LANDING_MAP: Chapter5PaintedLayout = {
  id: "briarholdSignalLanding", bounds: [0, 0, 12, 12], aspectRatio: "1 / 1",
  background: new URL("../../assets/maps/briarhold-signal-tower-landing-closed-v06.webp", import.meta.url).href,
  openBackground: new URL("../../assets/maps/briarhold-signal-tower-landing-open-v06.webp", import.meta.url).href,
  nodes: {
    workshop: { point: [1.6, 7.6], portal: true },
    signalLanding: { point: [4.45, 6.5] },
    door: { point: [3.9, 2.7], portal: true },
    s00: { point: [8.25, 7.15], label: "Foot of the tower ladder" },
    lanterns: { point: [9.35, 7.15], label: "Climb to the signal deck", portal: true },
  },
  edges: [
    { from: "workshop", to: "signalLanding", direction: "right" },
    { from: "signalLanding", to: "door", direction: "up" },
    { from: "signalLanding", to: "s00", direction: "right" },
    { from: "s00", to: "lanterns", direction: "right" },
  ],
};

export const CH5_SIGNAL_DECK_MAP: Chapter5PaintedLayout = {
  id: "briarholdSignalDeck", bounds: [0, 0, 12, 12], aspectRatio: "1 / 1",
  background: new URL("../../assets/maps/briarhold-signal-tower-deck-v06.webp", import.meta.url).href,
  nodes: {
    lanterns: { point: [6.15, 7.9], label: "Signal controls" },
    s01: { point: [10.05, 7.9], label: "Passage behind the ladder well" },
    s02: { point: [10.05, 6.65], label: "East step-off" },
    signalLanding: { point: [9.4, 6.65], label: "Climb down to the landing", portal: true },
  },
  edges: [
    { from: "lanterns", to: "s01", direction: "right" },
    { from: "s01", to: "s02", direction: "up" },
    { from: "s02", to: "signalLanding", direction: "left" },
  ],
};

export function getChapter5PaintedLayout(state: Chapter5SaveState) {
  if (!state.started || state.departed || state.returnedToBramblecross) return null;
  if (!state.briarhold.entry) return CH5_APPROACH_MAP.nodes[state.node] ? CH5_APPROACH_MAP : null;
  if (HUB_WAYPOINTS.some(point => point === state.mapWaypoint) &&
    ["landing", "hub", "door", "gathering", "ledger", "workshop"].includes(state.node)) return CH5_HUB_MAP;
  if (state.node === "ledger" || state.node === "hub" && state.mapWaypoint === "l00") return CH5_RECORDS_MAP;
  if (state.node === "workshop" || state.node === "hub" && (state.mapWaypoint === "w00" || state.mapWaypoint === "w01" || state.mapWaypoint === "w02")) return CH5_WORKSHOP_MAP;
  if (state.node === "signalLanding") return CH5_SIGNAL_LANDING_MAP;
  if (state.node === "lanterns") return CH5_SIGNAL_DECK_MAP;
  if (state.node === "door" && state.mapWaypoint === "r00") return CH5_RESCUE_MAP;
  if (["landing", "hub", "door", "gathering"].includes(state.node)) return CH5_HUB_MAP;
  return ["grille", "crown", "carriage", "cells"].includes(state.node) ? CH5_RESCUE_MAP : null;
}
export function getChapter5MapPosition(state: Chapter5SaveState): Chapter5MapPoint { return state.mapWaypoint || state.node; }
export function isChapter5MapWaypoint(value: unknown): value is Chapter5MapWaypoint { return CH5_MAP_WAYPOINTS.includes(value as Chapter5MapWaypoint); }
export function isChapter5MapPositionValid(state: Chapter5SaveState) {
  if (state.mapWaypoint === null) return true;
  const layout = getChapter5PaintedLayout(state);
  return isChapter5MapWaypoint(state.mapWaypoint) && !!layout?.nodes[state.mapWaypoint] &&
    (!state.view || state.view === "guardPeek" && state.mapWaypoint === "guardBend" ||
      state.view === "guardChallenge" && state.mapWaypoint === "guardBay" ||
      state.view === "workshopPlan" && state.mapWaypoint === "w01" ||
      state.view === "workshopCaught" && state.mapWaypoint === "w02") &&
    !state.pendingBattle && !state.briarhold.investigatorPending && !state.hubInterlude &&
    (!["courtApproach", "h05", "h06"].includes(state.mapWaypoint) || state.carriageStage === "rescued") &&
    (layout.id === "briarholdLedger" ? !state.ledgerOfficerDistracted :
      layout.id !== "briarholdCrownTable" || state.briarhold.innerDoorOpened && (state.lioSeen || state.node === "door" && state.mapWaypoint === "r00")) &&
    !(state.brackenDefeated && state.carriageStage !== "rescued");
}
