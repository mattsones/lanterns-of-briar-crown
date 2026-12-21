import { readFileSync } from "node:fs"

const {player: example} = JSON.parse(readFileSync("tests/fixtures/chapter5-alerted-owner.json", "utf8")).payload
const pouch = ["healing_fizzpop", "fizzberry_handpie"]

export function prepare(fixture) {
  const {player, chapter, companion, enemies} = fixture
  // Orders can only be set before battle. A single opponent is a good
  // opening to trade protection for damage. Defend against large groups.
  if (enemies.length === 1 && !fixture.isBoss) companion.command = "Attack Freely"
  if (chapter >= 4) {
    for (const slot of ["trinket1", "trinket2", "cloak"]) {
      player.equipment[slot] = example.equipment[slot]
      player.inventory[example.equipment[slot]] = 1
    }
  }
  player.battlePouch = {slot1:pouch[0], slot2:pouch[1]}
  player.inventory.healing_fizzpop = chapter >= 4 ? example.inventory.healing_fizzpop : 1
  player.inventory.fizzberry_handpie = chapter >= 4 ? example.inventory.fizzberry_handpie : 0
}

export function prioritize(state, living) {
  if (state.isBoss) {
    const names = ["Thornroot Sentry", "Bracken Voss"]
    if (state.companion.id === "tilda") names.unshift("Thornseal Guard")
    for (const name of names) {
      const foe = living.find(enemy => enemy.name === name)
      if (foe) return foe
    }
  }
  return living.reduce((best, foe) => foe.hp + (foe.guard || 0) < best.hp + (best.guard || 0) ? foe : best)
}

export function recovery(state, actions, living, allyItems) {
  const {player,companion,battle} = state
  if (living.length === 1 && living[0].hp <= 4 && !living[0].guard) return
  const guard = actions.heroSkills.find(s => s.kind === "guardHeal" && !battle.cooldowns[s.id])
  if (guard && (living.length >= 3 || player.maxHp - player.hp >= guard.baseHeal + guard.computedBonus)) {
    actions.heroAttack(guard)
    return guard.id
  }
  const item = pouch.find(id => player.inventory[id] > 0)
  if (!item) return
  const critical = Math.min(state.isBoss ? 23 : 14, Math.floor(player.maxHp * .5))
  const lowAlly = companion.recruited && companion.hp <= 5 && (companion.id !== "moss" || !allyItems || !companion.hp)
  const recipient = player.hp <= critical ? "hero" :
    lowAlly && player.hp >= critical + 5 && allyItems < 2 ? "companion" : null
  if (recipient) {
    const before = player.inventory[item]
    actions.useBattleConsumable(item, recipient)
    if (state.player.inventory[item] !== before - 1) throw Error("Item did not consume a charge")
    return recipient + ":" + item
  }
}

// In a prolonged boss fight, prioritize cracking Guard and weakening
// an unprotected foe. Other attacks fall back to the general heuristic.
export function counter(moves, target, state) {
  if (target.guard) return moves.find(move => move.guardBreak) ??
    moves.find(move => move.signature && target.readsAttacks && target.lastHeroMove && target.lastHeroMove !== move.id)
  if (state.isBoss && target.hp > 5 && !target.weakened && target.intent !== "Guard the Ledger")
    return moves.find(move => move.id === "rootbind")
}
