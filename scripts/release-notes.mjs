#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const field = '\x1f'
const record = '\x1e'
const bumpOrder = { major: 0, minor: 1, patch: 2 }
const acronyms = new Map([
  ['api', 'API'],
  ['css', 'CSS'],
  ['ci', 'CI'],
  ['e2e', 'E2E'],
  ['html', 'HTML'],
  ['json', 'JSON'],
  ['mdx', 'MDX'],
  ['npm', 'npm'],
  ['rtl', 'RTL'],
  ['seo', 'SEO'],
  ['svg', 'SVG'],
  ['ui', 'UI'],
])
const terms = new Map([
  ['brand', 'Brand'],
  ['deckplane', 'Deckplane'],
  ['marketing', 'Marketing'],
  ['product', 'Product'],
  ['rackit', 'Rackit'],
  ['websoft9', 'Websoft9'],
])
const sectionTitles = {
  fixes: 'Fixes and maintenance',
  project: 'Project-wide changes',
  brand: 'Brand and foundations',
  marketing: 'Marketing UI',
  product: 'Product UI',
  site: 'Documentation and site',
  packages: 'Packages and tooling',
  verification: 'Verification and release tooling',
}
const sectionOrder = [
  'fixes',
  'project',
  'brand',
  'marketing',
  'product',
  'site',
  'packages',
  'verification',
]

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  if (index !== -1 && process.argv[index + 1]) return process.argv[index + 1]
  return fallback
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' })
}

function prettify(segment) {
  return segment
    .split('-')
    .map((part) => acronyms.get(part) ?? part)
    .join(' ')
}

export function humanizeSubject(subject) {
  const words = subject
    .trim()
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase()
      if (acronyms.has(lower)) return acronyms.get(lower)
      if (terms.has(lower)) return terms.get(lower)
      return word
    })
  const text = words.join(' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function parseChangeset(text) {
  const match = /^---\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(text)
  if (!match) return null
  const packages = []
  for (const line of (match[1] ?? '').split(/\r?\n/)) {
    const item = /^\s*['"]?(@?[^:'"\s]+)['"]?\s*:\s*(major|minor|patch)\s*$/.exec(line)
    if (item) packages.push({ name: item[1], bump: item[2] })
  }
  const body = match[2].trim()
  if (!body) return null
  return { packages, body }
}

function add(group, category, detail) {
  const entry = group.get(category) ?? new Map()
  entry.set(detail, (entry.get(detail) ?? 0) + 1)
  group.set(category, entry)
}

export function analyzeFiles(files) {
  const group = new Map()
  for (const file of files) {
    const path = typeof file === 'string' ? file : file.path
    if (path.startsWith('.changeset/')) continue
    if (path.startsWith('docs/brand/')) {
      const folder = path.split('/')[2]
      const detail =
        folder === 'primitives'
          ? 'Brand primitives'
          : folder === 'editorial'
            ? 'Brand editorial guidance'
            : folder === 'assets'
              ? 'Brand assets'
              : 'Brand overview'
      add(group, 'brand', detail)
    } else if (path.startsWith('docs/marketing/')) {
      const folder = path.split('/')[2]
      add(
        group,
        'marketing',
        folder && folder !== 'index.mdx' ? `Marketing UI ${prettify(folder)}` : 'Marketing UI overview',
      )
    } else if (path.startsWith('docs/product/')) {
      const folder = path.split('/')[2]
      add(
        group,
        'product',
        folder && folder !== 'index.mdx' ? `Product UI ${prettify(folder)}` : 'Product UI overview',
      )
    } else if (path.startsWith('docs/resources/')) {
      add(
        group,
        'site',
        path.endsWith('/changelog.mdx') ? 'Resources changelog' : 'Resources documentation',
      )
    } else if (path.startsWith('apps/docs/')) {
      const base = path.split('/').pop() ?? path
      if (
        /^(Marketing|Section|Hero).*\.(?:tsx|css)$/.test(base) ||
        base.includes('marketing-component-samples')
      )
        add(group, 'marketing', 'Marketing UI examples')
      else if (/^Brand.*\.(?:tsx|css)$/.test(base)) add(group, 'brand', 'Brand examples')
      else if (base === 'navigation.ts' || base.endsWith('/navigation.ts'))
        add(group, 'site', 'Site navigation')
      else if (base === 'content.mjs') add(group, 'site', 'Content build')
      else if (base === 'redirects.json') add(group, 'site', 'Legacy redirects')
      else if (path.endsWith('.css')) add(group, 'site', 'Site styling')
      else add(group, 'site', 'Documentation site')
    } else if (path.startsWith('apps/storybook/')) add(group, 'site', 'Storybook stories')
    else if (path.startsWith('packages/')) {
      const name = path.split('/')[1]
      add(group, 'packages', `@websoft9/${name}`)
    } else if (path.startsWith('tests/')) add(group, 'verification', 'Automated tests')
    else if (path.startsWith('.github/workflows/'))
      add(group, 'verification', 'Release and verification workflows')
    else if (path.startsWith('.github/')) add(group, 'verification', 'Project templates')
    else if (path.startsWith('scripts/')) add(group, 'verification', 'Build and release scripts')
    else if (path.startsWith('specs/'))
      add(group, 'verification', 'Architecture and governance guidance')
    else if (path === 'pnpm-lock.yaml') add(group, 'packages', 'Workspace dependencies')
    else if (/^(README|AGENTS)\.md$|^Makefile$|^wrangler\.jsonc$|^config\/|^examples\//.test(path))
      add(group, 'verification', 'Project configuration and examples')
  }
  const categories = [...group.entries()].map(([category, details]) => {
    const entries = [...details.entries()].sort((a, b) => b[1] - a[1])
    return {
      category,
      total: entries.reduce((sum, [, count]) => sum + count, 0),
      details: entries.map(([detail]) => detail),
    }
  })
  categories.sort((a, b) => b.total - a.total)
  return categories
}

export function classifyCommit(commit) {
  if (/^(?:fix|hotfix|bugfix|revert)\b/i.test(commit.subject)) return 'fixes'
  const categories = analyzeFiles(commit.files)
  if (/^(?:rename|rebrand|migrate)\b/i.test(commit.subject) && categories.length >= 2) return 'project'
  const keyword = /marketing/i.test(commit.subject)
    ? 'marketing'
    : /brand/i.test(commit.subject)
      ? 'brand'
      : /product/i.test(commit.subject)
        ? 'product'
        : ''
  if (keyword) return keyword
  const total = categories.reduce((sum, entry) => sum + entry.total, 0)
  if (categories.length >= 4 && (categories[0]?.total ?? 0) < total / 2) return 'project'
  return categories[0]?.category ?? 'site'
}

function joinList(items) {
  if (items.length <= 1) return items.join('')
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
}

function lowerFirst(text) {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

function commitBullet(commit, repo, server) {
  const categories = analyzeFiles(commit.files)
  const details = categories.flatMap((entry) => entry.details).slice(0, 6)
  const summary = details.length ? ` — ${joinList(details.map(lowerFirst))}` : ''
  const reference = repo
    ? `([${commit.short}](${server}/${repo}/commit/${commit.sha}))`
    : `(\`${commit.short}\`)`
  const body = commit.body.trim()
  const context = body ? ` ${body.replace(/\s+/g, ' ')}` : ''
  return `- **${humanizeSubject(commit.subject)}**${summary}.${context} ${reference}`
}

export function renderReleaseNotes({
  tag,
  previousTag,
  commits,
  changesets,
  packages,
  source,
  run,
  repo,
  server,
  notes,
}) {
  const lines = []
  if (notes?.trim()) lines.push(notes.trim(), '')
  const commitText = `${commits.length} commit${commits.length === 1 ? '' : 's'}`
  const changesetText = changesets.length
    ? ` and ${changesets.length} changeset${changesets.length === 1 ? '' : 's'}`
    : ''
  lines.push('## Summary', '')
  const since = previousTag ? ` since \`${previousTag}\`` : ''
  const areas = [...new Set(commits.map(classifyCommit))]
    .map((category) => sectionTitles[category] ?? category)
    .slice(0, 5)
  const areaText = areas.length ? `, covering ${areas.map(lowerFirst).join(', ')}` : ''
  lines.push(
    `This release includes ${commitText}${since}${changesetText}${areaText}. Changes are grouped below by package contract and product area.`,
    '',
  )

  const packageChangesets = changesets
    .filter((changeset) => changeset.packages.length)
    .sort((a, b) => {
      const aBump = Math.min(...a.packages.map((entry) => bumpOrder[entry.bump]))
      const bBump = Math.min(...b.packages.map((entry) => bumpOrder[entry.bump]))
      return aBump - bBump || a.file.localeCompare(b.file)
    })
  if (packageChangesets.length) {
    lines.push('## Packages and contracts', '')
    for (const changeset of packageChangesets) {
      lines.push(
        `### ${changeset.packages.map((entry) => `\`${entry.name}\` (${entry.bump})`).join(', ')}`,
        '',
        changeset.body,
        '',
      )
    }
  }

  const guidance = changesets.filter((changeset) => !changeset.packages.length)
  if (guidance.length) {
    lines.push('## Guidance changes', '')
    for (const changeset of guidance) lines.push(`- ${changeset.body}`, '')
  }

  const grouped = new Map()
  for (const commit of commits) {
    const category = classifyCommit(commit)
    const list = grouped.get(category) ?? []
    list.push(commit)
    grouped.set(category, list)
  }
  for (const category of sectionOrder) {
    const list = grouped.get(category)
    if (!list?.length) continue
    lines.push(`## ${sectionTitles[category]}`, '')
    for (const commit of list) lines.push(commitBullet(commit, repo, server))
    lines.push('')
  }

  lines.push('## Release details', '')
  if (source) {
    const sourceLink = repo ? `[\`${source}\`](${server}/${repo}/tree/${source})` : `\`${source}\``
    lines.push(`- Source: ${sourceLink}`)
  }
  if (run && repo) lines.push(`- Verified build: [workflow run](${server}/${repo}/actions/runs/${run})`)
  if (previousTag && repo)
    lines.push(
      `- Compare: [\`${previousTag}...${tag}\`](${server}/${repo}/compare/${previousTag}...${tag})`,
    )
  if (packages?.length) {
    lines.push('', 'Workspace package versions (see npm for publication status):', '')
    for (const [name, version] of packages) lines.push(`- \`${name}\` \`${version}\``)
  }
  return (
    lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  )
}

function repositoryFromRemote() {
  try {
    const remote = git('remote', 'get-url', 'origin').trim()
    const match = /github\.com[:/]([^/]+\/[^/.]+)(?:\.git)?$/.exec(remote)
    return match?.[1] ?? ''
  } catch {
    return ''
  }
}

function resolvePreviousTag(current) {
  const tags = git('tag', '--merged', 'HEAD', '--sort=-v:refname', '--list', 'v*')
    .split('\n')
    .map((tag) => tag.trim())
    .filter(Boolean)
  return tags.find((tag) => tag !== current) ?? ''
}

function readCommits(range) {
  const raw = git(
    'log',
    '--no-merges',
    '--reverse',
    `--format=%H${field}%h${field}%s${field}%b${record}`,
    range,
  )
  return raw
    .split(record)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [sha, short, subject, ...body] = entry.split(field)
      const status = git(
        'diff-tree',
        '--no-commit-id',
        '--name-status',
        '--no-renames',
        '-r',
        '--root',
        '-z',
        sha,
      ).split('\0')
      const files = []
      for (let index = 0; index + 1 < status.length; index += 2) {
        if (!status[index]) continue
        files.push({ status: status[index], path: status[index + 1] })
      }
      return { sha, short, subject, body: body.join(field).trim(), files }
    })
}

function readChangesets(commits) {
  const paths = new Set()
  for (const commit of commits)
    for (const file of commit.files)
      if (/^\.changeset\/.+\.md$/.test(file.path) && file.status !== 'D') paths.add(file.path)
  return [...paths]
    .sort()
    .map((file) => {
      let text
      try {
        text = git('show', `HEAD:${file}`)
      } catch {
        return null
      }
      const parsed = parseChangeset(text)
      return parsed ? { ...parsed, file } : null
    })
    .filter(Boolean)
}

function readPackages(manifestPath) {
  if (manifestPath && existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
      if (manifest.packages) return Object.entries(manifest.packages).sort()
    } catch {
      // Fall back to workspace package manifests.
    }
  }
  const names = ['brand', 'components', 'styles', 'tokens', 'ui']
  return names
    .map((name) => {
      try {
        const manifest = JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8'))
        return [manifest.name, manifest.version]
      } catch {
        return null
      }
    })
    .filter(Boolean)
    .sort((a, b) => a[0].localeCompare(b[0]))
}

export function buildReleaseNotes(argv = process.argv.slice(2)) {
  const previousIndex = argv.indexOf('--previous-tag')
  const previousArg = previousIndex !== -1 ? argv[previousIndex + 1] : undefined
  const tag = arg('tag', process.env.DECKPLANE_RELEASE_TAG ?? 'HEAD')
  const previousTag = previousArg ?? (process.env.RELEASE_PREVIOUS_TAG || resolvePreviousTag(tag))
  const range = previousTag ? `${previousTag}..HEAD` : 'HEAD'
  const commits = readCommits(range)
  const changesets = readChangesets(commits)
  const repo = arg('repo', process.env.GITHUB_REPOSITORY ?? repositoryFromRemote())
  const server = arg('server', process.env.GITHUB_SERVER_URL ?? 'https://github.com')
  const notes = arg('notes', process.env.RELEASE_NOTES ?? '')
  const source = arg('source', process.env.GITHUB_SHA ?? '')
  const run = arg('run', process.env.GITHUB_RUN_ID ?? '')
  return renderReleaseNotes({
    tag,
    previousTag,
    commits,
    changesets,
    packages: readPackages(arg('manifest', 'apps/docs/out/release-manifest.json')),
    source,
    run,
    repo,
    server,
    notes,
  })
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = arg('output', '')
  const notes = buildReleaseNotes()
  if (output) writeFileSync(output, notes)
  else process.stdout.write(notes)
}
