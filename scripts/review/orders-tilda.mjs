import { readFileSync, mkdirSync, writeFileSync } from "node:fs"
import { loadEngine } from "./matrix-engine.mjs"
import { replay } from "./matrix-replay.mjs"
import * as tactics from "./matrix-tactics.mjs"

// Extend the review adapter's virtual build only. Keep both recipients of
// Pocket Tricks in sync by changing the shared ability definition itself.
async function variant(effect, power) {
  const adapter = readFileSync(new URL("./matrix-engine.mjs",import.meta.url),"utf8")
  if (adapter.split("plugins: [").length !== 2) throw Error("Review adapter changed")
  const source = (power ? adapter.replace("if (gripOne)",'replaceOnce("hit.power + fitting.bonus", '+JSON.stringify(power)+'); if (gripOne)') : adapter).replace("plugins: [",`plugins: [{
    name:"pocket-tricks-trial",
    transform(code,id) {
      if (!id.endsWith("chapter5Combat.ts")) return
      const anchor = "effect: { ...ability.effect, heroGuard: 4 }"
      if (code.split(anchor).length !== 2) throw Error("Review Pocket Tricks")
      return code.replace(anchor,${JSON.stringify(effect ?? "effect: { ...ability.effect, heroGuard: 4 }")})
    },
  },`).replaceAll(/from "(typescript|rolldown)"/g,(_,id)=>"from "+JSON.stringify(import.meta.resolve(id)))
  return (await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"))).loadEngine()
}
const engine = await loadEngine()
const alternatives = {
  live:engine,
  noEdgeOnRead:await variant(null,"hit.power + (guardRule.anticipated ? 0 : fitting.bonus)"),
  readMinusOne:await variant(null,"hit.power + fitting.bonus - (guardRule.anticipated ? 2 : 0)"),
  guard3:await variant("effect: { ...ability.effect, heroGuard: 3 }"),
  guard2:await variant("effect: { ...ability.effect, heroGuard: 2 }"),
  d3:await variant("effect: { ...ability.effect, heroGuard: 4, damage: {count:1,sides:3,bonus:0} }"),
}
const samples = Number(process.argv[2] ?? 48)
if (!Number.isSafeInteger(samples) || samples < 1) throw Error("Expected positive seed count")
const seeds = Array.from({length:samples}, (_,i) => Math.imul(i+1,0x9e3779b9) >>> 0)
const scenario = engine.scenarios.find(s => s.name === "boss" && s.weapon === "gatewright_hookblade")
const core = ["rootbound_grip","briarproof_weave","thornbound_edge"]
const full = [...core,"ironroot_reinforcement","sentry_browplate","moonmint_cushioning","second_thought"]
const loadouts = {base:[],field:core,stack:full}
for (const recipe of full) loadouts["without_"+recipe] = full.filter(r=>r!==recipe)
function equip(player,recipes) {
  if (!recipes.length) return player
  player = {...player,gold:1000,inventory:{...player.inventory,
    ...Object.fromEntries(Object.keys(engine.EQUIPMENT_MATERIALS).map(k => [k,50]))}}
  for (const recipe of recipes) {
    const slot = Object.keys(engine.MODIFICATION_SLOTS)
      .find(s => engine.MODIFICATION_SLOTS[s].includes(engine.EQUIPMENT_RECIPES[recipe].slot))
    const copyId = engine.syncGear(player).worn[slot]
    const job = engine.performSmithyJob(engine.learnEquipmentRecipe(player,recipe),
      {action:"fit",method:"smith",copyId,recipe})
    if (job.error || !engine.hasEquippedRecipe(job.player,recipe)) throw Error(recipe)
    player = job.player
  }
  return player
}
const noRecovery = {...tactics,recovery:()=>null}
const rows = []
const pct = runs => (runs.filter(r=>r.outcome==="W").length*100/runs.length).toFixed(1)
for (const [gear,recipes] of Object.entries(loadouts)) {
  const simple = gear.startsWith("without_")
  for (const order of simple ? ["Use Support Skills"] : ["Attack Freely","Defend Me","Use Support Skills"]) {
    for (const [label,model] of Object.entries(alternatives)) {
      if (label!=="live" && (simple || order!=="Use Support Skills")) continue
      const rates = []
      for (const policy of ["tactical","repeat","spam"]) {
        const all = []
        for (const {id:race} of model.RACES) {
          const fixture = model.buildScenario(scenario,race,"tilda")
          tactics.prepare(fixture)
          fixture.player.hp = Math.floor(.8 * fixture.player.maxHp)
          fixture.player.inventory.healing_fizzpop = 1
          fixture.player.inventory.fizzberry_handpie = 0
          fixture.player = equip(fixture.player,recipes)
          fixture.companion.command = order
          const runs = seeds.map(seed => replay(model.render,policy==="spam" ? noRecovery : tactics,fixture,
            policy==="tactical" ? "adaptive" : "keeper_gatehook",seed))
          all.push(...runs)
          rows.push({gear,order,label,policy,race,runs})
        }
        rates.push(pct(all))
      }
      console.log(gear,order,label,...rates)
    }
  }
}
mkdirSync("review-output",{recursive:true})
writeFileSync("review-output/tilda-support.json",JSON.stringify({seeds,rows}))
console.log(rows.length*samples,"fights",rows.flatMap(r=>r.runs).filter(r=>r.outcome==="T").length,"limits")
