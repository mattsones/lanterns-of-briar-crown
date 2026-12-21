// This is a decision heuristic. Only App.tsx resolves damage, initiative,
// follow-ups, guard, dodges, statuses, cooldowns and companion actions.
function choose(moves, target, state) {
  function score(move) {
    const {count, sides, bonus} = move.spec
    let value = count * (sides + 1) / 2 + bonus
    if (move.bonusVs?.some(word => target.name.toLowerCase().includes(word.toLowerCase()))) value += 2
    if (move.guardBreak || (move.signature && target.readsAttacks && target.lastHeroMove && target.lastHeroMove !== move.id)) value += target.guard || 0
    if (!target.guardBroken && (move.pierce || move.guardBreak)) value++
    if (move.property === "Unerring") value++
    if (target.hp > value) {
      if (move.weaken && !target.weakened) value += 1.6
      value += (move.expose || move.burn || 0) * .8
      value += (move.grantGuard || 0) * state.battle.enemies.filter(e => e.hp > 0).length
      const recipient = state.companion.hp ? state.companion : state.player
      value += Math.min(recipient.maxHp - recipient.hp, move.healAlly || 0)
    }
    return target.anticipatedMove === move.id ? value * .5 : value
  }
  return moves.reduce((best, next) => score(next) > score(best) ? next : best)
}

export function replay(render, tactics, fixture, policy, seed, uses = {}) {
  let rng = seed
  const original = Math.random
  Math.random = () => ((rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296)
  try {
    const state = { ...fixture, queue: [] }
    render(state).startBattle(state.enemies, state.rewardKey, state.options)
    let turns = 0, allyItems = 0
    for (;;) {
      while (state.queue.length) state.queue.shift()()
      const {battle, player, companion} = state
      const outcome = !player.hp ? "L" : battle.turn === "victory" ? "W" : turns >= 80 ? "T" : null
      if (outcome) return { outcome, turns, heroHP: player.hp, allyHP: companion.hp }
      if (battle.turn !== "hero") throw Error("Turn queue stopped on " + battle.turn)
      // Same focus-fire policy for all trials. Clear the Sentry first at the Crown Table.
      const living = battle.enemies.filter(e => e.hp > 0)
      const target = tactics?.prioritize(state,living) ?? living.find(e => e.name === "Thornroot Sentry") ??
        living.find(e => e.name === "Bracken Voss") ?? living[0]
      state.battle = { ...battle, selectedTargetId: target.battleId }
      const actions = render(state)
      const {heroAttack, heroSkills} = actions
      const recovery = tactics?.recovery(state, actions, living, allyItems)
      if (recovery) {
        if (recovery.startsWith("companion:")) allyItems++
        uses[recovery] = (uses[recovery] ?? 0) + 1
        turns++
        continue
      }
      const available = heroSkills.filter(m => m.kind === "attack" && !battle.cooldowns[m.id])
      const move = policy === "adaptive" ? tactics?.counter(available.filter(m => target.anticipatedMove !== m.id), target, state) ?? choose(available, target, state) :
        available.find(m => m.id === policy)
      if (!move) throw Error("Review attack policy for " + policy)
      uses[move.id] = (uses[move.id] ?? 0) + 1
      turns++
      heroAttack(move)
    }
  } finally {
    Math.random = original
  }
}
