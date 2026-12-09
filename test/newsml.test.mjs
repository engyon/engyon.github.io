import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { parseNewsItem, parseNewsMessage, validateOutput } from 'newsmlg2'

const OUT_DIR = 'dist/news-data'

function snapshotTree(dir) {
  const result = new Map()
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      for (const [k, v] of snapshotTree(full)) {
        result.set(k, v)
      }
    } else {
      result.set(full, fs.readFileSync(full))
    }
  }
  return result
}

test('NewsML-G2 spoke feed builds, validates, matches real URLs, and is deterministic', () => {
  execSync('npm run build', { stdio: 'inherit' })

  assert.deepEqual(validateOutput(OUT_DIR), [])

  const indexXml = fs.readFileSync(path.join(OUT_DIR, 'newsml.xml'), 'utf8')
  const msg = parseNewsMessage(indexXml)

  const blogFiles = fs
    .readdirSync('src/content/blog')
    .filter((f) => /\.(mdx?|adoc)$/.test(f))

  assert.equal(msg.items.length, blogFiles.length)

  const articleDirs = fs
    .readdirSync(path.join(OUT_DIR, 'articles'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)

  assert.equal(articleDirs.length, blogFiles.length)

  for (const item of msg.items) {
    const slug = item.itemMeta.guid.split(':').pop()
    const expectedCanonical = `https://www.engyon.org/blog/${slug}/`

    assert.equal(item.itemMeta.canonical, expectedCanonical)

    const builtPage = path.join('dist', 'blog', slug, 'index.html')
    assert.ok(fs.existsSync(builtPage), `Expected built page ${builtPage} to exist`)

    const matchingDir = articleDirs.find((d) => d.endsWith(`-${slug}`))
    assert.ok(matchingDir, `Expected article directory for ${slug}`)

    const articleDir = path.join(OUT_DIR, 'articles', matchingDir)
    assert.ok(fs.existsSync(path.join(articleDir, 'newsml.xml')))
    assert.ok(fs.existsSync(path.join(articleDir, 'body.md')))

    const articleItem = parseNewsItem(fs.readFileSync(path.join(articleDir, 'newsml.xml'), 'utf8'))
    assert.equal(articleItem.itemMeta.canonical, expectedCanonical)
  }

  const firstRun = snapshotTree(OUT_DIR)
  execSync('node scripts/emit-newsml.mjs', { stdio: 'inherit' })
  const secondRun = snapshotTree(OUT_DIR)

  assert.deepEqual([...firstRun.keys()].sort(), [...secondRun.keys()].sort())
  for (const [filePath, bytes] of firstRun) {
    assert.ok(bytes.equals(secondRun.get(filePath)), `Non-deterministic output in ${filePath}`)
  }
})
