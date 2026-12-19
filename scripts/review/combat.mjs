// Drive the real battle UI. No copy of the combat formulas or modification of a save.
import { runBrowser, report } from './browser.mjs'
const trials = Number(process.argv[2] ?? 3)
if (!Number.isSafeInteger(trials) || trials < 1) throw Error('Supply a positive trial count per strategy')
const results = []
const strategies = ['hammer', 'mixed', 'strike']

// Track what a player can observe between actions. Damage and enemy healing can
// happen together, so a stall measures net HP progress, not a missed attack.
function summarize(history) {
  const last = history.at(-1)
  const actions = history.slice(0, -1)
  const totalHP = state => state.enemies.reduce((sum,e)=>sum+e.hp,0)
  let consecutive = 0, longestStall = 0, guardedAttacks = 0, stalls = 0
  for (const [i, state] of actions.entries()) {
    if (state.enemies[state.target]?.guard > 0) guardedAttacks++
    if (totalHP(state) <= totalHP(history[i+1])) {
      stalls++
      longestStall = Math.max(longestStall, ++consecutive)
    } else consecutive = 0
  }
  return {
    result:last.won?'win':!last.hero?'loss':'limit',
    turns:actions.length, remaining:last.hero, rowanHP:last.ally,
    guardedAttacks, stalls, longestStall,
    shakenTurns:actions.filter(state=>state.shaken>0).length,
  }
}
async function simulate(browser, url, seed, strategy) {
  const page = await browser.newPage()
  try {
    page.setDefaultTimeout(8000)
    await page.clock.install()
    await page.addInitScript(initial => {
      let rng = initial >>> 0
      Math.random = () => {
        rng = (Math.imul(rng,1664525)+1013904223) >>> 0
        return rng / 4294967296
      }
    }, seed)
    await page.goto(url)
    const button = name => page.getByRole('button',{name,exact:true})
    await button('Load Save Slot').click()
    await page.locator('input[type=file]').setInputFiles('tests/fixtures/chapter5-alerted-owner.json')
    await button('Resume the fight').click()
    const battle = page.getByRole('dialog',{name:/Battle/})
    const history = []
    for(let turn=0;turn<=60;turn++) {
      await page.clock.runFor(1600)
      const state = await battle.evaluate(root=>{
        const text=root.innerText
        function hp(label) {
          const value=text.split(label)[1]?.match(/(\d+)\s*\/\s*\d+/)
          if(!value) throw Error('Missing HP for '+label)
          return Number(value[1])
        }
        const enemies=[...root.querySelectorAll('button[aria-pressed]')].filter(b=>b.innerText.includes('Intent:')).map(b=>({
          name:b.innerText.split('\n')[0],hp:Number(b.innerText.match(/(\d+)\s*\/\s*\d+/)[1]),
          guard:Number(b.innerText.match(/Guard:\s*(\d+)/)?.[1]||0),intent:b.innerText.split('Intent:')[1].split('\n')[0]
        }))
        return {hero:hp('Hero HP'),ally:hp('Companion HP'),enemies,
          shaken:Number(text.match(/Shaken −(\d+)/)?.[1]||0),won:text.includes('Claim Victory')}
      })
      history.push(state)
      if (!turn && state.enemies.length!==4) throw Error('Expected four enemies')
      if(state.won || !state.hero || turn===60)
        return {seed,strategy,...summarize(history),history}
      const move = name => battle.getByRole('button',{name:new RegExp('^'+name)})
      // No consumables. Isolate the attack choice by holding support and targeting fixed.
      if(await move('Rootbread Respite').isEnabled()) state.action='Rootbread Respite'
      else {
        const priority=['Thornroot Sentry','Bracken Voss','Thornseal Guard']
        const idx=priority.map(name=>state.enemies.findIndex(e=>e.hp>0 && e.name.includes(name))).find(i=>i>=0)
        if(idx===undefined) throw Error('No living target')
        state.target=idx
        await battle.locator('button[aria-pressed]').filter({hasText:'Intent:'}).nth(idx).click()
        state.action = strategy === 'strike' ? 'Strike'
          : strategy === 'mixed' && !state.enemies[idx].guard ? 'Rootbind' : 'Pebbleknock Slam'
      }
      await move(state.action).click()
    }
  } finally { await page.close() }
}
await runBrowser(async(browser,url)=>{
  for(let i=0;i<trials;i++) {
    const seed=[11,23,41][i]??(1000+i)
    const runs=await Promise.all(strategies.map(strategy=>simulate(browser,url,seed,strategy)))
    results.push(...runs)
    console.table(runs.map(({history,...summary})=>summary))
    await report('combat.json',results)
  }
})
const lines=['# Alerted Bracken · owner checkpoint with Rowan','',
  'Starting from tests/fixtures/chapter5-alerted-owner.json, use Rootbread Respite whenever ready and no items. Target Sentry, then Bracken, then guards. Hammer always slams. Mixed switches to Rootbind on unguarded targets. Strike uses the basic attack. Each strategy starts from the same seeds. These runs describe only this scenario.','',
  '| Strategy | Wins | Losses | 60-action limits | Mean actions to win | Rowan down at end |',
  '|---|---:|---:|---:|---:|---:|',
  ...strategies.map(strategy=>{
    const runs=results.filter(r=>r.strategy===strategy)
    const wins=runs.filter(r=>r.result==='win')
    const mean=wins.length?(wins.reduce((n,r)=>n+r.turns,0)/wins.length).toFixed(1):'—'
    return '| '+[strategy,wins.length,runs.filter(r=>r.result==='loss').length,
      runs.filter(r=>r.result==='limit').length,mean,runs.filter(r=>!r.rowanHP).length].join(' | ')+' |'
  }), '',
  'Guarded counts attacks aimed at shielded targets, including guard breaks. Shaken counts decision points under that effect. A stall is any action cycle with no net enemy HP reduction, including recovery actions. See [turn history](combat.json) for HP, Guard, intent and action details.','',
  '| Seed | Strategy | Outcome | Actions | Hero HP | Rowan HP | Guarded | Shaken | Stalls | Longest stall |',
  '|---:|---|---|---:|---:|---:|---:|---:|---:|---:|',
  ...results.map(r=>'| '+[r.seed,r.strategy,r.result,r.turns,r.remaining,r.rowanHP,r.guardedAttacks,
    r.shakenTurns,r.stalls,r.longestStall].join(' | ')+' |')]
await report('combat.md',lines.join('\n')+'\n')
