import { mkdirSync, writeFileSync } from "node:fs"
import { loadEngine } from "./matrix-engine.mjs"
import { replay } from "./matrix-replay.mjs"
import * as tactics from "./matrix-tactics.mjs"

const engine = await loadEngine()
const samples = Number(process.argv[2] ?? 48)
if (!Number.isSafeInteger(samples) || samples < 1) throw Error("Expected positive seed count")
const seeds = Array.from({length:samples}, (_,i) => Math.imul(i+1,0x9e3779b9) >>> 0)
const scenario = engine.scenarios.find(s => s.name === "boss" && s.weapon === "gatewright_hookblade")
const attack = "Attack Freely", defend = "Defend Me", support = "Use Support Skills"
const fixed = [attack,defend,support]
const clasps = { rowan:"guardians_knot", tilda:"second_thought", moss:"last_light" }
const rows = []

// Same supplied smithy materials and stress loadout as training-matrix.
function equip(player,id) {
  const recipes = ["rootbound_grip","briarproof_weave","thornbound_edge","ironroot_reinforcement",
    "sentry_browplate","moonmint_cushioning",clasps[id]]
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

function responsive({companion:c,player:p}, living, target) {
  const remaining = target.hp + (target.guard || 0)
  if (living.length === 1 && remaining <= 10) return attack
  if (c.id === "tilda") return living.length === 1 && p.hp > 12 ? attack : support
  if (c.id === "rowan") return living.length === 1 && p.hp > 12 && !target.guard ? attack : defend
  if (living.length >= 3 && p.hp >= p.maxHp - 5 && c.hp > 8) return defend
  if (living.length === 1 && p.hp > 18 && c.hp > 8) return attack
  return support
}

// Use companion offense when the hero is about to raise Guard independently.
function cover(state,living,action) {
  const {player:p,companion:c,battle:b} = state
  const guard = engine.render(state).heroSkills.find(m=>m.kind==="guardHeal" && !b.cooldowns[m.id])
  if (action!=="spam" && guard && (living.length>=3 || p.maxHp-p.hp >= guard.baseHeal+guard.computedBonus)) return attack
  if (c.id==="rowan") return living.length>2 || p.hp<=12 ? defend : attack
  if (c.id==="tilda") return support
  return p.maxHp-p.hp >= 5 || c.maxHp-c.hp >= 4 ? support : attack
}

function trial(fixture,orders,action,seed) {
  let changes = 0, decisions = 0
  const strategy = {
    ...tactics,
    recovery: action === "spam" ? () => null : tactics.recovery,
    // replay calls prioritize on a hero turn before rendering the action handlers.
    prioritize(state,living) {
      const target = tactics.prioritize(state,living)
      if (state.companion.hp > 0) {
        const command = orders === "cover" ? cover(state,living,action) : orders === "react" ? responsive(state,living,target) :
          orders === "rotate" ? fixed[decisions % fixed.length] : orders
        if (command !== state.companion.command) {
          if (decisions) changes++
          state.companion = {...state.companion,command}
        }
        decisions++
      }
      return target
    },
  }
  const result = replay(engine.render,strategy,fixture,action === "tactical" ? "adaptive" : "keeper_gatehook",seed)
  return {...result,changes}
}

for (const {id:race} of engine.RACES) for (const id of Object.keys(clasps)) {
  const fixture = engine.buildScenario(scenario,race,id)
  tactics.prepare(fixture)
  fixture.player.hp = Math.floor(.8 * fixture.player.maxHp)
  fixture.player.inventory.healing_fizzpop = 1
  fixture.player.inventory.fizzberry_handpie = 0
  for (const gear of ["base","stack"]) {
    if (gear === "stack") fixture.player = equip(fixture.player,id)
    for (const action of ["tactical","repeat","spam"]) for (const orders of [...fixed,"react","rotate","cover"]) {
      const runs = seeds.map(seed => trial(fixture,orders,action,seed))
      rows.push({gear,race,id,action,orders,runs})
    }
  }
}

mkdirSync("review-output",{recursive:true})
writeFileSync("review-output/orders-balance.json",JSON.stringify({seeds,rows}))
for (const gear of ["base","stack"]) for (const id of Object.keys(clasps)) {
  for (const action of ["tactical","repeat","spam"]) {
    const rates = [...fixed,"react","rotate","cover"].map(orders => {
      const runs = rows.filter(r => r.gear===gear && r.id===id && r.action===action && r.orders===orders).flatMap(r=>r.runs)
      return (runs.filter(r=>r.outcome==="W").length*100/runs.length).toFixed(1)
    })
    console.log(gear,id,action,...rates)
  }
}
const runs = rows.flatMap(r=>r.runs)
console.log(runs.length,"battles",runs.filter(r=>r.outcome==="T").length,"limits")
