import type { Chapter5Node, Chapter5SaveState } from "../game/chapter5Runtime";
import { MAPS } from "./maps";

// Registered from the accepted revision-4 metre-space masters, not CH5_NODES'
// schematic grid. Keep source paintings and the full model under assets/reference.
const HUB_WAYPOINTS = ["h01", "h02", "h03", "guardCorridor", "guardBend", "guardBay", "guardStair", "courtApproach", "h05", "h06", "courtHatch"] as const;
const HIGH_TRAIL_WAYPOINTS = ["highTrailStoneGap", "highTrailClimb", "highTrailSwitchback", "highTrailUpperTurn",
  "highTrailShoulder", "highTrailEastBend", "highTrailLowerTurn", "highTrailDescent", "highTrailFernTurn"] as const;
export const CH5_MAP_WAYPOINTS = ["a01", "a02", "a03", "a04", "a05", "r00", "r01", "r02", "r03", "r04", "r05", "r06", "escapeDoor", "l00", "l02", "l03", "w00", "w01", "w02", "w03", "s00", "s01", "s02", "s03", "s04", "s05", "s06", ...HIGH_TRAIL_WAYPOINTS, ...HUB_WAYPOINTS] as const;
export type Chapter5MapWaypoint = typeof CH5_MAP_WAYPOINTS[number];
export type Chapter5MapPoint = Chapter5Node | Chapter5MapWaypoint;
export type Chapter5MapDirection = "up" | "down" | "left" | "right";
export type Chapter5PaintedLayout = {
  id: "briarholdApproach" | "briarholdHub" | "briarholdCrownTable" | "briarholdLedger" | "briarholdWorkshop" | "briarholdSignalLanding" | "briarholdSignalDeck" |
    "rainrootWest" | "rainrootEast" | "rainrootHighTrail" | "bramblecrossReturn";
  name?: string;
  bounds: readonly [number, number, number, number];
  aspectRatio: string;
  background: string;
  openBackground?: string;
  nodes: Partial<Record<Chapter5MapPoint, { point: readonly [number, number]; label?: string; portal?: boolean }>>;
  edges: { from: Chapter5MapPoint; to: Chapter5MapPoint; direction: Chapter5MapDirection; alternateDirection?: Chapter5MapDirection; via?: readonly (readonly [number, number])[]; gate?: "first-sight" | "boss" | "rescued" | "court-passage" | "culvert-arrival" | "ledger-secured" | "workshop-visited" }[];
};
export const CH5_COURT_HATCH = {
  src: new URL("../../assets/maps/briarhold-culvert-hatch-v01.webp", import.meta.url).href,
  point: [25.2, 22.95], width: 1.04, height: 1.62,
} as const;

export function isChapter5CourtPassageOpen(state: Chapter5SaveState) {
  return state.briarhold.entry === "culvert" || state.carriageStage === "rescued";
}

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
    guardStair: { point: [41.61, 22.65], label: "Top of the guard stair" },
    signalLanding: { point: [41.61, 23.5], portal: true },
    grille: { point: [43.1, 17.3], portal: true },
    courtApproach: { point: [32, 20], label: "Court approach" },
    h05: { point: [32, 22.9], label: "Court passage" },
    h06: { point: [29.6, 22.9], label: "Court threshold" },
    courtHatch: { point: [26.1, 22.15], label: "Culvert hatch in the sheltered court" },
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
    { from: "guardBay", to: "guardStair", direction: "down" },
    { from: "guardStair", to: "signalLanding", direction: "down" },
    { from: "door", to: "grille", direction: "right" },
    { from: "landing", to: "courtApproach", direction: "down", gate: "court-passage" },
    { from: "courtApproach", to: "h05", direction: "down", gate: "court-passage" },
    { from: "h05", to: "h06", direction: "left", gate: "court-passage" },
    { from: "h06", to: "courtHatch", direction: "left", gate: "culvert-arrival" },
    { from: "h06", to: "gathering", direction: "left", gate: "rescued" },
    { from: "gathering", to: "courtHatch", direction: "up", gate: "rescued" },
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
    r04: { point: [51.3, 19.65], label: "Far end of the south aisle" }, r05: { point: [51.95, 19.1], label: "East bend" },
    crown: { point: [50.7, 16.65], label: "Bracken’s route table" }, carriage: { point: [52.85, 19.1] },
    r06: { point: [57.8, 16.8], label: "East aisle" }, cells: { point: [57.8, 21.9] },
    escapeDoor: { point: [58.8, 18.15], label: "Bracken’s escape door" },
  },
  edges: [
    { from: "r00", to: "grille", direction: "up" },
    { from: "r00", to: "door", direction: "left" },
    { from: "r00", to: "r01", direction: "down", gate: "first-sight" },
    { from: "r01", to: "r02", direction: "right", gate: "first-sight" },
    { from: "r02", to: "r03", direction: "right", gate: "boss" }, { from: "r03", to: "r04", direction: "right" },
    { from: "r04", to: "r05", direction: "right" }, { from: "r05", to: "crown", direction: "up" },
    { from: "r05", to: "carriage", direction: "right", gate: "boss" },
    { from: "crown", to: "r06", direction: "right", gate: "rescued" },
    { from: "r06", to: "escapeDoor", direction: "right", alternateDirection: "down", gate: "rescued" },
    { from: "escapeDoor", to: "cells", direction: "down", gate: "rescued" },
  ],
};

export const CH5_RECORDS_MAP: Chapter5PaintedLayout = {
  id: "briarholdLedger", bounds: [34.5, 5.5, 10, 10], aspectRatio: "1 / 1",
  background: new URL("../../assets/maps/briarhold-records-v06.webp", import.meta.url).href,
  nodes: {
    hub: { point: [37.7, 14.5], portal: true },
    l00: { point: [37.7, 13.6], label: "Upper stair" },
    ledger: { point: [36.06, 11.73] },
    l02: { point: [36.97, 7.95], label: "Tally recess" },
    l03: { point: [39.78, 8.6], label: "Writing desk" },
  },
  edges: [
    { from: "hub", to: "l00", direction: "up" },
    { from: "l00", to: "ledger", direction: "up", via: [[37.7, 11.73]] },
    { from: "ledger", to: "l02", direction: "up", via: [[36.97, 11.73]], gate: "ledger-secured" },
    { from: "l02", to: "l03", direction: "right", gate: "ledger-secured" },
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
    w03: { point: [37, 27], label: "Foot of the east stair" },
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
    s05: { point: [2.8, 7.6], label: "Workshop stair" },
    s06: { point: [3.9, 4.2], label: "Inner-post stair" },
    s00: { point: [8.25, 7.15], label: "Foot of the tower ladder" },
    lanterns: { point: [9.35, 7.15], label: "Climb to the signal deck", portal: true },
  },
  edges: [
    { from: "workshop", to: "s05", direction: "right" },
    { from: "s05", to: "signalLanding", direction: "right" },
    { from: "signalLanding", to: "s06", direction: "up" },
    { from: "s06", to: "door", direction: "up" },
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
    s02: { point: [9.85, 6.65], label: "Top of the tower ladder" },
    s03: { point: [9.85, 4.3], label: "Passage beside the speaking tube" },
    s04: { point: [5.65, 4.3], label: "Signal officer’s post" },
    signalLanding: { point: [9.4, 6.65], label: "Climb down to the landing", portal: true },
  },
  edges: [
    { from: "lanterns", to: "s01", direction: "right" },
    { from: "s01", to: "s02", direction: "up" },
    { from: "s02", to: "signalLanding", direction: "left" },
    { from: "s02", to: "s03", direction: "up" },
    { from: "s03", to: "s04", direction: "left" },
    { from: "s04", to: "lanterns", direction: "down", via: [[5.65, 7.9]] },
  ],
};

export const CH5_RAINROOT_WEST_MAP: Chapter5PaintedLayout = {
  id: "rainrootWest", name: "Rainroot ridge and clearing", bounds: [0, 0, 48, 27], aspectRatio: "16 / 9",
  background: new URL("../../assets/maps/rainroot-west-ridge-v01.webp", import.meta.url).href,
  nodes: {
    dawn: { point: [5.6, 13.9] },
    returnRidge: { point: [19, 9.1] },
    woodsman: { point: [33.3, 13] },
    fork: { point: [47, 13.5], portal: true, label: "→ Continue to the trail fork" },
  },
  edges: [
    { from: "dawn", to: "returnRidge", direction: "right", via: [[8.9, 13], [13.4, 12.3], [16.2, 10.4]] },
    { from: "returnRidge", to: "woodsman", direction: "right", via: [[21.7, 9.8], [23.7, 11.5], [25.6, 12.9], [28.1, 13.7]] },
    { from: "woodsman", to: "fork", direction: "right", via: [[38.2, 13.9], [41.4, 13.3], [43.5, 13.4]] },
  ],
};

export const CH5_RAINROOT_EAST_MAP: Chapter5PaintedLayout = {
  id: "rainrootEast", name: "Rainroot fork and eastern bridge", bounds: [0, 0, 48, 27], aspectRatio: "16 / 9",
  background: new URL("../../assets/maps/rainroot-east-crossing-v02.webp", import.meta.url).href,
  nodes: {
    woodsman: { point: [.8, 13.2], portal: true, label: "← Back to Garrick’s clearing" },
    fork: { point: [5.8, 13.5] },
    detour: { point: [11.75, 0], portal: true, label: "↑ Take the high trail" },
    longTrail: { point: [28.15, 0], portal: true, label: "↑ Climb back to the high trail" },
    hollow: { point: [12.9, 19] },
    hollowEdge: { point: [24.7, 18.8] },
    eastRoad: { point: [33.15, 13.38], label: "Eastern footbridge" },
    townGate: { point: [47, 13.35], portal: true, label: "→ Follow the road to Bramblecross" },
  },
  edges: [
    { from: "woodsman", to: "fork", direction: "right" },
    { from: "fork", to: "detour", direction: "up", via: [[6.7, 12.1], [7.85, 9.3], [9.1, 8.1], [10.6, 7.15], [11.75, 5.5], [12.1, 3.5]] },
    { from: "longTrail", to: "eastRoad", direction: "down", via: [[27.3, 3.6], [27.7, 4.65], [27.95, 6.5], [27.55, 8.8], [28.25, 10.35], [29.8, 11.6], [31.65, 12.6]] },
    { from: "fork", to: "hollow", direction: "down", via: [[7, 15.6], [9.2, 16.85], [10.35, 18.8], [11.55, 19.2]] },
    { from: "hollow", to: "hollowEdge", direction: "right", via: [[15.2, 20], [16.9, 20.65], [19.85, 20.55], [22.65, 19.85]] },
    { from: "hollowEdge", to: "eastRoad", direction: "right", alternateDirection: "up", via: [[27.65, 17.5], [30.6, 15.6]] },
    { from: "eastRoad", to: "townGate", direction: "right" },
  ],
};

export const CH5_RAINROOT_HIGH_TRAIL_MAP: Chapter5PaintedLayout = {
  id: "rainrootHighTrail", name: "Rainroot high fir trail", bounds: [0, 0, 48, 27], aspectRatio: "16 / 9",
  background: new URL("../../assets/maps/rainroot-high-trail-v02.webp", import.meta.url).href,
  nodes: {
    fork: { point: [10.2, 27], portal: true, label: "↓ Return to the fork" },
    detour: { point: [9.3, 24.8] },
    highTrailStoneGap: { point: [8.1, 19.2], label: "Silverleaf fern bank" },
    highTrailClimb: { point: [8.55, 9], label: "Fir slope" },
    highTrailSwitchback: { point: [26.3, 6.8], label: "Upper switchback" },
    highTrailUpperTurn: { point: [22.4, 4], label: "Upper hairpin" },
    highTrailShoulder: { point: [35.6, 1.75], label: "Rocky shoulder campsite" },
    highTrailEastBend: { point: [44.1, 5.7], label: "East bend" },
    highTrailLowerTurn: { point: [36.3, 9.3], label: "Lower hairpin" },
    highTrailDescent: { point: [43.9, 14.1], label: "Pine descent" },
    highTrailFernTurn: { point: [35.05, 20.3], label: "Lower switchback" },
    longTrail: { point: [28.2, 24], label: "Bridge descent" },
    eastRoad: { point: [26.8, 27], portal: true, label: "↓ Descend to the eastern bridge" },
  },
  edges: [
    { from: "fork", to: "detour", direction: "up" },
    { from: "detour", to: "highTrailStoneGap", direction: "up", via: [[7.35, 22.9], [7.25, 21.6]] },
    { from: "highTrailStoneGap", to: "highTrailClimb", direction: "up", via: [[7.05, 16.65], [5.1, 14.45], [3.6, 12.9], [3.95, 11.4], [5.6, 10.05]] },
    { from: "highTrailClimb", to: "highTrailSwitchback", direction: "right", via: [[11.4, 8.6], [15.5, 8.5], [18.3, 8.35], [21.25, 7.55], [24.25, 7.4]] },
    { from: "highTrailSwitchback", to: "highTrailUpperTurn", direction: "up", via: [[26.45, 6], [24.9, 5.05]] },
    { from: "highTrailUpperTurn", to: "highTrailShoulder", direction: "right", via: [[23.8, 3.4], [29.25, 3.55], [32.3, 2.25]] },
    { from: "highTrailShoulder", to: "highTrailEastBend", direction: "right", via: [[38.65, 1.95], [40.95, 3.65], [43.45, 4.8]] },
    { from: "highTrailEastBend", to: "highTrailLowerTurn", direction: "down", via: [[42.6, 6.7], [39, 7.7], [36.6, 8.85]] },
    { from: "highTrailLowerTurn", to: "highTrailDescent", direction: "right", via: [[36.2, 9.6], [37.4, 10.5], [41.1, 11.65], [43.2, 12.7]] },
    { from: "highTrailDescent", to: "highTrailFernTurn", direction: "down", via: [[42.45, 15.45], [38.65, 16.55], [35.2, 18], [34.6, 19.2]] },
    { from: "highTrailFernTurn", to: "longTrail", direction: "down", via: [[33.65, 21.3], [30.2, 22.6]] },
    { from: "longTrail", to: "eastRoad", direction: "down" },
  ],
};

export const CH5_BRAMBLECROSS_RETURN_MAP: Chapter5PaintedLayout = {
  id: "bramblecrossReturn", name: "Bramblecross homecoming", bounds: [0, 0, 40, 30], aspectRatio: "4 / 3",
  background: MAPS.bramblecross.backgroundImage,
  nodes: {
    townGate: { point: [19.65, 24.7] },
    square: { point: [19.65, 11.05] },
    watchhouse: { point: [19.65, 9.15] },
  },
  edges: [
    { from: "townGate", to: "square", direction: "up" },
    { from: "square", to: "watchhouse", direction: "up" },
  ],
};

export function getChapter5PaintedLayout(state: Chapter5SaveState) {
  if (!state.started) return null;
  if (state.returnedToBramblecross) return CH5_BRAMBLECROSS_RETURN_MAP.nodes[state.node] ? CH5_BRAMBLECROSS_RETURN_MAP : null;
  if (state.departed) {
    const west = CH5_RAINROOT_WEST_MAP.nodes[state.node];
    if (west && !west.portal) return CH5_RAINROOT_WEST_MAP;
    if (state.node === "detour" || state.node === "longTrail") return CH5_RAINROOT_HIGH_TRAIL_MAP;
    const east = CH5_RAINROOT_EAST_MAP.nodes[state.node];
    return east && !east.portal ? CH5_RAINROOT_EAST_MAP : null;
  }
  if (!state.briarhold.entry) return CH5_APPROACH_MAP.nodes[state.node] ? CH5_APPROACH_MAP : null;
  if (HUB_WAYPOINTS.some(point => point === state.mapWaypoint) &&
    ["landing", "hub", "door", "gathering", "ledger", "workshop"].includes(state.node)) return CH5_HUB_MAP;
  if (state.node === "ledger" || state.node === "hub" && state.mapWaypoint === "l00") return CH5_RECORDS_MAP;
  if (state.node === "workshop" || state.node === "hub" && (state.mapWaypoint === "w00" || state.mapWaypoint === "w01" || state.mapWaypoint === "w02")) return CH5_WORKSHOP_MAP;
  if (state.node === "signalLanding") return CH5_SIGNAL_LANDING_MAP;
  if (state.node === "lanterns") return CH5_SIGNAL_DECK_MAP;
  if (state.node === "door" && (state.mapWaypoint === "r00" || state.mapWaypoint === "r01")) return CH5_RESCUE_MAP;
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
      state.view === "workshopCaught" && state.mapWaypoint === "w02" ||
      state.view === "ledger" && (state.mapWaypoint === "l02" || state.mapWaypoint === "l03") && state.ledgerResolved ||
      state.view === "crown" && state.node === "crown" && state.mapWaypoint === "r02" && state.lioSeen && !state.brackenDefeated ||
      state.view === "lanterns" && (state.mapWaypoint === "s02" || state.mapWaypoint === "s04") && !state.signalOfficerDefeated && !state.brackenDefeated) &&
    (!state.pendingBattle || state.pendingBattle === "signalOfficer" && state.mapWaypoint === "s04" ||
      state.pendingBattle === "boss" && state.mapWaypoint === "r02" && state.node === "crown") &&
    !state.briarhold.investigatorPending && !state.hubInterlude &&
    (!["courtApproach", "h05", "h06", "courtHatch"].includes(state.mapWaypoint) || isChapter5CourtPassageOpen(state)) &&
    (layout.id === "briarholdLedger" ? !state.ledgerOfficerDistracted && (state.mapWaypoint === "l00" || state.ledgerResolved) :
      layout.id !== "briarholdCrownTable" || state.briarhold.innerDoorOpened && (state.lioSeen || state.node === "door" && state.mapWaypoint === "r00")) &&
    !(state.brackenDefeated && state.carriageStage !== "rescued");
}
