import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { CH5_APPROACH_MAP, CH5_RESCUE_MAP, getChapter5PaintedLayout } from "../src/data/chapter5Maps";
import { getChapter5MapNeighbors, moveChapter5OnMap, walkChapter5MapTo } from "../src/game/chapter5Map";
import { bluffChapter5GuardBay, buildChapter5SaveState, canLeaveChapter5Scene, chooseChapter5WorkshopApproach, enterChapter5GuardChallenge, leaveChapter5Scene, normalizeChapter5Save, sneakPastChapter5Workshop, type Chapter5SaveState } from "../src/game/chapter5Runtime";
import { parseDiskSaveText, serializeDiskSave } from "../src/game/save";

const payload = () => parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
const approach = (): Chapter5SaveState => ({ ...buildChapter5SaveState(), started: true, view: null });
const grille = (): Chapter5SaveState => ({ ...approach(), node: "grille", lioSeen: true,
  briarhold: { ...approach().briarhold, entry: "culvert", innerDoorOpened: true } });
function roundTrip(s: Chapter5SaveState) { const p = payload(); p.chapter5 = s; return parseDiskSaveText(serializeDiskSave("Map position", p)).payload.chapter5; }

test("every interior map crossing lands at the corresponding stair or doorway for arrows and map clicks", () => {
  const base = grille();
  const crossings = [
    ["hub", "h02", "up", "ledger", "briarholdLedger", "l00"],
    ["ledger", "l00", "down", "hub", "briarholdHub", "h02"],
    ["hub", "h03", "down", "workshop", "briarholdWorkshop", "w00"],
    ["workshop", "w00", "up", "hub", "briarholdHub", "h03"],
    ["workshop", "w03", "right", "signalLanding", "briarholdSignalLanding", "s05"],
    ["signalLanding", "s05", "left", "workshop", "briarholdWorkshop", "w03"],
    ["door", "guardStair", "down", "signalLanding", "briarholdSignalLanding", "s06"],
    ["signalLanding", "s06", "up", "door", "briarholdHub", "guardStair"],
    ["signalLanding", "s00", "right", "lanterns", "briarholdSignalDeck", "s02"],
    ["lanterns", "s02", "left", "signalLanding", "briarholdSignalLanding", "s00"],
    ["door", null, "right", "grille", "briarholdCrownTable", "r00"],
    ["door", "r00", "left", "door", "briarholdHub", null],
  ] as const;
  for (const [node, mapWaypoint, direction, portal, mapId, arrival] of crossings) {
    const start = { ...base, node, mapWaypoint };
    const end = moveChapter5OnMap(start, direction);
    expect(getChapter5PaintedLayout(end)?.id, `${node}/${mapWaypoint} to ${portal}`).toBe(mapId);
    expect(end).toMatchObject({ mapWaypoint: arrival, view: arrival === "s02" ? "lanterns" : null });
    expect(walkChapter5MapTo(start, portal)).toEqual(end);
    expect(roundTrip(end)).toEqual(end);
  }
});

test("a return through the inspection gallery keeps the correct map at the bend", () => {
  const start: Chapter5SaveState = { ...grille(), node: "door", mapWaypoint: "r00" };
  const bend = moveChapter5OnMap(start, "down");
  expect(bend).toMatchObject({ node: "door", mapWaypoint: "r01" });
  expect(getChapter5PaintedLayout(bend)?.id).toBe("briarholdCrownTable");
  expect(roundTrip(bend)).toEqual(bend);
  expect(moveChapter5OnMap(bend, "right")).toMatchObject({ node: "crown", mapWaypoint: "r02", view: "crown" });
});

test("registered painting coordinates and reciprocal arrow aliases match the accepted masters", () => {
  const master = JSON.parse(readFileSync("assets/reference/concept/environments/chapter-5-masters-v01/layout.json", "utf8"));
  for (const [layout, source] of [[CH5_APPROACH_MAP, master.approach], [CH5_RESCUE_MAP, master.rescue]] as const) {
    expect(layout.id).toBe(source.id);
    expect(layout.bounds).toEqual(source.bounds);
    for (const node of source.nodes) expect(layout.nodes[node.id].point).toEqual(node.point);
    for (const edge of source.edges) expect(layout.edges).toContainEqual(expect.objectContaining({ from: edge.from, to: edge.to, direction: edge.direction }));
    const s = layout === CH5_APPROACH_MAP ? approach() : { ...grille(), brackenDefeated: true, carriageStage: "rescued" as const };
    for (const id of Object.keys(layout.nodes)) {
      const neighbors = getChapter5MapNeighbors(s, id as any);
      expect(new Set(neighbors.map(n => n.direction)).size).toBe(neighbors.length);
      for (const neighbor of neighbors) expect(getChapter5MapNeighbors(s, neighbor.id).some(n => n.id === id)).toBe(true);
    }
  }
});

test("approach arrows save intermediate footsteps without inventing scenes, rolls or entry", () => {
  const original = approach();
  let s = moveChapter5OnMap(original, "down");
  expect(s).toMatchObject({ node: "overlook", mapWaypoint: "a01", view: null, checks: {} });
  expect(roundTrip(s)).toEqual(s);
  expect(moveChapter5OnMap(s, "up")).toMatchObject({ node: "overlook", mapWaypoint: null, view: null });
  s = moveChapter5OnMap(s, "right");
  expect(s.mapWaypoint).toBe("a02");
  s = moveChapter5OnMap(s, "right");
  expect(s).toMatchObject({ node: "ridge", mapWaypoint: null, view: "ridge" });
  expect(s.briarhold).toEqual(original.briarhold);
  expect(walkChapter5MapTo(original, "culvert")).toBe(original);
  const clicked = walkChapter5MapTo(original, "ridge");
  expect(clicked).toEqual(s);
  expect(moveChapter5OnMap(clicked, "down")).toMatchObject({ node: "ridge", mapWaypoint: "a04", view: null });
  expect(moveChapter5OnMap(clicked, "down").seenScenes.ridge).toBe(clicked.seenScenes.ridge);
});

test("the bridge connects to the tusker trail with both horizontal and vertical controls", () => {
  const home = parseDiskSaveText(readFileSync("public/saves/chapter-5-way-home-playtest.json", "utf8")).payload.chapter5;
  const bridge: Chapter5SaveState = { ...home, node: "eastRoad", view: null, woodsmanHeard: true,
    returnConversationHeard: true, returnRoute: "safe-detour" };
  for (const tuskersDefeated of [false, true]) {
    const start = { ...bridge, tuskersDefeated };
    const west = moveChapter5OnMap(start, "left");
    expect(west.node).toBe("hollowEdge");
    expect(moveChapter5OnMap(start, "down")).toEqual(west);
    const east = moveChapter5OnMap(west, "right");
    expect(east.node).toBe("eastRoad");
    expect(moveChapter5OnMap(west, "up")).toEqual(east);
    const hollow = moveChapter5OnMap(west, "left");
    expect(hollow).toMatchObject({ node: "hollow", returnRoute: "tusker-hollow", tuskersDefeated, returnConversationHeard: true });
    expect(roundTrip(hollow)).toEqual(hollow);
  }
});

test("main-floor paths keep the cover, stair turn, guard bend and court approach distinct", () => {
  const base = { ...grille(), node: "landing" as const, lioSeen: false,
    briarhold: { ...grille().briarhold, innerDoorOpened: false } };
  const down = (s: Chapter5SaveState) => moveChapter5OnMap(s, "down");
  const right = (s: Chapter5SaveState) => moveChapter5OnMap(s, "right");
  const gateArrival = { ...base, briarhold: { ...base.briarhold, entry: "receiving-gate" as const } };
  expect(down(gateArrival)).toBe(gateArrival);
  expect(down(base)).toMatchObject({ mapWaypoint: "courtApproach" });
  expect(() => normalizeChapter5Save({ ...gateArrival, mapWaypoint: "h06" })).toThrow();
  expect(walkChapter5MapTo(base, "gathering")).toBe(base);
  const passage = right(base);
  expect(passage.mapWaypoint).toBe("h01");
  const turn = down(passage);
  expect(turn.mapWaypoint).toBe("h03");
  expect(down(turn)).toMatchObject({ node: "hub", mapWaypoint: "w00", seenScenes: {}, hubPassages: 0 });
  const cover = right(passage);
  expect(cover).toMatchObject({ node: "hub", view: "hub" });
  const bend = down(right(cover));
  expect(bend.mapWaypoint).toBe("guardBend");
  expect(roundTrip(bend)).toEqual(bend);
  const peek = right(bend);
  expect(peek).toMatchObject({ view: "guardPeek", mapWaypoint: "guardBend" });
  expect(roundTrip(peek)).toEqual(peek);
  const challenge = enterChapter5GuardChallenge(peek);
  expect(challenge).toMatchObject({ node: "door", view: "guardChallenge", mapWaypoint: "guardBay" });
  expect(roundTrip(challenge)).toEqual(challenge);
  expect(leaveChapter5Scene(challenge)).toBe(challenge);
  expect(moveChapter5OnMap(challenge, "up")).toBe(challenge);
  const roll = { stat: "Heart", dc: 12, roll: 1, bonus: 0, total: 1, success: false, label: "Heart check" };
  const failed = bluffChapter5GuardBay(challenge, roll);
  expect(failed).toMatchObject({ view: "guardChallenge", briarhold: { alert: "alerted" } });
  expect(bluffChapter5GuardBay(failed, roll)).toBe(failed);
  const bay = bluffChapter5GuardBay(challenge, { ...roll, roll: 20, total: 20, success: true });
  expect(bay.briarhold).toMatchObject({ guardsDistracted: true, spareKeyFound: false, innerDoorOpened: false });
  expect(bay.mapWaypoint).toBe("guardBay");
  const door = moveChapter5OnMap(bay, "up");
  expect(door.node).toBe("door");
  expect(right(door).node).toBe("door");
  const gallery = right({ ...door, briarhold: { ...door.briarhold, innerDoorOpened: true } });
  expect(gallery).toMatchObject({ node: "door", mapWaypoint: "r00", lioSeen: false });
  expect(roundTrip(gallery)).toEqual(gallery);
  expect(moveChapter5OnMap(gallery, "up").view).toBe("grille");
  expect(down(down(bay))).toMatchObject({ node: "signalLanding", mapWaypoint: "s06" });

  const rescued = { ...base, lioSeen: true, brackenDefeated: true, carriageStage: "rescued" as const,
    briarhold: { ...base.briarhold, innerDoorOpened: true } };
  const approach = down(rescued);
  expect(approach.mapWaypoint).toBe("courtApproach");
  expect(roundTrip(approach)).toEqual(approach);
  const threshold = moveChapter5OnMap(down(approach), "left");
  expect(threshold.mapWaypoint).toBe("h06");
  expect(moveChapter5OnMap(threshold, "left").node).toBe("gathering");
});

test("the painted workshop retains the hub and signal connections through its cover stop", () => {
  const hub = { ...grille(), node: "hub" as const, hubPassages: 3 };
  const passage = moveChapter5OnMap(hub, "left");
  expect(passage.mapWaypoint).toBe("h01");
  const turn = moveChapter5OnMap(passage, "down");
  expect(turn.mapWaypoint).toBe("h03");
  const stair = moveChapter5OnMap(turn, "down");
  expect(stair.mapWaypoint).toBe("w00");
  expect(roundTrip(stair)).toEqual(stair);
  expect(moveChapter5OnMap(stair, "up")).toEqual(turn);
  const plan = moveChapter5OnMap(stair, "down");
  expect(plan).toMatchObject({ node: "workshop", view: "workshopPlan", mapWaypoint: "w01" });
  expect(roundTrip(plan)).toEqual(plan);
  expect(moveChapter5OnMap(plan, "down")).toBe(plan);
  expect(chooseChapter5WorkshopApproach(plan, "back")).toMatchObject({ node: "hub", view: null, mapWaypoint: "w00" });
  const roll = { stat: "Precision", dc: 12, roll: 1, bonus: 0, total: 1, success: false, label: "Precision check" };
  const caught = sneakPastChapter5Workshop(plan, roll);
  expect(caught).toMatchObject({ node: "workshop", view: "workshopCaught", mapWaypoint: "w02", briarhold: { alert: "alerted" } });
  expect(roundTrip(caught)).toEqual(caught);
  expect(moveChapter5OnMap(caught, "right")).toBe(caught);
  expect(sneakPastChapter5Workshop(caught, roll)).toBe(caught);
  const slippedPast = sneakPastChapter5Workshop(plan, { ...roll, roll: 20, total: 20, success: true });
  expect(slippedPast).toMatchObject({ node: "signalLanding", mapWaypoint: "s05", briarhold: plan.briarhold });
  const workshop = chooseChapter5WorkshopApproach(plan, "cover");
  expect(workshop).toMatchObject({ node: "workshop", view: "workshop", mapWaypoint: null });
  expect(walkChapter5MapTo(workshop, "hub")).toMatchObject({ mapWaypoint: "h03" });
  const landingStair = walkChapter5MapTo(workshop, "signalLanding");
  expect(landingStair).toMatchObject({ node: "signalLanding", mapWaypoint: "s05", view: null });
  expect(walkChapter5MapTo(landingStair, "workshop")).toMatchObject({ node: "workshop", mapWaypoint: "w03", view: null });
  const landing = moveChapter5OnMap(landingStair, "right");
  expect(landing).toMatchObject({ node: "signalLanding", view: "signalLanding" });
  const ladder = moveChapter5OnMap(landing, "right");
  expect(ladder.mapWaypoint).toBe("s00");
  expect(roundTrip(ladder)).toEqual(ladder);
  const stepOff = moveChapter5OnMap(ladder, "right");
  expect(stepOff).toMatchObject({ node: "lanterns", mapWaypoint: "s02", view: "lanterns" });
  expect(moveChapter5OnMap({ ...ladder, signalOfficerDefeated: true }, "right")).toMatchObject({ mapWaypoint: "s02", view: null });
  expect(walkChapter5MapTo(landing, "lanterns")).toEqual(stepOff);
  expect(roundTrip(stepOff)).toEqual(stepOff);
  const officer = moveChapter5OnMap(moveChapter5OnMap(stepOff, "up"), "left");
  expect(officer).toMatchObject({ node: "lanterns", mapWaypoint: "s04", view: "lanterns" });
  expect(roundTrip(officer)).toEqual(officer);
  const deck = moveChapter5OnMap(moveChapter5OnMap(stepOff, "down"), "left");
  expect(deck).toMatchObject({ node: "lanterns", mapWaypoint: null, view: "lanterns" });
  expect(walkChapter5MapTo(deck, "door")).toBe(deck);
  const returned = moveChapter5OnMap(stepOff, "left");
  expect(returned).toMatchObject({ node: "signalLanding", mapWaypoint: "s00", view: null });
  expect(walkChapter5MapTo(deck, "signalLanding")).toMatchObject({ node: "signalLanding", mapWaypoint: "s00", view: null });
  expect(walkChapter5MapTo(landing, "door").node).toBe("door");
  expect(() => normalizeChapter5Save({ ...hub, mapWaypoint: "w03" })).toThrow();
});

test("records footsteps preserve pre-entry knowledge and return through the same stair", () => {
  const hub = { ...grille(), node: "hub" as const, lioSeen: false, hubPassages: 3,
    briarhold: { ...grille().briarhold, innerDoorOpened: false } };
  const upperStair = moveChapter5OnMap(hub, "up");
  expect(upperStair.mapWaypoint).toBe("h02");
  const ready = moveChapter5OnMap(upperStair, "up");
  expect(ready).toMatchObject({ node: "hub", mapWaypoint: "l00", view: null });
  expect(roundTrip(ready)).toEqual(ready);
  expect(moveChapter5OnMap(ready, "down")).toEqual(upperStair);
  expect(normalizeChapter5Save({ ...ready, mapWaypoint: "l01" })).toEqual(ready);
  expect(ready.seenScenes.ledger).toBeUndefined();
  const cover = moveChapter5OnMap(ready, "up");
  expect(cover).toMatchObject({ node: "ledger", mapWaypoint: null, view: "ledger" });
  expect(moveChapter5OnMap(cover, "down")).toMatchObject({ mapWaypoint: "l00", view: null });
  expect(walkChapter5MapTo(hub, "ledger")).toEqual(ready);
  expect(walkChapter5MapTo(cover, "hub")).toMatchObject({ mapWaypoint: "h02" });
  expect(() => normalizeChapter5Save({ ...hub, node: "workshop", mapWaypoint: "l00" })).toThrow();
});

test("rescue arrows observe the north grille, return through E, and respect boss and captive gates", () => {
  const unseen = { ...grille(), lioSeen: false };
  expect(moveChapter5OnMap(unseen, "down")).toBe(unseen);
  expect(walkChapter5MapTo(unseen, "crown")).toBe(unseen);
  let s = moveChapter5OnMap(grille(), "down");
  expect(s.mapWaypoint).toBe("r00");
  expect(roundTrip(s)).toEqual(s);
  s = moveChapter5OnMap(s, "down");
  s = moveChapter5OnMap(s, "right");
  expect(s).toMatchObject({ node: "crown", mapWaypoint: "r02", view: "crown", brackenAnswered: false });
  expect(roundTrip(s)).toEqual(s);
  expect(walkChapter5MapTo(grille(), "crown")).toEqual(s);
  expect(moveChapter5OnMap(s, "right")).toBe(s);
  expect(moveChapter5OnMap(s, "down")).toBe(s);
  expect(walkChapter5MapTo({ ...s, view: null }, "cells")).toEqual({ ...s, view: null });
  const back = walkChapter5MapTo({ ...s, view: null }, "door");
  expect(back).toMatchObject({ node: "door", mapWaypoint: null });
  expect(getChapter5PaintedLayout(back)?.id).toBe("briarholdHub");
  expect(back.lioSeen).toBe(true);
  const locked = { ...grille(), node: "door" as const, briarhold: { ...grille().briarhold, innerDoorOpened: false } };
  expect(walkChapter5MapTo(locked, "grille").node).toBe("door");
});

test("the rescue emergency blocks every painted route; freed-party cleanup stays traversable", () => {
  const emergency = { ...grille(), node: "carriage" as const, brackenDefeated: true };
  expect(walkChapter5MapTo(emergency, "crown")).toBe(emergency);
  for (const direction of ["up", "down", "left", "right"] as const) expect(moveChapter5OnMap(emergency, direction)).toBe(emergency);
  const rescued = { ...emergency, carriageStage: "rescued" as const };
  const crown = walkChapter5MapTo(rescued, "crown");
  expect(crown.node).toBe("crown");
  const cells = walkChapter5MapTo({ ...crown, view: null }, "cells");
  expect(cells).toMatchObject({ node: "cells", mapWaypoint: null, view: "cells", cellsOpened: false, brackenLootClaimed: false });
  expect(cells.carriageStage).toBe("rescued");
});

test("legacy map locations resume at their named anchors and inconsistent waypoint saves reject", () => {
  const old = { ...grille() }; delete old.mapWaypoint;
  expect(normalizeChapter5Save(old)).toMatchObject({ node: "grille", mapWaypoint: null });
  for (const invalid of [{ ...approach(), mapWaypoint: "r00" }, { ...grille(), mapWaypoint: "a01" },
    { ...approach(), mapWaypoint: "a01", view: "overlook" }, { ...grille(), mapWaypoint: "r00", lioSeen: false },
    { ...approach(), mapWaypoint: 3 }, { ...approach(), mapWaypoint: "unknown" }]) expect(() => normalizeChapter5Save(invalid)).toThrow();
  expect(getChapter5PaintedLayout({ ...grille(), node: "hub" })?.id).toBe("briarholdHub");
  expect(getChapter5PaintedLayout({ ...grille(), departed: true })).toBeNull();
});

test("walking out of ordinary scenes acknowledges them and applies abandonment once", () => {
  const distracted = { ...grille(), node: "ledger" as const, view: "ledger" as const, ledgerOfficerDistracted: true };
  expect(canLeaveChapter5Scene(distracted)).toBe(true);
  expect(walkChapter5MapTo(distracted, "carriage")).toBe(distracted); // An invalid direction cannot dismiss the scene.
  const left = walkChapter5MapTo(distracted, "hub");
  expect(left).toMatchObject({ node: "ledger", mapWaypoint: "h02", ledgerOfficerDistracted: false, ledgerResolved: false, briarhold: { alert: "suspicious" } });
  expect(left.seenScenes.ledger).toMatch(/^scene-v1:/);
  const returned = moveChapter5OnMap(walkChapter5MapTo(left, "ledger"), "up");
  expect(returned).toMatchObject({ node: "ledger", ledgerOfficerDistracted: false, briarhold: { alert: "suspicious" } });
  expect(leaveChapter5Scene(leaveChapter5Scene(returned)).briarhold.alert).toBe("suspicious");
});

test("routine dismissal cannot bypass the opening, first sight, stealth choice, battle or rescue", () => {
  const base = grille();
  const locked = [
    { ...approach(), view: "opening" as const },
    { ...base, view: "grille" as const, lioSeen: false },
    { ...base, node: "hub" as const, view: "hub" as const, hubInterlude: "lamp" as const, hubPassages: 2 },
    { ...base, view: "investigator" as const, briarhold: { ...base.briarhold, investigatorPending: true } },
    { ...base, pendingBattle: "boss" as const },
    { ...base, node: "carriage" as const, view: "carriage" as const, brackenDefeated: true },
  ];
  for (const s of locked) {
    expect(canLeaveChapter5Scene(s)).toBe(false);
    expect(leaveChapter5Scene(s)).toBe(s);
    for (const direction of ["up", "down", "left", "right"] as const) expect(moveChapter5OnMap(s, direction)).toBe(s);
  }
});
