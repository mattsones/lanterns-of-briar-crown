import {runBrowser,report} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

async function inspectGallery(page){
  await page.goto(pathToFileURL(resolve('review-output/gallery.html')).href)
  const buttons=page.locator('nav button')
  if(!await buttons.count()) throw Error('Empty gallery')
  for(const button of await buttons.all()){
    await button.click()
    await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())))
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) throw Error('Gallery overflows')
  }
  await buttons.first().click()
  await page.locator('input[type=file]').setInputFiles('assets/scenes/cart-rescue-v12.webp')
  await page.locator('#candidate img').evaluate(i=>i.decode())
  await buttons.last().click()
  if(await page.locator('#candidate').count()) throw Error('Candidate carried to unrelated scene')
}
async function sample(page,chapter,url){
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await page.goto(new URL("/?tools=1",url).href)
  if(chapter===1){
    await click('New Adventure')
    await click('Begin Chapter 1')
  } else await click('Begin Chapter '+chapter+' Playtest')
  if(chapter===2){
    await click('Move to Watchhouse Door')
    await click('Enter')
    await click('Review the Westroot briefing')
  }
  if(chapter===3) {
    await page.getByRole('button',{name:'Inspect First Westroot Gate',exact:true}).waitFor()
    await page.getByTestId('move-down').click()
  }
  if(chapter===4) await page.locator('[data-choice-id="chapter4.begin"]').click()
  return measureScene(page,chapter)
}
async function measureScene(page,chapter){
  const copy=page.getByTestId(chapter===5?'ch5-scene-narrative':'dialogue-copy')
  await copy.waitFor().catch(async err=>{console.error(chapter,(await page.locator("body").innerText()).slice(-500));throw err})
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('[role=dialog] img')].map(i=>i.decode()))
  })
  return copy.evaluate(node=>{
    const dialog=node.closest('[role=dialog]')
    const choices=[...dialog.querySelectorAll('button:enabled')].filter(b=>b.getClientRects().length)
    const region=dialog.querySelector('[data-testid=dialogue-scroll-region]')
    const action=choices[0]
    const bottom=region?.contains(action)?Math.min(innerHeight,region.getBoundingClientRect().bottom):innerHeight
    return {title:dialog.getAttribute('aria-label')||dialog.querySelector('#dialogue-title').innerText,
      width:innerWidth,words:node.innerText.trim().split(/\s+/).length,choices:choices.length,
      first:action.innerText.trim(),scroll:Math.max(0,Math.ceil(action.getBoundingClientRect().bottom-bottom))}
  })
}
await runBrowser(async(browser,url)=>{
  const rows=[]
  for(const viewport of [{width:1440,height:990},{width:390,height:844}]){
    const page=await browser.newPage({viewport})
    page.setDefaultTimeout(15000)
    await inspectGallery(page)
    for(let ch=1;ch<=5;ch++){
      const row=await sample(page,ch,url)
      rows.push({ch,...row})
      if(ch===5){
        const watch=viewport.width===390?'hero-watch':'mara-watch'
        const scans=viewport.width===390?['scout-water','scout-wagon']:['scout-wagon','scout-water']
        for(const id of ['follow-bearings',watch,'cross-ridge',...scans]){
          await page.locator('[data-choice-id="ch5-'+id+'"]').click()
          const beat=await measureScene(page,ch)
          if (id==='cross-ridge'||scans.includes(id)){
            const aid=page.locator('[data-choice-id="ch5-recover"]')
            beat.firstAidScroll=await aid.evaluate(el=>Math.max(0,Math.ceil(el.getBoundingClientRect().bottom-innerHeight)))
          }
          rows.push({ch,...beat,title:beat.title+' · '+id})
        }
      }
    }
    await page.close()
  }
  console.table(rows)
  await report('routes.json',rows)
  await report('routes.md',['# Early scene samples','',
    'Rendered copy includes visible speaker labels. Scroll is the additional CSS pixels to bring the first enabled action inside the dialogue or viewport bottom, before any floating controls. Each chapter starts independently.','',
    '| Ch | Scene | Width | Words | Actions | First action | Scroll px | First aid scroll px |','|---|---|---:|---:|---:|---|---:|---:|',
    ...rows.map(row=>'| '+Object.values({...row,firstAidScroll:row.firstAidScroll??'—'}).join(' | ')+' |')].join('\n')+'\n')
})
