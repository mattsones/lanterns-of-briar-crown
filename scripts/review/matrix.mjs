import { replay } from "./matrix-replay.mjs"
import { mkdirSync, writeFileSync } from "node:fs"
import { loadEngine } from "./matrix-engine.mjs"

const tactical = process.argv.includes("--tactical")
const tactics = tactical ? await import("./matrix-tactics.mjs") : null
const focus = process.argv.includes("--focus")
const filename = (tactical ? "matrix-tactical" : "matrix") + (focus ? "-focus" : "")
const trials = Number(process.argv.slice(2).find(arg => !arg.startsWith("--")) ?? (focus ? 100 : 12))
if (!Number.isSafeInteger(trials) || trials < 1) throw Error("Supply a positive seed count")
const seeds = Array.from({length: trials}, (_, i) => Math.imul(i + 1, 0x9e3779b9) >>> 0)
const { render, RACES, scenarios, buildScenario } = await loadEngine()
const companions = ["rowan", "tilda", "moss"]
const rows = []

// Recheck three substantially different heroes under the same set of seeds.
// Keep these outputs separate so the all-pair coverage checks stay useful.
const focusPairs = new Set(["human/rowan", "mossback/moss", "sylvan/tilda"])
const samples = focus ? scenarios.filter(s =>
  ["westrootCargo", "briarRelay", "boss", "bossPrepared"].includes(s.name) &&
  ["old_hatchet", "pebbleknock_hammer", "gatewright_hookblade"].includes(s.weapon)
) : scenarios
for (const scenario of samples) {
  const {chapter, name, weapon} = scenario
  for (const {id: race} of RACES) for (const companion of companions) {
    if (focus && !focusPairs.has(race+"/"+companion)) continue
    const fixture = buildScenario(scenario, race, companion)
    tactics?.prepare(fixture)
    const moves = render(fixture).heroSkills.filter(move => move.kind === "attack")
    if (moves.length < 3 || !fixture.enemies.length) throw Error("Incomplete fixture " + name + "/" + weapon)
    for (const policy of [...moves.map(m => m.id), "adaptive"]) {
      const uses = {}
      const runs = seeds.map(seed => replay(render, tactics, fixture, policy, seed, uses))
      const mean = field => runs.reduce((total, run) => total + run[field], 0) / trials
      const count = outcome => runs.filter(r => r.outcome === outcome).length
      rows.push({chapter, name, weapon, race, companion, policy, command:fixture.companion.command,
        wins:count("W"), losses:count("L"), limits:count("T"),
        heroHP:mean("heroHP"), allyHP:mean("allyHP"), turns:mean("turns"),
        allyDown:runs.filter(r => !r.allyHP).length, uses, outcomes:runs.map(r => r.outcome).join("")})
    }
  }
}
mkdirSync("review-output", {recursive:true})
writeFileSync("review-output/"+filename+".json", JSON.stringify({seeds, rows}) + "\n")
const lines = [
  tactical ? "# Tactical combat replay matrix" : "# Combat replay matrix", "",
  (focus ? [...focusPairs].join(", ") : RACES.length + " races × " + companions.length + " companions") +
    " × " + samples.length + " encounter/loadout variants × " + trials + " seeds per policy. " + rows.length * trials + " fights.",
  "",
  "The runner executes App turn handlers against synchronous state updates and drains their timers in order. See [fixtures](../scripts/review/scenarios.ts) for growth, equipment, companion HP and orders. A scripted simulation cannot validate UI timing, acquisition costs, prior attrition or actual player tactics.",
  "",
  tactical ? "Fixed means one attack plus recovery. Adaptive also varies attacks and prioritizes Guard breaks and boss weakening. Both use the same targeting and recovery rules. Target low HP plus Guard first. At the Crown Table prioritize Sentry then Bracken, except Tilda fights guards first. Order Attack Freely against singles and keep the fixture orders against groups. Orders stay fixed during combat." :
    "Repeat each attack on every hero turn, then compare a heuristic choosing by damage dice, attack properties, enemy Guard, remaining HP and utility. All policies focus the first living foe except at the Crown Table where the Sentry and then Bracken take priority. Companion orders are fixed. No hero healing actions or items.",
  ...(tactical ? ["", "Each fight starts fresh. One Healing Fizzpop before Chapter 4. From Chapter 4 try the owner fixture’s Rootbread Charm, Warden Chain, Giggleleaf Cloak, four Healing Fizzpops and three Fizzberry Handpies. Use equipped recovery and limited pouch supplies, including up to two ally items. See [tactics](../scripts/review/matrix-tactics.mjs) for thresholds. Gear, orders and recovery all change from baseline so differences cannot be attributed to one change alone."] : []),
  "", "Adaptive play halves the estimated value of an attack visibly anticipated by the current target. Fixed policies keep using it. Identical starting seeds need not produce identical later rolls. Timeout after 80 hero actions.",
  "",
  "Fixed rows pool all available attacks, including trinkets. A sweep means a policy won every seed on one specific pairing and loadout. Check the [individual results]("+filename+".json) before interpreting averages. Outcomes follow seed order (W victory, L defeat, T limit). HP and hero actions are means across all outcomes.",
  "",
  "| Chapter | Policy | Fights | Win % | Sweeps / cases | Ally down | Timeouts |",
  "|---|---|---:|---:|---:|---:|---:|",
]
for (let ch=1;ch<=5;ch++) for (const adaptive of [false,true]) {
  const subset = rows.filter(r => r.chapter === ch && (r.policy === "adaptive") === adaptive)
  const sum = key => subset.reduce((n,r) => n+r[key],0)
  const n = subset.length * trials
  if (!n) continue
  lines.push("| "+[ch,adaptive?"Adaptive":"Fixed",n,(sum("wins")*100/n).toFixed(1),
    subset.filter(r=>r.wins===trials).length + " / " + subset.length,sum("allyDown"),sum("limits")].join(" | ")+" |")
}
writeFileSync("review-output/"+filename+".md",lines.join("\n")+"\n")
console.log(lines.slice(-12).join("\n"))
