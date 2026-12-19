import { readFileSync } from 'node:fs'
import { report } from './browser.mjs'

const suffix = process.argv.includes('--tactical') ? '-tactical' : ''
const { seeds, rows } = JSON.parse(readFileSync('review-output/matrix'+suffix+'.json', 'utf8'))
const n = seeds.length
if (!n || new Set(seeds).size !== n) throw Error('Expected distinct replay seeds')
const races = ['human','stonekin','sylvan','emberling','tideborn','cloudling','mossback','moonmark']
const pairs = races.flatMap(r => ['rowan','tilda','moss'].map(c => r+'/'+c))
function groups(list, key) {
  const result = new Map()
  for (const row of list) {
    const id = key(row)
    if (!result.has(id)) result.set(id, [])
    result.get(id).push(row)
  }
  return result
}
const cases = groups(rows, r => [r.chapter,r.name,r.weapon].join('/'))
const summary = []
const comparisons = []
for (const chapter of [1,2,3,4,5]) {
  if (!rows.some(row => row.chapter === chapter)) throw Error('Missing chapter '+chapter)
}
for (const [id, list] of cases) {
  const byPair = groups(list, r => r.race+'/'+r.companion)
  const adaptive = []
  let strongestWins = 0
  for (const pair of pairs) {
    const runs = byPair.get(pair) ?? []
    const policies = new Set(runs.map(r => r.policy))
    if (runs.length !== policies.size || !policies.has('strike') || !policies.has('adaptive') || policies.size < 3)
      throw Error('Missing or repeated policy in '+id+' '+pair+' '+[...policies])
    const mixed = runs.find(r => r.policy === 'adaptive')
    strongestWins += Math.max(...runs.filter(r => r !== mixed).map(r => r.wins))
    adaptive.push(mixed)
    for (const run of runs) {
      if (run.wins+run.losses+run.limits !== n || run.outcomes.length !== n) throw Error('Incomplete '+id)
      if (run === mixed) continue
      const seedFor = (a,b) => seeds.find((_,i) => run.outcomes[i] === a && mixed.outcomes[i] === b)
      comparisons.push({id,pair,move:run.policy,wins:run.wins,adaptiveWins:mixed.wins,
        extraTurns:run.turns-mixed.turns,heroCost:mixed.heroHP-run.heroHP,allyCost:mixed.allyHP-run.allyHP,
        fixedOnlyWin:seedFor('W','L'),adaptiveOnlyWin:seedFor('L','W'),adaptiveUses:mixed.uses,
        flag:run.wins >= .9*n && run.wins >= mixed.wins && run.turns <= mixed.turns+1 &&
          run.heroHP >= mixed.heroHP-3 && run.allyHP >= mixed.allyHP-3})
    }
  }
  const wins = adaptive.map(r=>r.wins).sort((a,b)=>a-b)
  const median = (wins[11]+wins[12])/2
  const weak = adaptive.filter(r => median-r.wins > .2*n).map(r=>r.race+'/'+r.companion)
  const flags = comparisons.filter(r=>r.id===id && r.flag)
  summary.push({id,median,weak,strongestWins,flags:new Set(flags.map(r=>r.pair)).size,
    stalled:list.reduce((s,r)=>s+r.limits,0),adaptiveWins:wins.reduce((a,b)=>a+b,0)})
}
const lines = ['# Repeated attacks and tactical play','',
  cases.size+' encounter and weapon combinations × 24 parties × '+n+' seeds per policy. Each row compares the same equipment, opponents and party. A win is one fight, not a complete chapter.','',
  'A flag means at least one fixed attack won at least 90% of samples, won as often as the adaptive policy or more, took at most one extra turn on average and left both characters within 3 HP of the adaptive result or better. This is a screening rule. An adaptive policy may itself repeat a strong move. A flag alone does not establish a balance defect. Early teaching fights can be easy.','',
  'The last column counts parties more than 20 percentage points below the median adaptive win rate for this setup. Inspect dominance.json for specific moves, parties and example seeds. Repeat suspicious cases over 100 or more seeds and check a browser replay before tuning.','',
  'Best fixed selects the highest win count among individual attacks for each party and weapon after seeing the results. It favors repetition and avoids averaging a dominant move away. '+(suffix?'Both policies may recover.':'Neither policy spends items or takes a hero healing action.'),'',
  '| Chapter / fight / weapon | Best fixed wins | Adaptive wins | Flagged parties / 24 | Turn limits | Low parties |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...summary.map(r=>'| '+[r.id,r.strongestWins+'/'+(24*n),r.adaptiveWins+'/'+(24*n),r.flags,r.stalled,r.weak.length].join(' | ')+' |')]
await report('dominance'+suffix+'.json',{seeds,summary,comparisons})
await report('dominance'+suffix+'.md',lines.join('\n')+'\n')
console.log('Checked '+cases.size*24+' party setups. '+summary.reduce((s,r)=>s+r.flags,0)+' warrant review.')
