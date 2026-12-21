// Full-health snapshots, not a claim that one route buys every weapon. Each
// weapon is an alternative purchase. Start at the cellar after recruitment.
// Chapter 3 has only the cargo battle, so compare its two genuine openings.
import { HERO_GROWTH_OPTIONS, RACES } from "../../src/data/character";
import { COMPANION_OPTIONS, COMPANION_XP_THRESHOLDS } from "../../src/data/companions";
import { awardCompanionXp } from "../../src/game/companionGrowth";
import { ENCOUNTERS, buildEncounterEnemies } from "../../src/data/enemies";
import { ITEM_DB } from "../../src/data/items";
import { prepareBattleEnemies } from "../../src/game/battle";
import { getBriarholdBossProfile } from "../../src/game/chapter5";
import { buildChapter5BattleEnemies, buildChapter5SaveState, type Chapter5BattleKind } from "../../src/game/chapter5Runtime";
import { applyHeroGrowth } from "../../src/game/growth";
import { getHeroXpTarget } from "../../src/game/progression";
import { buildDefaultCompanion, buildPlayer } from "../../src/game/state";
import type { Companion, CompanionId } from "../../src/game/types";

const early = ["old_hatchet", "turnipwood_blade", "pebbleknock_hammer"];
const late = [...early, "gatewright_hookblade", "gatewright_passage_pike", "gatewright_counterweight_maul"];
function group(chapter: number, encounter: keyof typeof ENCOUNTERS | Chapter5BattleKind,
  level: number, prepared = false, weapons = chapter < 4 ? early : late) {
  const isBoss = encounter === "boss";
  const name = encounter + (prepared ? "Prepared" : "");
  return weapons.map(weapon => ({
    chapter, name, encounter, weapon, level, prepared, isBoss,
    heroStarts: encounter === "westrootCargo" && prepared ? true : undefined,
    heroGuard: encounter === "westrootCargo" && prepared ? 4 : 0,
    rewardKey: chapter === 5 ? "ch5-" + encounter : encounter,
  }));
}

export const scenarios = [
  ...group(1, "cellarSkulk", 1), ...group(1, "cellarBoss", 2),
  ...group(2, "crownDenGuard", 3), ...group(2, "roadwatcher", 3), ...group(2, "roadwatcherHard", 3),
  ...group(3, "westrootCargo", 3), ...group(3, "westrootCargo", 3, true),
  ...group(4, "underwayWildlife", 3), ...group(4, "briarRelay", 4),
  ...group(5, "gate", 4), ...group(5, "boss", 4), ...group(5, "boss", 4, true),
  ...group(5, "tuskers", 5, false, [...late, "brackens_sabre"]),
];

export const quietBoss = { ...group(5, "boss", 4, true, ["gatewright_hookblade"])[0], name: "bossQuiet" };

export function buildScenario(s: typeof scenarios[number], raceId: string, companionId: string) {
  if (!RACES.some(race => race.id === raceId)) throw Error("Unknown race " + raceId);
  const option = COMPANION_OPTIONS[(companionId === "solo" ? "rowan" : companionId) as CompanionId];
  if (!option || !ITEM_DB[s.weapon]) throw Error("Unknown companion or weapon");
  let player = buildPlayer({ name: "Liam", gender: "Male", raceId, humanHeritageId: "rainroot", appearanceId: "default" });
  // Use current HP and level rules, not legacy HP totals. Keep the growth
  // sequence fixed so changes of race aren't also changes of player strategy.
  for (const id of ["fortitude", "insight", "power", "finesse"].slice(0, s.level - 1)) {
    const target = getHeroXpTarget(player.level)!;
    player = applyHeroGrowth({ ...player, xp: target }, target, HERO_GROWTH_OPTIONS.find(p => p.id === id)!);
  }
  player.equipment.weapon = s.weapon;
  // Standard nonweapon equipment from chapter-2-playtest.json, no pre-Warden chain.
  if (s.chapter > 1) Object.assign(player.equipment, {
    helm: "kettle_helm", armor: "briar_vest", cloak: "friendmaker_cloak", trinket1: "warden_chain", trinket2: "lantern_pin",
  });
  for (const item of Object.values(player.equipment)) if (item) player.inventory[item] = 1;

  // Fixed snapshots, not a full XP replay. Training and HP use the live thresholds.
  const companion: Companion = companionId === "solo" ? { ...buildDefaultCompanion(), hp: 0 } : awardCompanionXp({
    ...buildDefaultCompanion(), id: option.id, name: option.name, role: option.role, style: option.style,
    icon: option.icon, recruited: true, hp: option.maxHp, maxHp: option.maxHp,
    command: option.id === "rowan" ? "Defend Me" : "Use Support Skills",
  }, COMPANION_XP_THRESHOLDS[Math.min(s.chapter - 1, 3)]);
  const state = buildChapter5SaveState();
  if (s.chapter === 5) state.pendingBattle = s.encounter as Chapter5BattleKind;
  if (s.isBoss) {
    // Same four enemies. Only the lamp and workshop preparation change.
    state.briarhold = { ...state.briarhold, alert: s.name === "bossQuiet" ? "quiet" : "alerted", investigatorRemoved: "none",
      lanternsRestored: s.prepared, workshopDisabled: s.prepared };
    state.bossProfile = getBriarholdBossProfile(state.briarhold);
  }
  const enemies = prepareBattleEnemies(s.chapter === 5 ? buildChapter5BattleEnemies(state) : buildEncounterEnemies(s.encounter));
  const options = { heroStarts: s.heroStarts, heroGuard: s.heroGuard, chapter5Profile: state.bossProfile };
  return { ...s, player, companion, enemies, options };
}
