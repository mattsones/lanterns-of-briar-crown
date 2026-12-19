import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { buildChapter5SaveState, finishChapter5Battle, freeLedgerClerk, getChapter5Edges, moveChapter5, normalizeChapter5Save, type Chapter5SaveState } from "../src/game/chapter5Runtime";
import * as progress from "../src/game/chapter5Progress";
import { parseDiskSaveText, serializeDiskSave } from "../src/game/save";
import { getBriarholdDepartureErrors } from "../src/game/chapter5";
import { getChapter5FullOutcome } from "../src/story/chapter5Aftermath";
import { getChapter5PaintedLayout } from "../src/data/chapter5Maps";
import { moveChapter5OnMap, walkChapter5MapTo } from "../src/game/chapter5Map";

const fixture = () => parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
const rescued = (): Chapter5SaveState => ({ ...buildChapter5SaveState(), started: true, node: "carriage", view: "carriage",
  briarhold: { ...buildChapter5SaveState().briarhold, entry: "culvert", innerDoorOpened: true },
  lioSeen: true, brackenDefeated: true, carriageStage: "rescued", milestoneAwarded: true });
const at = (s: Chapter5SaveState, node: Chapter5SaveState["node"]): Chapter5SaveState => ({ ...s, node, view: node });
function gather() {
  let s = progress.acceptOfficerSurrender(at(rescued(), "ledger"));
  s = freeLedgerClerk(s);
  s = progress.collectChapter5Evidence(s, "transfer-ledger");
  s = progress.collectChapter5Evidence(s, "genuine-office-instruction");
  s = progress.resolveChapter5Workshop(at(s, "workshop"), "surrendered");
  s = progress.collectChapter5Evidence(s, "false-seals");
  s = progress.freeChapter5WorkshopCaptive(s);
  s = progress.collectChapter5Evidence(at(s, "crown"), "examiner-transfer-record");
  s = progress.openChapter5Cells(at(s, "cells"));
  return at(progress.freeChapter5CellCaptive(s, "warden"), "gathering");
}
function depart() {
  const companion = fixture().companion;
  return progress.departChapter5Briarhold(progress.restChapter5Party(progress.reuniteChapter5Siblings(progress.hearChapter5Examiner(gather()), companion)), companion);
}
test("legacy carriage checkpoints continue with unearned cleanup and cannot skip safe reunion", () => {
  const raw = rescued();
  for (const key of Object.keys(progress.buildChapter5Progress())) delete raw[key];
  let s = normalizeChapter5Save(raw);
  expect(s).toMatchObject({ evidence: [], porterFreed: false, wardenFreed: false, examinerLeadLearned: false, caseWallComplete: false });
  expect(progress.isChapter5Complete(s)).toBe(false);
  expect(getChapter5Edges(s)).toContainEqual(["crown", "cells"]);
  s = at(s, "gathering");
  expect(progress.hearChapter5Examiner(s)).toBe(s);
  expect(progress.departChapter5Briarhold(s, fixture().companion)).toBe(s);
  const gathered = gather();
  expect(progress.isChapter5CleanupReady(gathered)).toBe(true);
  expect(progress.reuniteChapter5Siblings(gathered, fixture().companion)).toBe(gathered);
  expect(depart().departed).toBe(true);
});
test("each prisoner and original matters independently to the departure gate", () => {
  const complete = progress.restChapter5Party(progress.reuniteChapter5Siblings(progress.hearChapter5Examiner(gather()), fixture().companion));
  expect(getBriarholdDepartureErrors(progress.getChapter5Outcome(complete))).toEqual([]);
  for (const flag of ["clerkFreed", "porterFreed", "wardenFreed", "siblingsReunited", "examinerLeadLearned", "postRescueRested"] as const) {
    const missing = { ...complete, [flag]: false };
    expect(progress.departChapter5Briarhold(missing, fixture().companion)).toBe(missing);
  }
  for (const id of complete.evidence) {
    const missing = { ...complete, evidence: complete.evidence.filter(item => item !== id) };
    expect(progress.departChapter5Briarhold(missing, fixture().companion)).toBe(missing);
  }
});
test("originals require physical access, remain distinct inventory items, and rewards apply once", () => {
  const start = at(rescued(), "ledger");
  expect(progress.collectChapter5Evidence(start, "transfer-ledger")).toBe(start);
  expect(progress.collectChapter5Evidence(start, "false-seals")).toBe(start);
  const gathered = gather();
  const supplied = progress.packChapter5Supplies(gathered);
  const hero = fixture().player;
  const rewarded = progress.applyChapter5ProgressRewards(rescued(), supplied, hero);
  expect(rewarded.gold).toBe(hero.gold + 12);
  expect(rewarded.inventory.healing_fizzpop).toBe((hero.inventory.healing_fizzpop || 0) + 2);
  for (const item of [...Object.values(progress.CHAPTER_5_EVIDENCE_ITEMS), "true_seal_fragment", "briar_chain_link"]) expect(rewarded.inventory[item]).toBe(1);
  expect(progress.applyChapter5ProgressRewards(supplied, supplied, rewarded)).toEqual(rewarded);
  expect(progress.packChapter5Supplies(supplied)).toBe(supplied);
  expect(progress.collectChapter5Evidence(at(supplied, "ledger"), "transfer-ledger").evidence).toHaveLength(4);
});

test("Bracken's sabre can be collected after rescue and is never awarded twice or restored after sale", () => {
  const ready = at(rescued(), "crown"), hero = fixture().player;
  for (const blocked of [at(ready, "carriage"), { ...ready, pendingBattle: "boss" as const },
    { ...ready, brackenDefeated: false }, { ...ready, carriageStage: "free-lio" as const }, { ...ready, departed: true }])
    expect(progress.claimChapter5BrackenLoot(blocked)).toBe(blocked);
  const claimed = progress.claimChapter5BrackenLoot(ready);
  const awarded = progress.applyChapter5ProgressRewards(ready, claimed, hero);
  expect(awarded.inventory.brackens_sabre).toBe((hero.inventory.brackens_sabre || 0) + 1);
  expect(awarded.equipment).toEqual(hero.equipment);
  expect(progress.claimChapter5BrackenLoot(claimed)).toBe(claimed);
  const payload = parseDiskSaveText(serializeDiskSave("Bracken's sabre", { ...fixture(), chapter5: claimed, player: awarded })).payload;
  expect(payload.chapter5.brackenLootClaimed).toBe(true);
  expect(progress.applyChapter5ProgressRewards(payload.chapter5, payload.chapter5, payload.player)).toEqual(payload.player);
  const sold = { ...awarded, inventory: { ...awarded.inventory, brackens_sabre: 0 } };
  expect(progress.applyChapter5ProgressRewards(claimed, claimed, sold).inventory.brackens_sabre).toBe(0);
});

test("court rest waits for every captive, revives the active companion and cannot heal twice", () => {
  const before = gather(), hero = { ...fixture().player, hp: 2 }, companion = { ...fixture().companion, hp: 0 };
  for (const blocked of [at(before, "landing"), { ...before, pendingBattle: "tuskers" as const },
    ...["clerkFreed", "porterFreed", "wardenFreed"].map(field => ({ ...before, [field]: false })), { ...before, departed: true }])
    expect(progress.restChapter5Party(blocked)).toBe(blocked);
  // People can rest while the remaining paperwork is still being gathered.
  expect(progress.restChapter5Party({ ...before, evidence: [] }).postRescueRested).toBe(true);
  const rested = progress.restChapter5Party(before);
  const healed = progress.applyChapter5Rest(before, rested, hero, companion);
  expect(healed.player.hp).toBe(hero.maxHp);
  expect(healed.companion.hp).toBe(companion.maxHp);
  expect(healed.player.inventory).toEqual(hero.inventory);
  expect(progress.restChapter5Party(rested)).toBe(rested);
  expect(progress.applyChapter5Rest(rested, rested, hero, companion)).toEqual({ player: hero, companion });
  const absent = { ...companion, recruited: false };
  expect(progress.applyChapter5Rest(before, rested, hero, absent).companion).toBe(absent);
  const readyToLeave = progress.reuniteChapter5Siblings(progress.hearChapter5Examiner(before), companion);
  expect(progress.departChapter5Briarhold(readyToLeave, companion)).toBe(readyToLeave);
  expect(progress.departChapter5Briarhold(progress.restChapter5Party(readyToLeave), companion).departed).toBe(true);
});

test("new reward/rest fields preserve unearned checkpoints and migrate departed legacy parties without gifts", () => {
  const oldCourt = { ...gather() };
  delete oldCourt.brackenLootClaimed; delete oldCourt.postRescueRested;
  expect(normalizeChapter5Save(oldCourt)).toMatchObject({ brackenLootClaimed: false, postRescueRested: false });
  const oldRoad = { ...depart() };
  delete oldRoad.brackenLootClaimed; delete oldRoad.postRescueRested;
  const migrated = normalizeChapter5Save(oldRoad);
  expect(migrated).toMatchObject({ departed: true, brackenLootClaimed: false, postRescueRested: true });
  const hero = { ...fixture().player, hp: 2 }, companion = { ...fixture().companion, hp: 0 };
  expect(progress.applyChapter5Rest(migrated, migrated, hero, companion)).toEqual({ player: hero, companion });
  expect(progress.applyChapter5ProgressRewards(migrated, migrated, hero).inventory.brackens_sabre || 0).toBe(0);
  for (const invalid of [{ ...rescued(), postRescueRested: true }, { ...rescued(), carriageStage: "free-lio", brackenLootClaimed: true },
    { ...gather(), postRescueRested: "yes" }, { ...gather(), brackenLootClaimed: 1 }])
    expect(() => normalizeChapter5Save(invalid)).toThrow(/Chapter 5/);
});
test("conscious companion interventions are optional, once-only, and never grant feed access from cover", () => {
  const before: Chapter5SaveState = { ...rescued(), brackenDefeated: false, carriageStage: "secure-carriage", milestoneAwarded: false, node: "workshop", view: "workshop" };
  const rowan = fixture().companion;
  expect(progress.resolveChapter5Workshop(before, "contained", { ...rowan, hp: 0 })).toBe(before);
  expect(progress.resolveChapter5Workshop(before, "contained", { ...rowan, recruited: false })).toBe(before);
  const contained = progress.resolveChapter5Workshop(before, "contained", rowan);
  expect(contained).toMatchObject({ workshopResolved: true, workshopResolution: "contained", rowanContainmentUsed: true });
  expect(progress.resolveChapter5Workshop(contained, "contained", rowan)).toBe(contained);
  const moss = { ...rowan, id: "moss" as const };
  expect(progress.bypassChapter5Feed(before, moss)).toBe(before);
  expect(progress.bypassChapter5Feed(contained, { ...moss, hp: 0 })).toBe(contained);
  const bypassed = progress.bypassChapter5Feed(contained, moss);
  expect(bypassed.briarhold.workshopDisabled).toBe(true);
  expect(progress.bypassChapter5Feed(bypassed, moss)).toBe(bypassed);
  expect(normalizeChapter5Save(bypassed)).toEqual(bypassed);
});

test("warning the chained worker buys one visit to the bench; his rescue requires securing the supervisor", () => {
  const before = { ...rescued(), brackenDefeated: false, carriageStage: "secure-carriage" as const,
    milestoneAwarded: false, node: "workshop" as const, view: "workshop" as const, hubPassages: 3 };
  const warned = progress.resolveChapter5Workshop(before, "bypassed");
  expect(progress.freeChapter5WorkshopCaptive(warned)).toBe(warned);
  expect(progress.resolveChapter5Workshop(warned, "bypassed")).toBe(warned);
  const gathered = progress.collectChapter5Evidence(warned, "false-seals");
  const left = moveChapter5({ ...gathered, view: null }, "hub");
  expect(left).toMatchObject({ workshopResolved: false, workshopResolution: "bypassed", porterFreed: false });
  expect(normalizeChapter5Save(left)).toEqual(left);
  const returned = moveChapter5({ ...left, view: null }, "workshop");
  expect(returned.view).toBe("workshop");
  expect(progress.freeChapter5WorkshopCaptive(returned)).toBe(returned);
  const secured = progress.resolveChapter5Workshop(returned, "contained", fixture().companion);
  const freed = progress.freeChapter5WorkshopCaptive(secured);
  expect(freed).toMatchObject({ porterFreed: true, cellsOpened: false, workshopResolution: "contained" });
  expect(freed.briarhold).toEqual(before.briarhold);
  expect(progress.freeChapter5WorkshopCaptive(freed)).toBe(freed);
  expect(normalizeChapter5Save(freed)).toEqual(freed);
});

test("the worker can be rescued after the boss, and old cell rescues retain their location", () => {
  const late = progress.resolveChapter5Workshop(at(rescued(), "workshop"), "surrendered");
  const free = progress.freeChapter5WorkshopCaptive(late);
  expect(free.porterFreed).toBe(true);
  expect(progress.freeChapter5CellCaptive(progress.openChapter5Cells(at(late, "cells")), "porter").porterFreed).toBe(false);
  const old = { ...rescued(), node: "cells" as const, view: "cells" as const, cellsOpened: true };
  delete (old as Partial<Chapter5SaveState>).porterAtWorkshop;
  const restored = normalizeChapter5Save(old);
  expect(restored.porterAtWorkshop).toBe(false);
  const legacyFree = progress.freeChapter5CellCaptive(restored, "porter");
  expect(legacyFree.porterFreed).toBe(true);
  expect(normalizeChapter5Save(legacyFree)).toEqual(legacyFree);
  const early = { ...rescued(), porterAtWorkshop: undefined };
  expect(normalizeChapter5Save(early)).toMatchObject({ porterAtWorkshop: true, porterFreed: false });
});
test("woodsman warning gates both routes; a player may retreat from the hollow and keep all story", () => {
  let s = { ...depart(), node: "woodsman" as const, view: null };
  expect(getChapter5PaintedLayout(s)?.id).toBe("rainrootWest");
  expect(moveChapter5OnMap(s, "right").node).toBe("woodsman");
  s = progress.hearChapter5Woodsman(at(s, "woodsman"), fixture().companion) as typeof s;
  let route = moveChapter5OnMap(s, "right");
  expect(getChapter5PaintedLayout(route)?.id).toBe("rainrootEast");
  expect(walkChapter5MapTo(s, "fork")).toEqual(route);
  expect(moveChapter5OnMap(route, "left").node).toBe("woodsman");
  route = moveChapter5({ ...route, view: null }, "hollow");
  expect(moveChapter5({ ...route, view: null }, "hollowEdge").node).toBe("hollow");
  route = moveChapter5({ ...route, view: null }, "fork");
  route = walkChapter5MapTo(route, "detour");
  expect(getChapter5PaintedLayout(route)?.id).toBe("rainrootHighTrail");
  expect(route).toMatchObject({ node: "detour", mapWaypoint: null });
  expect(moveChapter5OnMap(route, "down").node).toBe("fork");
  expect(walkChapter5MapTo(route, "longTrail")).toBe(route);
  const reverse = { up: "down", down: "up", left: "right", right: "left" } as const;
  for (const [direction, waypoint] of [["up", "highTrailStoneGap"], ["up", "highTrailClimb"],
    ["right", "highTrailSwitchback"], ["up", "highTrailUpperTurn"], ["right", "highTrailShoulder"], ["right", "highTrailEastBend"],
    ["down", "highTrailLowerTurn"], ["right", "highTrailDescent"], ["down", "highTrailFernTurn"]] as const) {
    const previous = route;
    route = moveChapter5OnMap(route, direction);
    expect(route.mapWaypoint).toBe(waypoint);
    expect(moveChapter5OnMap(route, reverse[direction])).toMatchObject({ node: previous.node, mapWaypoint: previous.mapWaypoint });
    expect(normalizeChapter5Save(route)).toEqual(route);
  }
  route = moveChapter5OnMap(route, "down");
  expect(route).toMatchObject({ node: "longTrail", mapWaypoint: null });
  expect(getChapter5PaintedLayout({ ...route, view: null })?.id).toBe("rainrootHighTrail");
  route = moveChapter5OnMap(route, "down");
  expect(getChapter5PaintedLayout(route)?.id).toBe("rainrootEast");
  expect(moveChapter5OnMap(route, "up").node).toBe("longTrail");
  expect(route).toMatchObject({ node: "eastRoad", view: "eastRoad", returnRoute: "safe-detour", tuskersDefeated: false });
  expect(moveChapter5({ ...route, view: null }, "townGate").node).toBe("eastRoad");
  route = progress.hearChapter5ReturnTalk(route, fixture().companion);
  const town = walkChapter5MapTo(route, "townGate");
  expect(town.returnedToBramblecross).toBe(true);
  expect(getChapter5PaintedLayout(town)?.id).toBe("bramblecrossReturn");
  expect(normalizeChapter5Save(town)).toEqual(town);
  expect(moveChapter5OnMap(town, "up").node).toBe("square");
});
test("tusker battle and victory round-trip without changing station awareness or duplicating experience", () => {
  const s: Chapter5SaveState = { ...depart(), node: "hollow", view: null, woodsmanHeard: true, returnRoute: "tusker-hollow", pendingBattle: "tuskers" };
  const p = fixture(); p.chapter5 = s;
  expect(parseDiskSaveText(serializeDiskSave("Tusker retry", p)).payload.chapter5).toEqual(s);
  const won = finishChapter5Battle(s);
  expect(won.briarhold).toEqual(s.briarhold);
  const hero = progress.applyChapter5ProgressRewards(s, won, p.player);
  expect(hero.xp).toBe(p.player.xp + 8);
  expect(hero.gold).toBe(p.player.gold);
  expect(hero.inventory.tusker_bristles).toBe(1);
  expect(finishChapter5Battle(won)).toBe(won);
  expect(progress.applyChapter5ProgressRewards(won, won, hero)).toEqual(hero);
  expect(moveChapter5({ ...won, view: null }, "hollowEdge").node).toBe("hollowEdge");
});
test("Hesta guarantees the first brew and gives a visible bonus on later attempts", () => {
  const trail = { ...at({ ...depart(), woodsmanHeard: true, returnRoute: "safe-detour" }, "detour"), view: null,
    mapWaypoint: "highTrailStoneGap" } as const;
  const herb = progress.harvestChapter5Silverleaf(trail);
  expect(progress.harvestChapter5Silverleaf(herb)).toBe(herb);
  const missed = { ...at(trail, "eastRoad"), mapWaypoint: null, view: null, returnConversationHeard: true };
  expect(progress.harvestChapter5Silverleaf(missed)).toMatchObject({ silverleafHarvested: true, view: null });
  const shortcut = { ...missed, returnRoute: "tusker-hollow" } as const;
  expect(progress.harvestChapter5Silverleaf(shortcut)).toBe(shortcut);
  const reverseTrail = { ...trail, node: "longTrail", returnRoute: "tusker-hollow", mapWaypoint: "highTrailClimb",
    tuskersDefeated: true } as const;
  const reversePickup = walkChapter5MapTo(reverseTrail, "highTrailStoneGap");
  expect(reversePickup).toMatchObject({ mapWaypoint: "highTrailStoneGap", returnRoute: "tusker-hollow", silverleafHarvested: true });
  expect(normalizeChapter5Save(reversePickup)).toEqual(reversePickup);
  const player = fixture().player;
  const stock = progress.applyChapter5ProgressRewards(trail, herb, { ...player, inventory: { ...player.inventory, healing_fizzpop: 2 } });
  expect(stock.inventory.silverleaf).toBe(3);
  const camp = { ...herb, mapWaypoint: "highTrailShoulder" } as const;
  const companion = fixture().companion;
  const rested = progress.restChapter5HighTrailCamp(camp);
  expect(progress.applyChapter5Rest(camp, rested, { ...stock, hp: 1 }, companion).player.hp).toBe(stock.maxHp);
  expect(progress.restChapter5HighTrailCamp(rested)).toBe(rested);
  const failed = { stat: "Craft", roll: 2, bonus: 3, total: 5, dc: 10, success: false, label: "Craft Check" };
  expect(progress.brewChapter5SilverFizzpop(herb, stock, "upgrade", failed)).toBe(herb);
  expect(progress.brewChapter5SilverFizzpop(camp, player, "upgrade", failed)).toBe(camp);
  const brewed = progress.brewChapter5SilverFizzpop(camp, stock, "upgrade", failed);
  expect(brewed.checks.silverFizzpop).toMatchObject({ success: true, total: 10 });
  expect(brewed.feedback).toContain("5 from Hesta = 10 vs DC 10");
  expect(brewed.feedback).toContain("Without Hesta: 5 vs DC 10 (short of the target)");
  expect(normalizeChapter5Save(brewed)).toEqual(brewed);
  const legacy = { ...failed, dc: 10, roll: 14, bonus: 6, total: 20, success: true };
  expect(normalizeChapter5Save({ ...brewed, checks: { silverFizzpop: legacy } }).checks.silverFizzpop).toEqual(legacy);
  const oldSave = { ...brewed };
  delete (oldSave as Partial<Chapter5SaveState>).silverFizzpopAttempts;
  expect(normalizeChapter5Save(oldSave)).toEqual(brewed);
  const afterSuccess = progress.applyChapter5ProgressRewards(camp, brewed, stock);
  expect(afterSuccess.inventory).toMatchObject({ silverleaf: 2, healing_fizzpop: 1, silver_fizzpop: 1 });
  const second = progress.brewChapter5SilverFizzpop(brewed, afterSuccess, "upgrade", failed);
  expect(second.checks.silverFizzpop).toMatchObject({ success: false, total: 7 });
  expect(second.feedback).toContain("2 from Hesta = 7 vs DC 10");
  const afterFailure = progress.applyChapter5ProgressRewards(brewed, second, afterSuccess);
  expect(afterFailure.inventory).toMatchObject({ silverleaf: 1, healing_fizzpop: 1, silver_fizzpop: 1 });
  expect(progress.applyChapter5ProgressRewards(second, second, afterFailure)).toEqual(afterFailure);
});
test("public welcome, private evidence reading, and closing are separate persisted gates", () => {
  let s: Chapter5SaveState = { ...depart(), woodsmanHeard: true, returnRoute: "safe-detour", returnConversationHeard: true, returnedToBramblecross: true, node: "square", view: "square" };
  expect(progress.isChapter5Complete(s)).toBe(false);
  expect(progress.readChapter5CaseWall(at(s, "watchhouse"))).toMatchObject({ caseWallEvidenceRead: false });
  expect(moveChapter5({ ...s, view: null }, "watchhouse").node).toBe("square");
  s = progress.seeChapter5Homecoming(s, fixture().companion);
  s = at(s, "watchhouse");
  expect(progress.finishChapter5CaseWall(s, fixture().companion)).toBe(s);
  s = progress.readChapter5CaseWall(s);
  expect(progress.isChapter5Complete(s)).toBe(false);
  s = progress.finishChapter5CaseWall(s, fixture().companion);
  expect(progress.isChapter5Complete(s)).toBe(true);
  expect(normalizeChapter5Save(s)).toEqual(s);
  expect(s.feedback).toContain("He is still out there.");
  expect(s.feedback).toContain("So are we.");
  expect(progress.finishChapter5CaseWall(s, fixture().companion)).toBe(s);
});
test("contradictory aftermath saves reject instead of manufacturing rescues or completion", () => {
  for (const bad of [{ ...rescued(), evidence: ["false-seals"] }, { ...rescued(), evidence: ["fake"] },
    { ...rescued(), porterFreed: true }, { ...rescued(), departed: true }, { ...rescued(), caseWallComplete: true },
    { ...rescued(), woodsmanHeard: true }, { ...gather(), evidence: ["false-seals", "false-seals"] },
    { ...depart(), returnRoute: "safe-detour" }, { ...depart(), returnedToBramblecross: true }]) {
    expect(() => normalizeChapter5Save(bad)).toThrow(/Chapter 5/);
  }
  const companion = fixture().companion;
  expect(getChapter5FullOutcome("reunion", { ...companion, hp: 0 })).not.toContain("Rowan");
});
