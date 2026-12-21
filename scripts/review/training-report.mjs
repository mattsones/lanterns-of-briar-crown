import { readFileSync, writeFileSync } from "node:fs"

const { rows, seeds } = JSON.parse(readFileSync("review-output/training-matrix.json", "utf8"))
const n = seeds.length
const groups = (list, key) => [...new Set(list.map(key))].map(k => [k, list.filter(r => key(r) === k)])
const sum = (list, field) => list.reduce((total,r) => total + r[field],0)
const rate = list => list.length ? (100 * sum(list,"wins") / (list.length * n)).toFixed(1) : "—"
const fmt = values => "| " + values.join(" | ") + " |"
const lines = [
  "# Companion and fitting simulations", "",
  rows.length*n+" fights across "+n+" seeds per scenario, with "+sum(rows,"limits")+" limits at 80 hero actions. Limits count as nonwins.",
  "Reproduce with `node scripts/review/training-matrix.mjs "+n+"`. Inspect [per-seed results](training-matrix.json) for exact fittings, commands, moves and outcomes.",
  "Full HP on the route. Stress tests start the hero at 80% HP with a single Healing Fizzpop. Each fight starts fresh. Base equipment includes normal gear. Field adds a grip and cloak, plus Thornbound Edge from Chapter 3. Stack adds four more fittings including a companion clasp when available. Gear inputs are supplied for testing.", "",
]
function table(title, columns, data) {
  lines.push("## "+title, "",fmt(columns),fmt(columns.map(() => "---")),...data.map(fmt),"")
}
const route = rows.filter(r => r.group === "route")
const attrition = rows.filter(r => r.group === "attrition")
const adaptive = r => r.policy === "adaptive"
const pair = r => r.companion !== "solo"
const gearRates = list => ["base","field","stack"].map(gear => rate(list.filter(r => r.gear === gear)))
table("Adaptive wins (%)", ["Encounter","Party base","Field","Stack","Solo base","Field","Stack"],
  groups(route.filter(adaptive),r=>r.name).map(([name,g])=>[name,...gearRates(g.filter(pair)),...gearRates(g.filter(r=>!pair(r)))]))
table("Attack-only wins with a companion (%)", ["Encounter","Gear","Strike","Most successful repeated attack","Wins","All-seed sweeps / cases"],
  groups(route.filter(r => pair(r) && !r.recovery),r=>r.name+" / "+r.gear).map(([name,g])=>{
    const [best,results] = groups(g,r=>r.policy).sort((a,b)=>Number(rate(b[1]))-Number(rate(a[1])))[0]
    return [...name.split(" / "),rate(g.filter(r=>r.policy==="strike")),best,rate(results),
      g.filter(r=>r.wins===n).length+" / "+g.length]
  }))
table("Depleted alerted boss wins (%)", ["Weapon / tactic","Base","Field","Stack"],
  groups(attrition.filter(pair),r=>r.weapon+" / "+r.policy+(r.recovery?" with recovery":" only")).map(([k,g])=>[k,...gearRates(g)]))
const hook = attrition.filter(r => r.weapon === "gatewright_hookblade" && adaptive(r))
table("Depleted Hookblade wins (%)", ["Race or companion","Base","Field","Stack"],
  [...groups(hook.filter(pair),r=>r.race),...groups(hook,r=>r.companion)].map(([k,g])=>[k,...gearRates(g)]))
const training = rows.filter(r=>r.group==="training")
const fittings = rows.filter(r=>r.group==="fitting" && pair(r))
function paired(special, base) {
  let gains=0, losses=0
  for (const r of special) {
    const b = base.find(b=>b.race===r.race && b.companion===r.companion && b.command===r.command)
    if (!b) throw Error("Unmatched comparison")
    for (let i=0;i<n;i++) {
      if (r.outcomes[i]==="W" && b.outcomes[i]!=="W") gains++
      if (r.outcomes[i]!=="W" && b.outcomes[i]==="W") losses++
    }
  }
  return [special.length*n, rate(base), rate(special), gains, losses]
}
table("Specializations versus the same level and command", ["Path","Command","Pairs of fights","Base %","Path %","Gains","Losses"],
  groups(training.filter(r=>r.path),r=>r.path).map(([path,s])=>{
    const {companion, command} = s[0]
    return [path,command,...paired(s,training.filter(r=>!r.path && r.companion===companion && r.command===command))]
  }))
table("Single fitting versus bare slots with an ally", ["Fitting","Pairs of fights","Base %","Fitted %","Gains","Losses"],
  groups(fittings.filter(r=>r.gear!=="base"),r=>r.gear).map(([gear,s])=>[gear,
    ...paired(s,fittings.filter(r=>r.gear==="base" && s.some(x=>x.companion===r.companion)))]))
writeFileSync("review-output/training-matrix.md",lines.join("\n")+"\n")
