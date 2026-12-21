import { readFileSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { rolldown } from "rolldown"
import ts from "typescript"

// Reuse the actual App turn handlers without rendering React thousands of times.
// A render sees a snapshot. Functional updates write to the latest state and
// queued callbacks run in order before we request the next hero decision.
export async function loadEngine({ gripOne = false, predictedStrip = 1 } = {}) {
  const path = resolve("src/App.tsx")
  const app = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true)
  const names = ["companionIsConscious", "derivedStats", "heroSkills", "startBattle",
    "advanceToNextEnemyOrVictory", "recoverOnDefeat", "heroAttack", "companionTurn", "enemyTurn", "useBattleConsumable"]
  const declarations = []
  function visit(node) {
    if (ts.isVariableDeclaration(node) && names.includes(node.name.getText())) {
      declarations.push(node)
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(app)
  for (const name of names) {
    if (declarations.filter(d => d.name.getText() === name).length !== 1)
      throw Error("Review simulator binding for App.tsx " + name)
  }
  const dependencies = new Set(["game/battle","game/companions","game/contact","game/dice",
    "game/heroMoves","game/skills","game/stats","game/chapter5Combat","data/character",
    "game/inventory","data/items","game/equipmentCrafting","game/equipmentEffects","game/companionTraining"])
  const imports = app.statements.filter(ts.isImportDeclaration).filter(s =>
    dependencies.has(s.moduleSpecifier.text.slice(2))).map(s => s.getText()).join("\n")
  let source = imports + `
    export { RACES } from "./data/character"
    export { scenarios, buildScenario, quietBoss } from "../scripts/review/scenarios"
    export { awardCompanionXp, chooseCompanionSpecialization } from "./game/companionGrowth"
    export { getCompanionGrowthPreview } from "./game/progression"
    export { COMPANION_XP_THRESHOLDS } from "./data/companions"
    export { EQUIPMENT_RECIPES, EQUIPMENT_MATERIALS, MODIFICATION_SLOTS } from "./data/equipmentCrafting"
    export { learnEquipmentRecipe, performSmithyJob, hasEquippedRecipe, syncGear } from "./game/equipmentCrafting"
    export function render(state) {
      const {player, companion, battle, queue} = state
      const partyNow = {current: state}
      const useMemo = fn => fn()
      const window = {setTimeout: fn => queue.push(fn)}
      const setTimeout = window.setTimeout
      const setBattleItemsOpen = () => {}
      const setPlayer = fn => state.player = fn(state.player)
      const setCompanion = fn => state.companion = fn(state.companion)
      const setBattle = fn => state.battle = typeof fn === "function" ? fn(state.battle) : fn
      const setToast = text => {throw Error(text)}
      // Starting a battle normally saves a map checkpoint. No travel here.
      const rawCurrentTile = "", region = "", position = {}, saveGame = () => {}, getRegionCheckpointLabel = () => ""
      ${declarations.map(d => "const " + d.getText() + ";").join("\n")}
      return {startBattle, heroAttack, heroSkills, useBattleConsumable}
    }
  `
  // Optional counterfactuals are confined to this temporary in-memory adapter.
  function replaceOnce(original, variant) {
    if (source.split(original).length !== 2) throw Error("Review experiment binding: " + original)
    source = source.replace(original, variant)
  }
  if (gripOne) replaceOnce("rootboundGripReduction(player)", "Math.min(1, rootboundGripReduction(player))")
  if (predictedStrip !== 1) {
    if (![null,0,2].includes(predictedStrip)) throw Error("Unsupported predicted strip")
    replaceOnce("attackGuard(target, skill, fitting.strip)",
      `attackGuard(target, skill, fitting.strip, ${predictedStrip})`)
  }
  const id = resolve("src/__review_matrix.ts")
  const bundle = await rolldown({
    input: id, platform: "node",
    plugins: [{
      name:"combat-handler-adapter",
      resolveId: key => key === id ? id : null,
      load: key => key === id ? source : null,
    }],
  })
  const dir = mkdtempSync(join(tmpdir(),"liam-combat-"))
  try {
    const file = join(dir, "handlers.mjs")
    await bundle.write({file, format:"esm"})
    return await import(pathToFileURL(file).href)
  } finally {
    await bundle.close()
    rmSync(dir, { recursive:true, force:true })
  }
}
