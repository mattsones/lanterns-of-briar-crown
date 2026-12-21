// Run from the project root with node scripts/review/optional-checks.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "vite";

const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const load = path => vite.ssrLoadModule("/src/" + path + ".ts");
  const { BASE_STATS, RACES, HERO_GROWTH_OPTIONS } = await load("data/character");
  const { getDerivedStats, addBonuses } = await load("game/stats");
  const { resolveSkillCheck, successPercent } = await load("game/dice");
  const { isCompanionConscious } = await load("game/companions");
  const { CHAPTER_5_CHECKS: checks, CAPTIVE_LANTERN_SIGNALS } = await load("story/chapter5");
  const { buildChapter5SaveState, bluffChapter5GuardBay, secureLedgerOfficer } = await load("game/chapter5Runtime");
  const { transmitLanternSignal, canOpenBriarholdInnerDoor } = await load("game/chapter5");
  const diversion = CAPTIVE_LANTERN_SIGNALS.find(s => s.id === "front-gate-alert").panes;
  const initial = buildChapter5SaveState();
  const post = { ...initial, started: true, briarhold: { ...initial.briarhold, entry: "culvert" } };
  const bay = { ...post, node: "door", view: "guardChallenge", mapWaypoint: "guardBay" };
  const ledger = { ...post, node: "ledger", view: "ledger", ledgerOfficerDistracted: true };

  let rolls = 0;
  function count(stats, spec, dc, aid) {
    const bonus = stats[spec.stat] + (aid?.bonus ?? 0);
    const random = Math.random;
    let successes = 0;
    try {
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
        const pair = [a, b];
        Math.random = () => (pair.shift() - 0.5) / 6;
        const result = resolveSkillCheck(stats, spec.stat, dc, aid);
        Math.random = random;
        rolls++;
        assert.equal(result.roll, a + b);
        assert.equal(result.bonus, bonus);
        assert.equal(result.success, a + b + bonus >= dc);
        successes += Number(result.success);
        // The guard action validates its authored DC, so exercise it only at the live DC.
        if (spec === checks.guardBluff && dc === spec.dc) {
          const next = bluffChapter5GuardBay(bay, result);
          assert.equal(next.briarhold.alert, result.success ? "suspicious" : "alerted");
          assert.equal(next.briarhold.guardsDistracted, result.success);
          assert.equal(bluffChapter5GuardBay(next, result), next);
        }
        if (spec === checks.ledgerAmbush) {
          for (const alert of ["quiet", "suspicious"]) {
            const next = secureLedgerOfficer({ ...ledger, briarhold: { ...post.briarhold, alert } }, result);
            assert(next.ledgerResolved);
            assert.equal(next.briarhold.alert, result.success ? alert : alert === "quiet" ? "suspicious" : "alerted");
            assert.equal(secureLedgerOfficer(next, result), next);
            // Assuming the spare key and tower are subsequently secured without other alerts.
            const signal = transmitLanternSignal({ ...next.briarhold, spareKeyFound: true }, diversion);
            assert.equal(canOpenBriarholdInnerDoor(signal.state), result.success || alert === "quiet");
          }
        }
      }
    } finally {
      Math.random = random;
    }
    assert.equal(successPercent(bonus, dc), Math.round(100 * successes / 36));
    return successes;
  }
  const cases = new Map();
  for (const file of ["public/saves/chapter-4-complete.json", "tests/fixtures/chapter5-alerted-owner.json"]) {
    cases.set(file, (JSON.parse(readFileSync(file, "utf8")).payload).player);
  }
  const sets = [
    { weapon: "pebbleknock_hammer" },
    { weapon: "turnipwood_blade", cloak: "giggleleaf_cloak" },
    { weapon: "gatewright_hookblade", cloak: "friendmaker_cloak" },
    { weapon: "gatewright_passage_pike", cloak: "giggleleaf_cloak", trinket1: "stormbell_charm" },
  ];
  for (const race of RACES) for (const growth of ["fortitude", "power", "spirit"]) {
    let baseStats = addBonuses(BASE_STATS, race.bonuses);
    const { bonuses } = HERO_GROWTH_OPTIONS.find(g => g.id === growth);
    for (let i = 0; i < 3; i++) baseStats = addBonuses(baseStats, bonuses);
    sets.forEach((equipment, index) => cases.set([race.id, growth, index].join(" "), { baseStats, equipment }));
  }
  console.log("Build | Charm, passes 11/12 | Precision, passes 11/12 | with Tilda, passes 11/12");
  for (const [name, player] of cases) {
    const stats = getDerivedStats(player);
    const compare = (spec, aid) => [11, 12].map(dc => count(stats, spec, dc, aid)).join("/");
    const tilda = hp => isCompanionConscious({ id: "tilda", recruited: true, hp }) ? { name: "Tilda", bonus: 1 } : undefined;
    const unaided = compare(checks.ledgerAmbush);
    assert.equal(compare(checks.ledgerAmbush, tilda(0)), unaided);
    console.log(name, "|", stats.Charm, compare(checks.guardBluff), "|", stats.Precision, unaided, "|", compare(checks.ledgerAmbush, tilda(1)));
  }
  console.log(cases.size, "builds,", rolls, "resolved checks");
} finally {
  await vite.close();
}
