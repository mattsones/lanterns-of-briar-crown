import { expect, test } from "@playwright/test";
import { BASE_STATS, HERO_GROWTH_OPTIONS, RACES } from "../src/data/character";
import { buildEncounterEnemies, buildEnemy } from "../src/data/enemies";
import { contact, contactOdds } from "../src/game/contact";
import { buildHeroMoves } from "../src/game/heroMoves";
import { addBonuses, getDerivedStats } from "../src/game/stats";
import type { StatBlock } from "../src/game/types";

// Direct power on the first action. Enumerate all dice faces and contact
// intervals, including the single contact sample shared by Guststep's dice.
function preview(race: string, level: number, stats: StatBlock, agility: number) {
  return buildHeroMoves(race, level, stats).map(move => {
    const odds = contactOdds(agility, stats.Precision, stats.Instinct, move.property);
    const evade = odds.full + odds.partial;
    const ends = [odds.full, evade, 100 - (100 - evade) * odds.critical / 100, 100];
    const { count, sides, bonus } = move.spec;
    let totals = [bonus];
    for (let i = 0; i < count; i++) {
      totals = totals.flatMap(sum => Array.from({ length: sides }, (_, j) => sum + j + 1));
    }
    let mean = 0;
    for (const total of totals) {
      let start = 0;
      for (const end of ends) {
        const hit = contact(total, odds, (start + end) / 200, move.property);
        mean += hit.power * (end - start) / 100 / totals.length;
        start = end;
      }
    }
    return { mean, full: odds.full };
  });
}

test("both starting moves always make contact against every Chapter 1 enemy", () => {
  const enemies = ["boar", "wilds", "cellarSkulk", "cellarBoss"].flatMap(buildEncounterEnemies);
  expect(new Set(enemies.map(e => e.name)).size).toBe(5);
  for (const race of RACES) {
    const stats = addBonuses(BASE_STATS, race.bonuses);
    for (const enemy of enemies) {
      const moves = preview(race.id, 1, stats, enemy.traits.Agility);
      expect(moves.map(m => m.full)).toEqual([0, 0]);
      expect(enemy.traits.Instinct).toBe(0);
    }
  }
});

test("mixed progression keeps both moves useful and equipment improves Strike against an agile foe", () => {
  const agility = buildEnemy("briar_cargo_runner").traits.Agility;
  const gear = [null, "turnipwood_blade", "gatewright_hookblade", "gatewright_passage_pike"];
  for (const race of RACES) {
    const starting = addBonuses(BASE_STATS, race.bonuses);
    const initial = preview(race.id, 1, starting, agility);
    const mixed = ["power", "spirit", "finesse"].reduce((stats, id) =>
      addBonuses(stats, HERO_GROWTH_OPTIONS.find(option => option.id === id)!.bonuses), starting);
    const builds = gear.map(weapon => {
      const stats = getDerivedStats({ baseStats: mixed, equipment: {
        weapon, helm: null, cloak: null, armor: null, trinket1: null, trinket2: null,
      } });
      return preview(race.id, 4, stats, agility);
    });
    const [bare, blade, hook, pike] = builds;
    for (const i of [0, 1]) {
      expect(bare[i].mean).toBeGreaterThan(initial[i].mean);
      expect(hook[i].mean).toBeGreaterThanOrEqual(bare[i].mean);
    }
    expect(bare[0].full).toBe(0);
    expect(blade[0].mean).toBeGreaterThan(bare[0].mean);
    expect(hook[0].mean).toBeGreaterThan(blade[0].mean);
    expect(pike[0].mean).toBeGreaterThan(bare[0].mean);
    if (process.env.SHOW_COMBAT_BUILDS) console.log(race.id, [initial, ...builds].map(pair =>
      pair.map(move => move.mean.toFixed(2)).join("/")).join(" | "));
  }
});
