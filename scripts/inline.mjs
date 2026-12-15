// by lozanovvv_
// Inlines the built JS and CSS into dist/index.html so the app opens straight
// from disk (file://) with a double click, and copies it to ./biba-advisor.html.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
let html = readFileSync(join(dist, 'index.html'), 'utf8')

html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, file) => {
  const css = readFileSync(join(dist, file), 'utf8')
  return `<style>${css}</style>`
})
// by lozanovvv_
html = html.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g, (_, file) => {
  const js = readFileSync(join(dist, file), 'utf8').replace(/<\/script/gi, '<\\/script')
  return `<script type="module">${js}</script>`
})

// the built page is the app itself, so drop the Pages redirect from it
html = html.replace(/\s*<script id="pages-redirect">[\s\S]*?<\/script>/, '')

writeFileSync(join(dist, 'index.html'), html)
copyFileSync(join(dist, 'index.html'), 'biba-advisor.html')
console.log('standalone build: dist/index.html, biba-advisor.html')
