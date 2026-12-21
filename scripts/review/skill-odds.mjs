// Frozen design baselines. Counts represent equally likely die combinations.
import { report } from './browser.mjs'

const checks = [
  ['—',6,'Ch 1 · Bubbleburst Tonic'],
  ['—',7,'Ch 1 · Minty Trail Mix (Trail Snack)'],
  ['—',8,'Ch 1 · Healing Fizzpop'],
  ['—',9,'Ch 1 · Lure the boar'],
  ['—',10,'Ch 1 · Glowcaps and the route mural'],
  [10,10,'Ch 1 · Cart follow-up, shrine, watchhouse evidence and companion introductions'],
  [11,10,'Ch 1 · Initial cart inspection'],
  [12,11,'Ch 1 · Briar Crown mark and Ch 2 · Collared hound'],
  [16,13,'Ch 4 · Hidden ambush'],
  [12,11,'Ch 5 · Guard bluff and receiving bluff (Charm), workshop stealth (Agility), culvert, wagon, unlit brake'],
  [12,11,'Ch 5 · Hide or restrain the officer'],
  [12,11,'Ch 5 · Hide or restrain the officer with Tilda',1],
  [15,12,'Ch 5 · Silent ambush'],
  [15,12,'Ch 5 · Silent ambush with Tilda',1],
  [10,10,'Ch 5 · Repeat Silver Fizzpop with Hesta',2]
]
const faces=n=>Array.from({length:n},(_,i)=>i+1)
const pair=n=>faces(n).flatMap(a=>faces(n).map(b=>a+b))
const odds=(rolls,target)=>(rolls.filter(sum=>sum>=target).length/rolls.length*100).toFixed(1)+'%'
const stats=[3,4,5,6,8,10]
const lines=['# Skill checks across the five chapters','',
  'These are exact outcome counts displayed as rounded percentages. Add both dice and the full equipped attribute, plus any assistance. Ties succeed. The first assisted brew always succeeds. Existing saved checks keep their outcomes.','',
  '## Success by equipped attribute','',
  '| Scene | Old DC | New DC | '+stats.join(' | ')+' |',
  '|---|---:|---:|'+stats.map(()=> '---:|').join('')]
for(const [old,dc,name,aid=0] of checks){
  lines.push('| '+[name,old,dc,...stats.map(s=>odds(pair(6),dc-s-aid))].join(' | ')+' |')
}
lines.push('','## Comparing dice at similar difficulty','',
  'Legacy checks used 1d20 plus half the attribute rounded down. Alternatives use the full attribute. The smaller dice use lower targets to keep starting characters in contention. The final column is the selected rule.','',
  '| Attribute | 1d20 at DC 12 | 1d8 at DC 9 | 2d4 at DC 9 | 2d6 at DC 11 |',
  '|---:|---:|---:|---:|---:|')
for(const stat of faces(10).slice(2)){
  lines.push('| '+[stat,odds(faces(20),12-Math.floor(stat/2)),odds(faces(8),9-stat),odds(pair(4),9-stat),odds(pair(6),11-stat)].join(' | ')+' |')
}
lines.push('','A standard check becomes automatic at 9 with 2d6, compared with 7 with 2d4. Tilda adds 1 while conscious. Hesta adds 2 on later attempts. These are per-check odds, independent of route availability.','')
await report('skill-odds.md',lines.join('\n'))
