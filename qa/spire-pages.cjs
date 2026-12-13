const assert = require('node:assert/strict')
const {readFileSync, statSync} = require('node:fs')
const {resolve} = require('node:path')

const root = process.argv[2] || 'dist/spire'
const html = readFileSync(resolve(root, 'index.html'), 'utf8')
const worker = readFileSync(resolve(root, 'sw.js'), 'utf8')
const precache = worker.match(/^const VERSION="(relay-[a-f0-9]{16})", FILES=(\[[^\n]+\]);/)
assert(precache, 'Missing versioned Spire precache')
assert(html.includes('name="spire-build" content="' + precache[1] + '"'))
const files = JSON.parse(precache[2])
for (const key of files) {
 assert(/^\/[\w./-]+$/.test(key) && !key.includes('..'), key)
 assert(statSync(resolve(root, key.slice(1))).isFile(), key)
}
for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
 assert(files.includes('/' + match[1]), 'Missing offline entry: ' + match[1])
}
const manifest = JSON.parse(readFileSync(resolve(root, 'act.webmanifest'), 'utf8'))
assert.equal(manifest.start_url, './')
assert.equal(manifest.scope, './')
assert(manifest.icons.every(icon => files.includes('/' + icon.src.slice(2))))
console.log('Verified Spire Pages build ' + precache[1])
