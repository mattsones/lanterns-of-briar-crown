// Run from the repository root. Optional argument is the seed count per cell.
import { mkdirSync, writeFileSync } from "node:fs"
import { loadEngine } from "./matrix-engine.mjs"
import { replay } from "./matrix-replay.mjs"
import * as tactics from "./matrix-tactics.mjs"

const trials = Number(process.argv[2] ?? 12)
if (!Number.isSafeInteger(trials) || trials < 1) throw Error("Expected positive trial count")
const seeds = Array.from({ length: trials }, (_, i) => Math.imul(i + 1, 0x9e3779b9) >>> 0)
const partialGuard = process.argv.includes("--partial-guard")
const experiment = partialGuard || process.argv.includes("--variants")
const engine = await loadEngine()
const { render, buildScenario, scenarios, RACES, quietBoss, MODIFICATION_SLOTS, EQUIPMENT_RECIPES } = engine
const companions = ["rowan", "tilda", "moss", "solo"]
const clasps = { rowan: "guardians_knot", tilda: "second_thought", moss: "last_light" }
const commands = {
  bulwark: "Defend Me", bannerguard: "Use Support Skills",
  duelist: "Attack Freely", trickrunner: "Use Support Skills",
  wayhealer: "Use Support Skills", veilseer: "Attack Freely",
}
const attackOnly = { prioritize: tactics.prioritize, counter: tactics.counter, recovery: () => null }
const rows = []
mkdirSync("review-output", {recursive:true})

// Pay the smith on actual worn copies. Stocking materials is intentional:
// measure mechanical effects separately from availability or purchase cost.
function fit(player, recipes) {
  if (!recipes.length) return player
  let current = { ...player, gold: 1000, inventory: { ...player.inventory,
    ...Object.fromEntries(Object.keys(engine.EQUIPMENT_MATERIALS).map(id => [id, 50])) } }
  for (const recipe of recipes) {
    const slot = Object.keys(MODIFICATION_SLOTS).find(s => MODIFICATION_SLOTS[s].includes(EQUIPMENT_RECIPES[recipe].slot))
    current = engine.learnEquipmentRecipe(current, recipe)
    const copyId = engine.syncGear(current).worn[slot]
    const result = engine.performSmithyJob(current, { action: "fit", method: "smith", recipe, copyId })
    if (result.error || !engine.hasEquippedRecipe(result.player, recipe)) throw Error(recipe + ": " + result.error)
    current = result.player
  }
  return current
}

function run(group, fixture, gear, recipes, policy = "adaptive", recovery = true, simulate = render) {
  const player = fit(fixture.player, recipes)
  const { chapter, name, race, companion, weapon } = fixture
  const uses = {}
  const results = seeds.map(seed => replay(simulate, recovery ? tactics : attackOnly, { ...fixture, player }, policy, seed, uses))
  rows.push({group, chapter, name, race, weapon, companion: companion.id ?? "solo", level: companion.level,
    command: companion.id ? companion.command : null, path: companion.futurePath, gear, recipes, policy, recovery, uses,
    wins: results.filter(r => r.outcome === "W").length, limits: results.filter(r => r.outcome === "T").length,
    allyDown: companion.id ? results.filter(r => !r.allyHP).length : null,
    turns: results.reduce((sum,r) => sum + r.turns,0), hp: results.reduce((sum,r) => sum + r.heroHP,0),
    outcomes: results.map(r => r.outcome).join("") })
}

const find = (name, weapon) => scenarios.find(s => s.name === name && s.weapon === weapon)
const hammer = "pebbleknock_hammer", hook = "gatewright_hookblade"
const boss = find("boss", hook)
const route = [find("cellarBoss", hammer), find("roadwatcherHard", hammer), find("westrootCargo", hammer),
  find("briarRelay", hook), quietBoss, find("bossPrepared", hook), boss, find("tuskers", "brackens_sabre")]
function eachParty(scenario, visit) {
  for (const {id:race} of RACES) for (const id of companions) {
    const fixture = { ...buildScenario(scenario, race, id), race }
    tactics.prepare(fixture)
    visit(fixture, id)
  }
}
const rate = list => list.length ? (100 * list.reduce((sum,r) => sum + r.wins,0) / (trials * list.length)).toFixed(1) : "-"
const packages = (chapter,id) => {
  if (chapter === 1) return []
  const field = ["rootbound_grip", "briarproof_weave"]
  if (chapter >= 3) field.push("thornbound_edge")
  const heavy = [...field, "ironroot_reinforcement", "sentry_browplate", "moonmint_cushioning"]
  if (id !== "solo") heavy.push(clasps[id])
  return [["field",field], ...(chapter >= 4 ? [["stack",heavy]] : [])]
}
if (experiment) {
  for (const [name, options] of Object.entries(partialGuard ? {
    anticipateBreak: { predictedStrip: 0 },
    stripOne: {},
    stripTwo: { predictedStrip: 2 },
  } : {
    original: { predictedStrip: null }, gripOne: { gripOne: true, predictedStrip: null },
    anticipateBreak: { predictedStrip: 0 }, both: { gripOne: true, predictedStrip: 0 },
  })) {
    const simulator = name === "stripOne" ? engine : await loadEngine(options)
    eachParty(boss, (fixture,id) => {
      if (id === "solo") return
      fixture.player.hp = Math.floor(.8 * fixture.player.maxHp)
      fixture.player.inventory.healing_fizzpop = 1
      fixture.player.inventory.fizzberry_handpie = 0
      for (const [gear, recipes] of [["base", []], ...packages(5,id)]) {
        run(name, fixture, gear, recipes, "adaptive", true, simulator.render)
        run(name, fixture, gear, recipes, "keeper_gatehook", true, simulator.render)
        run(name, fixture, gear, recipes, "keeper_gatehook", false, simulator.render)
      }
    })
    for (const gear of ["base","field","stack"]) {
      const g = rows.filter(r=>r.group===name && r.gear===gear)
      console.log(name, gear, rate(g.filter(r=>r.policy==="adaptive")),
        rate(g.filter(r=>r.policy!=="adaptive" && r.recovery)), rate(g.filter(r=>!r.recovery)),
        "limits", g.reduce((sum,r)=>sum+r.limits,0))
    }
  }
  writeFileSync(partialGuard ? "review-output/training-partial-guard.json" : "review-output/training-variants.json",
    JSON.stringify({seeds,rows})+"\n")
  console.log(rows.length * trials, "fights")
  process.exit(0)
}
for (const scenario of route) {
  eachParty(scenario, (fixture,id) => {
    const skills = render(fixture).heroSkills.filter(m => m.kind === "attack")
    for (const [gear, recipes] of [["base", []], ...packages(scenario.chapter,id)]) {
      run("route",fixture,gear,recipes)
      if (gear === "field") continue
      for (const move of skills) run("route",fixture,gear,recipes,move.id,false)
    }
  })
  const subset = rows.filter(r => r.name === scenario.name)
  console.log(scenario.name, ...["base","field","stack"].map(g =>
    g + " " + rate(subset.filter(r => r.gear === g && r.companion !== "solo" && r.policy === "adaptive"))))
}

// Same late trinkets and levels, but one healing item and a fifth of HP missing.
// Include the old weapon carried in the owner's save to expose gear dependence.
for (const weapon of [hammer, hook, "gatewright_passage_pike", "gatewright_counterweight_maul"]) {
  eachParty(find("boss", weapon), (fixture,id) => {
    fixture.player.hp = Math.floor(.8 * fixture.player.maxHp)
    fixture.player.inventory.healing_fizzpop = 1
    fixture.player.inventory.fizzberry_handpie = 0
    for (const [gear, recipes] of [["base", []], ...packages(5,id)]) {
      run("attrition",fixture,gear,recipes)
      if (weapon !== hook) continue
      run("attrition",fixture,gear,recipes,"keeper_gatehook")
      run("attrition",fixture,gear,recipes,"keeper_gatehook",false)
    }
  })
}

eachParty(boss, (fixture,id) => {
  fixture.player.hp = Math.floor(.8 * fixture.player.maxHp)
  fixture.player.inventory.healing_fizzpop = 1
  fixture.player.inventory.fizzberry_handpie = 0
  const { companion } = fixture
  if (id !== "solo") {
    for (const { id:path } of engine.getCompanionGrowthPreview(id)) {
      const command = commands[path]
      const trained = engine.awardCompanionXp({ ...companion, command }, engine.COMPANION_XP_THRESHOLDS[4] - companion.xp)
      const specialist = engine.chooseCompanionSpecialization(trained, path)
      if (!command || specialist.futurePath !== path) throw Error("Unmapped specialization " + path)
      for (const ally of [trained,specialist]) run("training",{...fixture,companion:ally},"base",[])
    }
  }
  run("fitting",fixture,"base",[])
  for (const recipe of Object.keys(EQUIPMENT_RECIPES)) {
    if (["silentweave", "whisperweave_padding"].includes(recipe)) continue
    if (Object.values(clasps).includes(recipe) && recipe !== clasps[id]) continue
    run("fitting",fixture,recipe,[recipe])
  }
})
writeFileSync("review-output/training-matrix.json",JSON.stringify({seeds,rows})+"\n")
console.log(rows.length * trials, "fights;", rows.reduce((sum,r) => sum + r.limits,0), "limits")
await import("./training-report.mjs")
