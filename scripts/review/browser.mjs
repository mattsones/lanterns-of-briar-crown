import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'

export async function runBrowser(review) {
  const server = await createServer({server:{host:'127.0.0.1',port:0,open:false},logLevel:'error'})
  let browser
  try {
    await server.listen()
    browser = await chromium.launch()
    await review(browser,server.resolvedUrls.local[0])
  } finally {
    await browser?.close()
    await server.close()
  }
}

export async function report(name, data) {
  await mkdir('review-output',{recursive:true})
  await writeFile('review-output/'+name,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')
}
