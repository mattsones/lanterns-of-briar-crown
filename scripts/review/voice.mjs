import ts from 'typescript'
import { readdirSync } from 'node:fs'
import { report } from './browser.mjs'
import { at, scan } from './report-source.mjs'

const files = readdirSync('src', { recursive: true })
  .filter(path => /\.tsx?$/.test(path))
  .map(path => 'src/' + path.replaceAll('\\', '/')).sort()
const lines = [
  '# Narrator reading list',
  '',
  'Use the [voice review](../docs/planning/narrator-voice.md). Source order differs from play order. Includes UI and dialogue. Brackets mark substitutions. Inspect links for conditions, joined fragments and speaker. Skips single words without sentence punctuation, imports and attribute values.',
  '',
]
let count = 0
for (const file of files) {
  const rows = []
  scan(file, node => {
    if (ts.isImportDeclaration(node) || ts.isJsxAttribute(node)) return false
    let value
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) value = node.text
    else if (ts.isTemplateExpression(node)) {
      value = node.head.text + node.templateSpans.map(span => ' […] ' + span.literal.text).join('')
    } else return
    const text = value.trim().replace(/\s+/g, ' ')
    if (!/\p{L}/u.test(text) || !/[\s.!?…]/.test(text) || /^(?:https?:|\/|\.\.?\/)/.test(text)) return
    rows.push('- ' + at(node) + ' ' + text.replace(/[<>*_`\\[\]]/g, '\\$&'))
  })
  if (rows.length) lines.push('## ' + file, '', ...rows, '')
  count += rows.length
}
await report('voice.md', lines.join('\n'))
console.log('Voice · ' + count + ' candidate strings across ' + files.length + ' source files scanned')
