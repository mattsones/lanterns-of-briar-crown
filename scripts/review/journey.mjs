import { mkdir, writeFile } from 'node:fs/promises'
import { basename, relative } from 'node:path'

// Use public reporter steps. Walking nested steps retains actions inside test.step().
const action = /^(Double click|Click|Tap|Press|Check|Uncheck|Select option|Set input files|Navigate to|Reload|Fill|Drag and drop)\b/i
const reset = /^(Navigate to|Reload|Set input files)\b/i
function label(title) {
  const verb=title.match(action)[1]
  if (/^Navigate to/i.test(title)) return 'Navigate'
  if (/^Fill/i.test(title)) return 'Fill field'
  if (/^Press/i.test(title)) return title.split(' getBy')[0]
  const selectors=[...title.matchAll(/(?:data-(?:choice-id|ch5-map-node|map-node)=|name:\s*|getBy(?:Text|TestId|Label)\()\\?['"`/]([^'"`/\\]+?)(?:\\?['"`/])/g)]
  const target=selectors.at(-1)?.[1] || title.slice(verb.length).trim()
  return (verb+' '+target).trim()
}
function place(loc) {
  return loc && relative(process.cwd(),loc.file).replaceAll('\\','/')+':'+loc.line
}
export function observe(steps) {
  const events=[]
  function visit(s) {
    if (s.category==='pw:api' && action.test(s.title)) {
      events.push({name:label(s.title),boundary:reset.test(s.title),failed:!!s.error,
        time:+s.startTime,duration:Math.max(0,s.duration),source:place(s.location)})
    } else s.steps?.forEach(visit)
  }
  steps.forEach(visit)
  events.sort((a,b)=>a.time-b.time)
  const runs=[]
  let previous
  for (const e of events) {
    const gap=previous && !e.boundary && !previous.boundary ? Math.max(0,e.time-previous.time-previous.duration) : 0
    const last=runs.at(-1)
    if (last && !e.failed && !e.boundary && !last.failed && last.name===e.name) {
      last.count++
      last.gap=Math.max(last.gap,gap)
    } else runs.push({...e,count:1,gap})
    previous=e
  }
  return {runs,events}
}
const esc=s=>String(s).replaceAll('|','&#124;').replaceAll('<','&lt;').replace(/[\r\n]+/g,' ')
export default class JourneyReporter {
  records=[]
  onTestEnd(test,result) {
    const match=basename(test.location.file).match(/^chapter(\d+)(?:-[\w-]+)?\.spec\.ts$/i)
    if(!match)return
    this.records.push({chapter:Number(match[1]),title:test.title,source:place(test.location),
      status:result.status,retry:result.retry,...observe(result.steps)})
  }
  async onEnd(result) {
    const file=process.env.LIAMS_JOURNEY_NAME || 'journey'
    if(!/^[\w-]+$/.test(file))throw Error('Expected a plain report name')
    const records=this.records.sort((a,b)=>a.chapter-b.chapter || a.source.localeCompare(b.source,undefined,{numeric:true}) || a.retry-b.retry)
    const lines=['# Journey review · '+result.status,'',
      'One route per automated test attempt. Test fixtures may start anywhere, alter state or bypass travel. This is not an uninterrupted playthrough. Labels are selectors or accessible names, not guaranteed screen text. Programmatic state changes, unrecognized actions and narrative copy are outside this report.','',
      'Runs combine adjacent identical actions. Repeats may be deliberate movement or combat. Gaps measure elapsed test time from the preceding action ending to the next starting, including assertions and waits. They cannot measure reading time. Navigation, save import and reload start new segments.','',
      '| Chapter | Attempts | Passed | Actions attempted | Repeat runs | Gaps ≥ 2s |',
      '|---|---:|---:|---:|---:|---:|']
    for(const n of new Set(records.map(t=>t.chapter))) {
      const group=records.filter(t=>t.chapter===n)
      const runs=group.flatMap(t=>t.runs)
      lines.push('| '+[n,group.length,group.filter(t=>t.status==='passed').length,
        runs.reduce((a,r)=>a+(r.boundary?0:r.count),0),runs.filter(r=>r.count>1).length,
        runs.filter(r=>r.gap>=2000).length].join(' | ')+' |')
    }
    if(!records.length)lines.push('','No chapter browser tests matched.')
    for(const r of records) {
      lines.push('','## Ch '+r.chapter+' · '+esc(r.title),'',r.source+' · '+r.status+' · retry '+r.retry,'')
      if(!r.runs.length) lines.push('No recognized action steps.')
      for (const step of r.runs) {
        const suffix=[step.count>1?'×'+step.count:'',step.failed?'FAILED':'',step.gap>=2000?'gap '+step.gap+' ms':''].filter(Boolean)
        lines.push('- '+[esc(step.name),...suffix].join(' · '))
      }
    }
    await mkdir('review-output',{recursive:true})
    const prefix='review-output/'+file
    await writeFile(prefix+'.md',lines.join('\n')+'\n')
    await writeFile(prefix+'.json',JSON.stringify({status:result.status,records},null,2)+'\n')
  }
}
