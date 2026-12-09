import fs from 'node:fs'
import path from 'node:path'
import { marked } from 'marked'
import { emitNewsml, validateOutput } from 'newsmlg2'
import YAML from 'yaml'

const spoke = YAML.parse(fs.readFileSync('spoke.yaml', 'utf8'))

function parseFrontmatter(raw, filePath) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`)
  }
  return {
    data: YAML.parse(match[1]) ?? {},
    body: match[2],
  }
}

function stripMdx(body, filePath) {
  const lines = body.split(/\r?\n/)
  const kept = []
  let fence = null

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (!fence) {
        fence = marker
      } else if (fence === marker) {
        fence = null
      }
      kept.push(line)
      continue
    }

    if (fence) {
      kept.push(line)
      continue
    }

    // Strip top-level ESM import statements outside fenced code blocks
    if (/^\s*import\s+/.test(line)) {
      continue
    }

    // Strip standalone self-closing JSX component lines outside fenced code blocks
    if (/^\s*<[A-Z][A-Za-z0-9.]*\b[^>]*\/>\s*$/.test(line)) {
      continue
    }

    // Remove inline code spans before checking for leftover JSX component tags
    const withoutInlineCode = line.replace(/`[^`]*`/g, '')
    if (/<\/?[A-Z][A-Za-z0-9.]*\b/.test(withoutInlineCode)) {
      throw new Error(`Unsafe or unsupported JSX component in ${filePath}: ${line.trim()}`)
    }

    kept.push(line)
  }

  return kept.join('\n').trim()
}

function normalizeDate(value, filePath) {
  if (!value) {
    throw new Error(`Missing frontmatter date in ${filePath}`)
  }
  const str = value instanceof Date ? value.toISOString().slice(0, 10) : String(value).trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    throw new Error(`Invalid frontmatter date "${str}" in ${filePath}; expected YYYY-MM-DD`)
  }
  return str
}

const files = fs
  .readdirSync(spoke.contentDir)
  .filter((name) => /\.(mdx?|adoc)$/.test(name))
  .sort()

const posts = []
for (const file of files) {
  const filePath = path.join(spoke.contentDir, file)
  const raw = fs.readFileSync(filePath, 'utf8')
  const { data, body } = parseFrontmatter(raw, filePath)
  if (data.draft) continue

  const slug = file.replace(/\.(mdx?|adoc)$/, '')
  const date = normalizeDate(data.date, filePath)
  const cleanBody = file.endsWith('.mdx') ? stripMdx(body, filePath) : body

  posts.push({
    date,
    slug,
    title: data.title,
    format: file.endsWith('.adoc') ? 'adoc' : 'md',
    author: data.author ?? spoke.name,
    description: data.description,
    canonical: `${spoke.base}/blog/${slug}/`,
    body: cleanBody,
  })
}

posts.sort((a, b) => b.date.localeCompare(a.date))

const count = emitNewsml({
  spoke,
  posts,
  outDir: spoke.outDir,
  renderBody: (md) => marked.parse(md, { async: false }),
})

console.log(`Emitted ${count} NewsML-G2 item(s) to ${spoke.outDir}`)

const errors = validateOutput(spoke.outDir)
if (errors.length > 0) {
  for (const err of errors) {
    console.error(`Validation error: ${err}`)
  }
  process.exit(1)
}
