import { expect, test } from "@playwright/test";
import { BASE_STATS, RACES } from "../src/data/character";
import { buildHeroMoves } from "../src/game/heroMoves";
import { SKILL_DB } from "../src/data/skills";
import { buildCombatSkill, weaponFormula, getSkillBonus } from "../src/game/skills";
import { addBonuses } from "../src/game/stats";

const signatures = {
  human: ["Focus Step", "Precision", "Wit", { property: "Accurate" }],
  stonekin: ["Stonewall Bash", "Guard", "Grit", { grantGuard: 1 }],
  sylvan: ["Leafstep Strike", "Agility", "Instinct", { pierce: true }],
  emberling: ["Kindled Blow", "Might", "Will", { burn: 3 }],
  tideborn: ["Turning Tide", "Instinct", "Heart", { healAlly: 2 }],
  cloudling: ["Guststep", "Agility", "Precision", { property: "Sweeping" }],
  mossback: ["Rootbound Slam", "Vitality", "Guard", { weaken: true }],
  moonmark: ["Glimmer Strike", "Wit", "Will", { property: "Keen", expose: 2 }],
} as const;

test("every race starts with Strike and a distinct signature driven by both named attributes", () => {
  expect(RACES.map(r => r.id).sort()).toEqual(Object.keys(signatures).sort());
  for (const race of RACES) {
    const stats = addBonuses(BASE_STATS, race.bonuses);
    const [name, first, second, effects] = signatures[race.id];
    const [strike, move] = buildHeroMoves(race.id, 1, stats);
    expect(strike.id).toBe("strike");
    expect(move.name).toBe(name);
    expect(move).toMatchObject(effects);
    expect(move.description).toContain(move.notation);
    expect(move.spec.count).toBe(race.id === "cloudling" ? 2 : 1);
    for (const stat of [first, second]) {
      expect(move.description).toContain(stat);
      const [, raised] = buildHeroMoves(race.id, 1, addBonuses(stats, { [stat]: 4 }));
      expect(raised.spec.bonus).toBeGreaterThan(move.spec.bonus);
    }
  }
});

test("both moves improve every other level without combat investment and stop at the final tier", () => {
  for (const race of RACES) {
    const stats = addBonuses(BASE_STATS, race.bonuses);
    const moves = (level: number) => buildHeroMoves(race.id, level, stats);
    for (const level of [1, 3, 5, 7]) {
      expect(moves(level)[0].spec.sides).toBe(level + 5);
      expect(moves(level + 1)).toEqual(moves(level));
      if (level > 1) expect(moves(level)[1].spec.sides).toBeGreaterThan(moves(level - 1)[1].spec.sides);
    }
    expect(moves(99)).toEqual(moves(7));
  }
});

test("a starting hero trades direct damage for utility and later weapons retain distinct benefits", () => {
  const mean = ({ count, sides, bonus }) => count * (sides + 1) / 2 + bonus;
  for (const race of RACES) {
    const [strike, signature] = buildHeroMoves(race.id, 1, addBonuses(BASE_STATS, race.bonuses));
    expect(mean(signature.spec)).toBeLessThan(mean(strike.spec));
  }
  const equipped = addBonuses(BASE_STATS, { Might: 2, Wit: 2 });
  const [strike, focus] = buildHeroMoves("human", 4, equipped);
  expect(strike.notation).toBe("1d8+4");
  expect(focus.notation).toBe("1d6+4");
  const gatehook = buildCombatSkill("keeper_gatehook", equipped);
  expect(gatehook.guardBreak).toBe(true);
  expect(mean(gatehook.spec)).toBeGreaterThanOrEqual(mean(strike.spec));
  expect(buildHeroMoves("legacy", 4, equipped)).toEqual([strike, focus]);
});

test("weapon formulas follow the same rounding and thresholds as combat", () => {
  const stats = { ...BASE_STATS, Might: 5, Precision: 6 };
  const hook = SKILL_DB.keeper_gatehook;
  expect(weaponFormula(hook, stats)).toEqual({
    formula: "1d10 + 1 + (Might + Precision) ÷ 3",
    threshold: "Round down. Next +1 damage at 12 combined.",
  });
  expect(getSkillBonus(stats,hook)).toBe(4);
  expect(getSkillBonus({...stats,Precision:7},hook)).toBe(5);
  expect(weaponFormula(SKILL_DB.pebbleknock_slam,stats)).toEqual({
    formula: "1d10 + Might ÷ 2",
    threshold: "Round down. Next +1 damage at 6 Might.",
  });
  expect(weaponFormula(SKILL_DB.counterweight_drop,stats).formula).toBe("2d6 + (Might + Grit) ÷ 4");
});
