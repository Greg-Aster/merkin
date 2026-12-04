import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const dist = path.resolve('dist')
const read = file => readFileSync(path.join(dist, file), 'utf8')
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(match => [match[1], match[2] ?? match[3] ?? match[4]]))
const metas = html => [...html.matchAll(/<meta\s[^>]*>/g)].map(match => attributes(match[0]))
const meta = (html, name) => metas(html).find(item => (item.name || item.property) === name)?.content
const title = html => html.match(/<title>(.*?)<\/title>/s)?.[1]
const errors = []
async function check(name, run) {
  try { await run(); console.log(`PASS ${name}`) }
  catch (error) { errors.push(name); console.error(`FAIL ${name}: ${error.message}`) }
}

await check('404 is a real page, excluded from indexing', () => {
  const html = read('404.html')
  assert.match(meta(html, 'robots'), /noindex/)
  assert.match(html, /Page not found/)
})
await check('one XML sitemap owner with an HTTP redirect for the alias', () => {
  const robots = read('robots.txt')
  assert.deepEqual(robots.match(/^Sitemap: .+$/gm), ['Sitemap: https://ainek.io/sitemap-index.xml'])
  assert.match(read('sitemap-index.xml'), /<sitemapindex\s/)
  assert.match(read('_redirects'), /^\/sitemap.xml\s+\/sitemap-index.xml\s+301$/m)
  assert.equal(existsSync(path.join(dist, 'sitemap.xml')), false)
  const sitemap = read('sitemap-0.xml')
  assert.doesNotMatch(sitemap, /\/(?:404|login|configs|new-post|friends|social|archive\/tag|archive\/category)(?:\/|\.)/)
  assert.match(sitemap, /<lastmod>2026-/)
})
await check('homepage and pagination have descriptive, distinct metadata', () => {
  const home = read('index.html')
  assert.match(title(home), /robot companion/i)
  assert.match(meta(home, 'description'), /memory/i)
  assert.notEqual(title(home), meta(home, 'description'))
  const pages = readdirSync(dist).filter(name => /^\d+$/.test(name))
  const titles = [title(home), ...pages.map(page => title(read(`${page}/index.html`)))]
  assert.equal(new Set(titles).size, titles.length)
})
await check('homepage declares Organization JSON-LD with raster logo, YouTube sameAs, and rel=me', () => {
  const home = read('index.html')
  const ldBlocks = [...home.matchAll(/<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)]
    .flatMap(([, raw]) => {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : [parsed]
    })
  const org = ldBlocks.find(item => item['@type'] === 'Organization')
  assert.ok(org, 'Missing Organization JSON-LD entity on homepage')
  assert.ok(Array.isArray(org.sameAs) && org.sameAs.includes('https://www.youtube.com/@Ainekio'), 'Organization.sameAs missing YouTube channel')
  const logoUrl = typeof org.logo === 'string' ? org.logo : org.logo?.url
  assert.ok(logoUrl && !logoUrl.endsWith('.svg'), `Organization.logo must be a raster image, got ${logoUrl}`)
  assert.match(home, /href=["']?https:\/\/www\.youtube\.com\/@Ainekio["']?[^>]*rel=["'][^"']*\bme\b[^"']*["']/, 'Homepage missing rel="me" YouTube link')
})
await check('retired tag/category archive routes are ungenerated and 301-redirected to /archive/', () => {
  assert.equal(existsSync(path.join(dist, 'archive', 'tag')), false)
  assert.equal(existsSync(path.join(dist, 'archive', 'category')), false)
  const redirects = read('_redirects')
  assert.match(redirects, /^\/archive\/tag\/\*\s+\/archive\/\s+301$/m)
  assert.match(redirects, /^\/archive\/category\/\*\s+\/archive\/\s+301$/m)
})
await check('_headers never marks HTML routes or unhashed gallery directories immutable', () => {
  const raw = read('_headers')
  const blocks = raw
    .trim()
    .split(/\n\s*\n/)
    .map(block => {
      const [pattern, ...lines] = block.trim().split('\n')
      return { pattern: pattern.trim(), headers: lines.map(line => line.trim()).join('\n') }
    })
  const galleryHtml = blocks.find(block => block.pattern === '/gallery/')
  assert.ok(galleryHtml, '_headers must explicitly configure /gallery/ HTML caching')
  assert.match(galleryHtml.headers, /max-age=0.*must-revalidate/i)
  for (const block of blocks) {
    if (/immutable/i.test(block.headers)) {
      assert.equal(
        block.pattern,
        '/_astro/*',
        `Only hashed /_astro/* assets may be marked immutable (found ${block.pattern})`
      )
    }
    assert.notEqual(
      block.pattern,
      '/gallery/*',
      'Avoid /gallery/* wildcard in _headers because Cloudflare Pages matches /gallery/ HTML'
    )
  }
})
await check('all articles have a single h1, BreadcrumbList JSON-LD, and share bar', () => {
  const postFiles = readdirSync(path.join(dist, 'posts'), { recursive: true }).filter(file => file.endsWith('index.html'))
  for (const file of postFiles) {
    const html = read(path.join('posts', file))
    if (!html.includes('data-reading-path')) continue
    const h1Count = [...html.matchAll(/<h1\b/gi)].length
    assert.equal(h1Count, 1, `posts/${file} expected 1 <h1>, found ${h1Count}`)
    assert.match(html, /BreadcrumbList/, `posts/${file} missing BreadcrumbList JSON-LD`)
    assert.match(html, /data-share-bar/, `posts/${file} missing ShareBar`)
  }
})
await check('sharing images are raster files with accurate dimensions', async () => {
  const files = readdirSync(dist, { recursive: true }).filter(file => file.endsWith('.html'))
  const checked = new Set()
  for (const file of files) {
    const html = read(file)
    const image = meta(html, 'og:image')
    if (!image) continue
    assert.equal(meta(html, 'twitter:image'), image, file)
    assert.equal(metas(html).filter(item => item.property === 'og:image').length, 1, file)
    assert.equal(metas(html).filter(item => item.property === 'article:published_time').length <= 1, true, file)
    const key = `${image}:${meta(html, 'og:image:width')}:${meta(html, 'og:image:height')}`
    if (checked.has(key)) continue
    const asset = new URL(image)
    assert.equal(asset.origin, 'https://ainek.io', file)
    const info = await sharp(path.join(dist, decodeURIComponent(asset.pathname))).metadata()
    assert.ok(['jpeg', 'png'].includes(info.format), `${file}: ${info.format}`)
    assert.equal(Number(meta(html, 'og:image:width')), info.width, file)
    assert.equal(Number(meta(html, 'og:image:height')), info.height, file)
    checked.add(key)
  }
  assert.ok(checked.size > 10, 'Expected article-specific sharing images')
  console.log(`Checked ${checked.size} distinct image/dimension combinations`)
})
if (errors.length) process.exitCode = 1
