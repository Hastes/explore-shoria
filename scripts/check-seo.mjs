import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync('out/' + path, 'utf8')
const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
const root = urls[0]
assert.equal(new Set(urls).size, urls.length)
assert.ok(read('robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'))
for (const [, href] of read('llms.txt').matchAll(/\]\(([^)]+)\)/g)) {
  assert.ok(urls.includes(href) || href === root + 'sitemap.xml', href)
}
for (const url of urls) {
  assert.ok(url.startsWith(root), url)
  const html = read(url.slice(root.length) + 'index.html')
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), url)
  assert.ok(!html.includes('name="robots" content="noindex'), url)
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  assert.ok(schemas.length, url)
  for (const [, json] of schemas) JSON.parse(json)
}
console.log('SEO checks passed for', urls.length, 'pages')
