import { expect, test } from "@playwright/test";
import { contact, contactOdds, enemyTraits, shakenPenalty } from "../src/game/contact";
import { attackGuard, damageBattleEnemy, prepareBattleEnemies, rotateEnemyIntent, readAttack, signatureOpening } from "../src/game/battle";
import { buildEncounterEnemies, buildEnemy } from "../src/data/enemies";

test("a trained target anticipates the third Gatehook and loses one Guard before absorbing damage", () => {
  let [enemy] = prepareBattleEnemies([buildEnemy("bracken_voss")]);
  const hook = { id:"keeper_gatehook", guardBreak:true };
  for (let i=0; i<2; i++) {
    enemy.guard = 5;
    expect(attackGuard(enemy, hook).breaksGuard).toBe(true);
    [enemy] = damageBattleEnemy([enemy],enemy.battleId,2,{heroMove:hook.id,guardBreak:true});
  }
  enemy.guard = 5;
  const rule = attackGuard(enemy,hook);
  expect(rule).toMatchObject({anticipated:true,breaksGuard:false,strip:1});
  expect(attackGuard(enemy,hook,3).strip).toBe(3);
  const [result] = damageBattleEnemy([enemy],enemy.battleId,readAttack(enemy,hook.id,6)+rule.strip,{heroMove:hook.id});
  expect(result.hp).toBe(enemy.hp);
  expect(result.guard).toBe(1);
  expect(attackGuard(result,{id:"focus_step",signature:true}).breaksGuard).toBe(true);
  const [changed] = damageBattleEnemy([result],enemy.battleId,1,{heroMove:"strike"});
  expect(attackGuard(changed,hook).breaksGuard).toBe(true);
});

test("trained foes read individual hero patterns and leave a signature opening behind Guard", () => {
  const foes = prepareBattleEnemies([buildEnemy("briar_cargo_runner"), buildEnemy("briar_knot_warden")]);
  const hit = (move?: string) => damageBattleEnemy(foes, foes[0].battleId, 1, { heroMove: move })[0];
  foes[0] = hit("strike");
  expect(readAttack(foes[0], "strike", 9)).toBe(9);
  foes[0] = hit();
  foes[0] = hit("strike");
  expect(readAttack(foes[0], "strike", 9)).toBe(4);
  expect(readAttack(foes[0], "focus_step", 9)).toBe(9);
  const signature = { id: "focus_step", signature: true };
  expect(signatureOpening(foes[0], signature)).toBe(false);
  foes[0].guard = 4;
  expect(signatureOpening(foes[0], signature)).toBe(true);
  foes[0] = hit(signature.id);
  expect(signatureOpening(foes[0], signature)).toBe(false);
  expect(readAttack(foes[0], "strike", 9)).toBe(9);
  expect(foes[1].readsAttacks).toBe(false);
  expect(contact(8, contactOdds(5, 4, 3, "Sweeping"), .1, "Sweeping").power).toBe(6);
});

test("early encounters allow no enemy full dodges and no enemy criticals", () => {
  for (const encounter of ["boar", "wilds", "cellarSkulk", "cellarBoss"]) {
    for (const enemy of buildEncounterEnemies(encounter)) {
      const { Agility, Instinct } = enemy.traits;
      expect(Instinct).toBe(0);
      expect(contactOdds(Agility, 3, 3, "Heavy").full).toBe(0);
    }
  }
});

test("evasion is capped, Precision counters it and only normal hits can crit", () => {
  const odds = contactOdds(5, 3, 6);
  expect(odds).toEqual({ full: 5, partial: 15, critical: 6 });
  expect(contactOdds(5, 4, 6).full).toBe(0);
  expect(contactOdds(30, 3, 20)).toEqual({ full: 5, partial: 40, critical: 10 });
  const counts = { full: 0, partial: 0, normal: 0, crit: 0 };
  for (let i = 0; i < 10000; i++) {
    const hit = contact(11, odds, (i + 0.5) / 10000);
    if (hit.dodged) counts.full++;
    else if (hit.power === 5) counts.partial++;
    else if (hit.power === 11) counts.normal++;
    else if (hit.power === 16) counts.crit++;
  }
  expect(counts).toEqual({ full: 500, partial: 1500, normal: 7520, crit: 480 });
});

test("attack properties change the correct part of the roll", () => {
  expect(contactOdds(5, 3, 6, "Sweeping")).toEqual({ full: 0, partial: 20, critical: 6 });
  expect(contactOdds(5, 3, 6, "Accurate").partial).toBe(10);
  expect(contactOdds(5, 3, 6, "Unerring")).toEqual({ full: 0, partial: 0, critical: 6 });
  expect(contactOdds(5, 3, 6, "Heavy").partial).toBe(20);
  expect(contactOdds(5, 3, 6, "Keen").critical).toBe(9);
  expect(contact(7, contactOdds(3, 5, 3), 0.99, "Devastating").power).toBe(14);
  expect([3,4,5,7,9,11].map(grit=>shakenPenalty(3,grit))).toEqual([3,3,2,1,0,0]);
});

test("a dodge preserves Guard and follow-up, blocks secondary effects and cannot repeat", () => {
  const [foe] = prepareBattleEnemies([buildEnemy("briar_cargo_runner")]);
  const [miss] = damageBattleEnemy([{...foe, guard: 4, followUp: 2}], foe.battleId, 0,
    {dodged:true, guardBreak:true, weaken:true, followUp:5});
  expect(miss).toMatchObject({hp:foe.hp,guard:4,followUp:2,lastDodge:true,guardBroken:false,weakened:false});
  const next = rotateEnemyIntent(miss);
  const agi = enemyTraits("briar_cargo_runner").Agility;
  expect(contactOdds(agi, 3, 3, undefined, next.lastDodge).full).toBe(0);
  const [hit] = damageBattleEnemy([next], foe.battleId, 7);
  expect(hit).toMatchObject({hp:foe.hp-3,guard:0,followUp:0,lastDodge:false});
});
