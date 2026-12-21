import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { COMPANION_OPTIONS } from "../src/data/companions";
import { trainedCommand, finishCompanionRest } from "../src/game/companionTraining";
import { getCompanionCommandAbility } from "../src/game/companions";
import { awardRescueMilestones } from "../src/game/companionMilestones";
import { buildChapter5SaveState } from "../src/game/chapter5Runtime";
import {
  acknowledgeCompanionGrowth, awardCompanionMilestone, awardCompanionVictory,
  awardCompanionXp, chooseCompanionSpecialization, completeClaspLesson,
} from "../src/game/companionGrowth";
import { getCompanionGrowthPreview, getCompanionXpTarget } from "../src/game/progression";
import { parseDiskSaveText, serializeDiskSave } from "../src/game/save";
import { buildDefaultCompanion, normalizeCompanionData } from "../src/game/state";
import type { Companion, CompanionId } from "../src/game/types";
import { fieldAssistance, keepBestTwo } from "../src/game/fieldAssistance";
import { resolveSkillCheck, successPercent } from "../src/game/dice";

function recruit(id: CompanionId): Companion {
  const { name, maxHp, style } = COMPANION_OPTIONS[id];
  return { ...buildDefaultCompanion(), id, name, style, maxHp, hp: maxHp, recruited: true };
}

test("field assistance requires a trained traveling companion and preserves guaranteed help", () => {
  for (const [id, stats] of [
    ["tilda", ["Agility", "Precision"]], ["rowan", ["Might", "Grit"]], ["moss", ["Wit", "Will"]],
  ] as const) {
    const ally = { ...recruit(id), level: 7 };
    for (const stat of stats) {
      expect(fieldAssistance(ally, stat)).toBe(ally.name.split(" ")[0]);
      for (const overrides of [{ level: 6 }, { hp: 0 }, { recruited: false }])
        expect(fieldAssistance({ ...ally, ...overrides }, stat)).toBeNull();
    }
    expect(fieldAssistance(ally, "Craft")).toBeNull();
  }
  const tilda = { ...recruit("tilda"), level: 10 };
  expect(fieldAssistance(tilda, "Agility", { name: "Tilda" })).toBeNull();
  expect(fieldAssistance(tilda, "Agility", { name: "Silentweave" })).toBe("Tilda");
});

test("companion d4 only replaces a lower die and the preview matches every outcome", () => {
  const totals: number[] = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 4; c++) {
    const { roll, replaced } = keepBestTwo(a, b, c);
    expect(roll).toBe(a + b + c - Math.min(a, b, c));
    expect(replaced === null).toBe(roll === a + b);
    totals.push(roll);
  }
  for (let dc = 4; dc <= 16; dc++)
    expect(successPercent(3, dc, true)).toBe(Math.round(totals.filter(n => n + 3 >= dc).length * 100 / 144));
});

test("assisted checks resolve once, preserve original faces and don't change early rolls", () => {
  const original = Math.random;
  const rolls = [0.3, 0.8, 0.95, 0.3, 0.8];
  const tilda = { ...recruit("tilda"), level: 7 };
  const faces: number[][] = [];
  let check, early, calls = 0;
  try {
    Math.random = () => rolls[calls++];
    check = resolveSkillCheck({ Agility: 3 }, "Agility", 12, undefined,
      (_, pair) => faces.push(pair), tilda);
    early = resolveSkillCheck({ Agility: 3 }, "Agility", 12, undefined, undefined, { ...tilda, level: 5 });
  } finally { Math.random = original; }
  expect(faces).toEqual([[2, 5]]);
  expect(check.assistance).toEqual({ name: "Tilda", d4: 4, replaced: 0 });
  expect(check).toMatchObject({ roll: 9, total: 12, success: true });
  expect(check.label).toContain("Tilda d4 (4) replaces 2");
  expect(early).toMatchObject({ roll: 7, total: 10, success: false });
  expect(early.assistance).toBeUndefined();
  expect(calls).toBe(5);
});

test("training unlocks each clasp only at a rest with its teacher and refreshes Last Light", () => {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
  for (const [id, recipe] of [["tilda", "second_thought"], ["moss", "last_light"], ["rowan", "guardians_knot"]] as const) {
    const ready = awardCompanionXp(recruit(id), 45);
    expect(finishCompanionRest(payload.player, { ...ready, hp: 0 }).lesson).toBeUndefined();
    const first = finishCompanionRest({ ...payload.player, lastLightSpent: true }, ready);
    expect(first.lesson?.id).toBe(recipe);
    expect(first.player.lastLightSpent).toBe(false);
    expect(first.player.equipmentCrafting?.learned).toContain(recipe);
    expect(finishCompanionRest(first.player, first.companion).lesson).toBeUndefined();
    payload.player = first.player;
  }
  expect(parseDiskSaveText(serializeDiskSave("Clasps", payload)).payload.player.equipmentCrafting?.learned)
    .toEqual(expect.arrayContaining(["second_thought", "last_light", "guardians_knot"]));
});

test("each specialization adds its own first-use benefit and leaves base abilities intact", () => {
  const hero = { hp: 12, maxHp: 24 };
  const foe = { battleId: "one", hp: 8, maxHp: 8 };
  for (const id of ["rowan", "tilda", "moss"] as const) {
    const ready = awardCompanionXp(recruit(id), 120);
    const [a,b] = getCompanionGrowthPreview(id).map(p => chooseCompanionSpecialization(ready, p.id));
    const defend = getCompanionCommandAbility(a, "Defend Me")!;
    const attack = getCompanionCommandAbility(a, "Attack Freely")!;
    const support = getCompanionCommandAbility(a, "Use Support Skills")!;
    const first = trainedCommand(a, hero, defend);
    const again = trainedCommand(a, hero, defend, first.state);
    expect(again.effect).toEqual(defend.effect);
    expect(again.companionGuard + again.extraWeaken).toBe(0);
    if (id === "rowan") {
      expect(first).toMatchObject({ companionGuard: 2, effect: { heroGuard: 5 } });
      expect(trainedCommand(a, hero, attack, {}, foe).guardStrip).toBe(1);
      expect(trainedCommand(b, hero, support).effect).toMatchObject({ heroHeal: 4, companionHeal: 4 });
    } else if (id === "tilda") {
      expect(first.extraWeaken).toBe(1);
      const opening = trainedCommand(a, hero, attack, {}, foe);
      const wound = { ...foe, battleId: "two", hp: 3 };
      const change = trainedCommand(a, hero, attack, opening.state, wound);
      expect(change.bonusDamage).toBe(4);
      expect(trainedCommand(a, hero, attack, change.state, { ...foe, hp: 2 }).bonusDamage).toBe(0);
      expect(trainedCommand(b, hero, support).effect.weaken).toBe(true);
    } else {
      expect(first.effect.heroGuard).toBe(4);
      expect(trainedCommand(a, hero, support)).toMatchObject({ clearShaken: true, effect: { heroHeal: 7 } });
      expect(trainedCommand({ ...a, hp: 1 }, { hp: 12, maxHp: 12 }, support).effect.companionHeal).toBe(5);
      expect(trainedCommand(b, hero, attack, {}, foe).effect.weaken).toBe(true);
    }
    for (const c of [a,b]) {
      expect(trainedCommand(c, hero, support, { supported: true })).toMatchObject({ clearShaken: false, effect: support.effect });
      expect(trainedCommand(c, hero, attack, { attacked: true }, foe).effect).toEqual(attack.effect);
    }
  }
});

test("the inner post pays once by either route and the captives share one reward", () => {
  const before = buildChapter5SaveState();
  for (const doorDetailDefeated of [true, false]) {
    const opened = { ...before, briarhold: { ...before.briarhold, innerDoorOpened: true, doorDetailDefeated } };
    const c = awardRescueMilestones(recruit("moss"), before, opened);
    expect(c.xp).toBe(8);
    expect(awardRescueMilestones(c, before, opened)).toBe(c);
    const rescue = { ...opened, carriageStage: "rescued" as const, clerkFreed: true, porterFreed: true };
    const withLio = awardRescueMilestones(c, opened, rescue);
    expect(withLio.xp).toBe(14);
    const gathered = { ...rescue, wardenFreed: true };
    const all = awardRescueMilestones(withLio, rescue, gathered);
    expect(all).toMatchObject({ xp: 20, level: 2 });
    expect(awardRescueMilestones(all, gathered, gathered)).toBe(all);
    expect(awardRescueMilestones(recruit("tilda"), gathered, gathered).xp).toBe(0);
  }
});

test("69 XP Tideborn save catches Tilda up once, including in the reserve roster", () => {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
  const tilda = { ...recruit("tilda"), hp: 7, xp: 69 };
  payload.companionRoster = { tilda };
  const reload = () => parseDiskSaveText(serializeDiskSave("Tideborn", payload)).payload;
  const migrated = reload().companionRoster!.tilda!;
  expect(migrated).toMatchObject({ level: 3, levelUpFrom: 1, xp: 69, hp: 9, maxHp: 16, claspLessonPending: true });
  expect(getCompanionXpTarget(migrated.id, migrated.level)).toBe(75);
  expect(normalizeCompanionData(migrated)).toEqual(migrated);
  payload.companion = completeClaspLesson(acknowledgeCompanionGrowth(migrated));
  payload.flags.companionChoice = "tilda";
  expect(reload().companion).toEqual(payload.companion);
  expect(reload().companionRoster!.tilda).toEqual(payload.companion);
  expect(payload.companion.claspLessonPending).toBe(false);
  expect(payload.companion.levelUpFrom).toBeUndefined();
});

test("legacy Rowan fixtures keep their earned level and prior HP bonus", () => {
  for (const [chapter, xp] of [[2, 20], [3, 20], [4, 32]]) {
    const { companion } = parseDiskSaveText(readFileSync(`public/saves/chapter-${chapter}-complete.json`, "utf8")).payload;
    expect(companion).toMatchObject({ id: "rowan", level: 2, xp, maxHp: 22, hp: chapter === 4 ? 12 : 22 });
    expect(companion.levelUpFrom).toBeUndefined();
  }
});

test("recruitment, conscious victories and one-time milestones share lifetime thresholds", () => {
  const first = awardCompanionXp(recruit("moss"), 5);
  const second = awardCompanionVictory(awardCompanionVictory(first));
  expect(second).toMatchObject({ level: 2, xp: 21, maxHp: 17, hp: 17, levelUpFrom: 1 });
  const next = awardCompanionMilestone(second, "patrol", 24);
  expect(next).toMatchObject({ level: 3, xp: 45, levelUpFrom: 1, claspLessonPending: true });
  expect(awardCompanionMilestone(normalizeCompanionData(next), "patrol", 24)).toEqual(next);
  expect(awardCompanionXp(acknowledgeCompanionGrowth(next), 30)).toMatchObject({ level: 4, xp: 75, levelUpFrom: 3 });
  const down = normalizeCompanionData({ ...recruit("moss"), hp: 0, xp: 45 });
  expect(down.hp).toBe(0);
  expect(awardCompanionVictory(down)).toBe(down);
  expect(awardCompanionMilestone(down, "patrol", 8)).toBe(down);
  expect(completeClaspLesson(down)).toBe(down);
  expect(awardCompanionVictory(buildDefaultCompanion())).toEqual(buildDefaultCompanion());
});

for (const id of ["rowan", "tilda", "moss"] as const) {
  test(`${id} reaches every threshold and can choose only one matching specialization`, () => {
    const paths = getCompanionGrowthPreview(id);
    expect(paths).toHaveLength(2);
    let c = recruit(id);
    for (const target of [20, 45, 75, 120]) {
      expect(getCompanionXpTarget(id, c.level)).toBe(target);
      c = awardCompanionXp(c, target - c.xp - 1);
      expect(chooseCompanionSpecialization(c, paths[0].id)).toBe(c);
      c = awardCompanionXp(c, 1);
    }
    expect(getCompanionXpTarget(id, c.level)).toBeNull();
    expect(c).toMatchObject({ level: 5, xp: 120, specializationPending: true, futurePath: null });
    expect(chooseCompanionSpecialization(c, id === "tilda" ? "bulwark" : "duelist")).toBe(c);
    for (const path of paths) {
      const chosen = chooseCompanionSpecialization(normalizeCompanionData(c), path.id);
      expect(chosen).toMatchObject({ specializationPending: false, futurePath: path.id });
      expect(normalizeCompanionData(chosen)).toEqual(chosen);
      expect(chooseCompanionSpecialization(chosen, paths[1].id)).toBe(chosen);
    }
  });
}
