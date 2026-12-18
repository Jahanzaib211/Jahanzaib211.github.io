// Usage: node scripts/subset-chinese.mjs NotoSansSC.ttf (rerun when content/zh.mjs changes)
import subset from 'subset-font'; import { readFileSync, writeFileSync } from 'node:fs'
const text = [...new Set(readFileSync('content/zh.mjs', 'utf8') + readFileSync('content/solutions.mjs', 'utf8') + readFileSync('src/form.json', 'utf8') + readFileSync('content/consent.mjs', 'utf8') + ['nav.mjs','privacy.part.html','cookies.part.html'].map(f=>readFileSync('content/'+f,'utf8')).join('') + JSON.stringify((await import('../content/pages-i18n.mjs')).default.zh) + JSON.stringify((await import('../content/products-more.mjs')).default.zh) + readFileSync('content/paths.mjs', 'utf8') + JSON.stringify(JSON.parse(readFileSync('content/astra.json', 'utf8')).zh) + '中文，。？！、')].join('')
const out = await subset(readFileSync(process.argv[2]), text, { targetFormat: 'woff2', variationAxes: { wght: { min: 400, max: 700 } } })
writeFileSync('public/assets/fonts/alx-chinese.woff2', out); console.log(out.length)
