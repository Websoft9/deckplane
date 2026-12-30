import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, existsSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { registryItems } from './registry.mjs'
import palette from '../docs/brand/assets/palette.json' with { type: 'json' }
import base from '../docs/brand/primitives/base.json' with { type: 'json' }
import { buildContent } from '../apps/docs/content.mjs'
await buildContent()
const write = (file, text) => writeFileSync(file, text + '\n')
const json = (file, obj) => write(file, JSON.stringify(obj, null, 2))
const read = (p) => readFileSync(p, 'utf8')
const dim = (d) => d.value + d.unit
const lines = (obj, fn) =>
  Object.entries(obj)
    .map(([k, v]) => fn(k, v))
    .join('\n')
const vars = (group, obj) => lines(obj, (k, v) => `  --w9-${group}-${k}: ${v};`)
const { context, ...shared } = base
// Reset every context-sensitive token at each boundary, including nested documentation.
const defaults = {}
for (const overrides of Object.values(context)) {
  for (const [group, tokens] of Object.entries(overrides)) {
    defaults[group] ??= { $type: shared[group].$type }
    for (const key of Object.keys(tokens)) {
      if (!shared[group][key]) throw Error(`Missing shared token: ${group}.${key}`)
      defaults[group][key] = shared[group][key]
    }
  }
}
const modes = Object.fromEntries(
  Object.entries(context).map(([name, overrides]) => [
    name,
    Object.fromEntries(
      Object.entries(defaults).map(([group, tokens]) => [group, { ...tokens, ...overrides[group] }]),
    ),
  ]),
)
const css = (groups) =>
  lines(groups, (group, obj) =>
    lines(obj, (key, token) => {
      if (key === '$type') return ''
      const v = token.$value
      const value =
        typeof v === 'number'
          ? v
          : Array.isArray(v)
            ? v.join(', ')
            : v.color
              ? [v.offsetX, v.offsetY, v.blur, v.spread].map(dim).join(' ') +
                ` rgb(${v.color.components.map((x) => x * 255).join(' ')} / ${v.color.alpha})`
              : dim(v)
      return `  --w9-${group}-${key}: ${value};`
    }),
  )
const colors = Object.fromEntries(
  Object.entries(palette).map(([group, obj]) => [
    group,
    {
      $type: 'color',
      ...Object.fromEntries(
        Object.entries(obj).map(([k, hex]) => [
          k,
          {
            $value: {
              colorSpace: 'srgb',
              components: hex
                .slice(1)
                .match(/../g)
                .map((c) => parseInt(c, 16) / 255),
              hex,
            },
          },
        ]),
      ),
    },
  ]),
)
json('packages/tokens/design.json', { ...shared, context: modes, ...colors })
write(
  'packages/tokens/tokens.css',
  `:root {\n${css(shared)}\n${vars('blue', palette.blue)}\n}\n:root, [data-theme="light"] {\n${vars('color', palette.light)}\n}\n[data-theme="dark"] {\n${vars('color', palette.dark)}\n}\n${lines(modes, (name, groups) => `[data-w9="${name}"] {\n${css(groups)}\n}`)}`,
)
write(
  'packages/styles/tailwind.css',
  `@theme inline {\n${lines(palette.light, (k) => `  --color-w9-${k}: var(--w9-color-${k});`)}\n${lines({ radius: 'radius', text: 'text', space: 'spacing', size: 'spacing', leading: 'leading', font: 'font', shadow: 'shadow' }, (group, name) => lines(base[group], (k) => (k === '$type' ? '' : `  --${name}-w9-${k}: var(--w9-${group}-${k});`)))}\n}`,
)
const pub = 'apps/docs/public'
rmSync(`${pub}/r`, { recursive: true, force: true })
mkdirSync(pub + '/r', { recursive: true })
// The old download may still exist in checkouts built before the Markdown migration.
rmSync(`${pub}/design-rules.json`, { force: true })
// Keep Storybook iframe.html query parameters intact in the local static server.
copyFileSync('scripts/serve.json', `${pub}/serve.json`)
// Tracked source assets are copied into the generated public directory.
if (existsSync('apps/docs/assets')) cpSync('apps/docs/assets', pub, { recursive: true })
const catalogs = {}
const catalogData = {}
for (const [name, directory] of Object.entries({
  'component-catalog': 'components',
  'object-catalog': 'objects',
  'pattern-catalog': 'patterns',
})) {
  const file = `${name}.json`
  const source = `docs/product/${directory}/${file}`
  const data = JSON.parse(read(source))
  json(`${pub}/${file}`, data)
  catalogs[name] = { file, version: data.version }
  catalogData[name] = data
}
const skills = ['design', 'accessibility', 'marketing', 'dashboard', 'icons'].map((skill) => {
  const file = `websoft9-${skill}.md`
  copyFileSync(`.agents/skills/websoft9-${skill}/SKILL.md`, `${pub}/${file}`)
  return file
})
const iconSource = 'docs/brand/assets/icons'
const iconFiles = readdirSync(iconSource).filter((file) => file.endsWith('.svg')).sort()
mkdirSync(`${pub}/icons`, { recursive: true })
const domainIcons = iconFiles.map((file) => {
  copyFileSync(`${iconSource}/${file}`, `${pub}/icons/${file}`)
  return { id: file.replace(/\.svg$/, ''), file, svg: read(`${iconSource}/${file}`).trim() }
})
json('apps/docs/.content/domain-icons.json', domainIcons)
const elementSource = 'docs/brand/assets/elements'
const elementFiles = readdirSync(elementSource).filter((file) => file.endsWith('.svg')).sort()
mkdirSync(`${pub}/elements`, { recursive: true })
const brandElements = elementFiles.map((file) => {
  copyFileSync(`${elementSource}/${file}`, `${pub}/elements/${file}`)
  return { id: file.replace(/\.svg$/, ''), file, svg: read(`${elementSource}/${file}`).trim() }
})
json('apps/docs/.content/brand-elements.json', brandElements)
const diagramSource = 'docs/brand/assets/diagrams'
const diagramFiles = readdirSync(diagramSource).filter((file) => file.endsWith('.svg')).sort()
mkdirSync(`${pub}/diagrams`, { recursive: true })
const brandDiagrams = diagramFiles.map((file) => {
  copyFileSync(`${diagramSource}/${file}`, `${pub}/diagrams/${file}`)
  return { id: file.replace(/\.svg$/, ''), file, svg: read(`${diagramSource}/${file}`).trim() }
})
json('apps/docs/.content/brand-diagrams.json', brandDiagrams)
const logo = read('packages/brand/websoft9.svg')
const symbol = logo
  .slice(logo.indexOf('<linearGradient'), logo.lastIndexOf('</svg>'))
  .trim()
const symbolGradient = symbol.slice(0, symbol.indexOf('<path'))
const symbolPath = /<path\b[^>]*\/>/.exec(symbol)?.[0]
if (!symbolPath) throw Error('Missing Websoft9 mark path')
write(
  'packages/brand/mark.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" shape-rendering="geometricPrecision">${symbolGradient}<g transform="translate(5 0)">${symbolPath}</g></svg>`,
)
for (const file of [
  'brand/mark.svg',
  'brand/websoft9.svg',
  'brand/websoft9-zh.svg',
  'tokens/tokens.css',
  'tokens/design.json',
])
  copyFileSync('packages/' + file, pub + '/' + file.split('/')[1])
const localizedLogo = read('packages/brand/websoft9-zh.svg')
const localizedTones = { black: '#10182d', white: '#ffffff' }
for (const [tone, fill] of Object.entries(localizedTones)) {
  const svg = localizedLogo
    .replace(/<linearGradient\b[\s\S]*?<\/linearGradient>/, '')
    .replace(/ fill="url\(#[^"]+\)"/, '')
    .replace('<svg ', `<svg fill="${fill}" `)
  write(`${pub}/websoft9-zh-${tone}.svg`, svg.trimEnd())
}
const markPath = /<path\b[^>]*\/>/.exec(read('packages/brand/mark.svg'))?.[0]
if (!markPath) throw Error('Missing Websoft9 mark path')
const markVariants = [
  { file: 'mark-black.svg', fill: '#10182d', title: 'Black Websoft9 symbol' },
  { file: 'mark-white.svg', fill: '#ffffff', title: 'White Websoft9 symbol' },
  ...['300', '500', '600', '800', '950'].map((step) => ({
    file: `mark-blue-${step}.svg`,
    fill: palette.blue[step],
    title: `Websoft9 symbol in Blue ${step}`,
  })),
]
for (const { file, fill, title } of markVariants) {
  const path = markPath.replace(/\bfill="[^"]*"/, `fill="${fill}"`)
  const svg = `<?xml version="1.0" encoding="utf-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" role="img" aria-label="${title}" viewBox="0 0 128 128" width="128" height="128"><title>${title}</title><g transform="translate(5 0)">${path}</g></svg>`
  write(`packages/brand/${file}`, svg)
  write(`${pub}/${file}`, svg)
}
const socialCoverFile = 'social-cover-en-v1.svg'
const socialCover = read(`docs/brand/assets/templates/${socialCoverFile}`)
  .replace(
    '<!-- official-logo -->',
    logo
      .slice(logo.indexOf('<svg'))
      .replace('width="508" height="128"', 'x="194" y="84" width="214" height="54"'),
  )
  .replace(
    '<!-- folded-stack -->',
    read(`${elementSource}/folded-stack.svg`).replace(
      'viewBox="0 0 640 460"',
      'x="842" y="50" width="554" height="400" viewBox="0 0 640 460"',
    ),
  )
mkdirSync(`${pub}/templates`, { recursive: true })
write(`${pub}/templates/${socialCoverFile}`, socialCover)
json('apps/docs/.content/social-cover.json', { file: socialCoverFile, svg: socialCover })
write(
  `${pub}/theme.css`,
  read('packages/styles/theme.css').replace('@websoft9/tokens/tokens.css', './tokens.css'),
)
for (const pkg of ['ui', 'components', 'brand'])
  execFileSync(
    'pnpm',
    [
      'exec',
      'tsc',
      `packages/${pkg}/index.tsx`,
      '--declaration',
      '--outDir',
      `packages/${pkg}/dist`,
      '--target',
      'ES2022',
      '--module',
      'ESNext',
      '--moduleResolution',
      'Bundler',
      '--jsx',
      'react-jsx',
      '--skipLibCheck',
      '--strict',
    ],
    { stdio: 'inherit' },
  )
const brand = await import('../packages/brand/dist/index.js')
const brandVariants = {
  'websoft9-stacked.svg': createElement(brand.Websoft9LogoStacked, {
    width: 380,
    height: 270,
    title: 'Websoft9',
  }),
  'websoft9-stacked-black.svg': createElement(brand.Websoft9LogoStacked, {
    width: 380,
    height: 270,
    title: 'Websoft9',
    tone: 'black',
  }),
  'websoft9-stacked-white.svg': createElement(brand.Websoft9LogoStacked, {
    width: 380,
    height: 270,
    title: 'Websoft9',
    tone: 'white',
  }),
  'websoft9-wordmark.svg': createElement(brand.Websoft9Wordmark, {
    width: 360,
    height: 66,
    title: 'Websoft9',
  }),
  'websoft9-black.svg': createElement(brand.Websoft9Logo, {
    width: 508,
    height: 128,
    title: 'Websoft9',
    tone: 'black',
  }),
  'websoft9-white.svg': createElement(brand.Websoft9Logo, {
    width: 508,
    height: 128,
    title: 'Websoft9',
    tone: 'white',
  }),
}
for (const [file, element] of Object.entries(brandVariants)) {
  const svg = `<?xml version="1.0" encoding="utf-8"?>\n${renderToStaticMarkup(element)}`
  write(`packages/brand/${file}`, svg)
  write(`${pub}/${file}`, svg)
}
const logoTileColors = [
  {
    slug: 'mark-white-on-blue-600',
    label: 'White Websoft9 symbol',
    color: 'Blue 600',
    background: palette.blue['600'],
    foreground: '#ffffff',
  },
  {
    slug: 'mark-white-on-blue-950',
    label: 'White Websoft9 symbol',
    color: 'Blue 950',
    background: palette.blue['950'],
    foreground: '#ffffff',
  },
  {
    slug: 'mark-black-on-blue-100',
    label: 'Black Websoft9 symbol',
    color: 'Blue 100',
    background: palette.blue['100'],
    foreground: '#10182d',
  },
  {
    slug: 'mark-black-on-blue-200',
    label: 'Black Websoft9 symbol',
    color: 'Blue 200',
    background: palette.blue['200'],
    foreground: '#10182d',
  },
]
const logoTiles = logoTileColors.flatMap(({ slug, label, color, background, foreground }) => [
  {
    file: `${slug}.svg`,
    background,
    foreground,
    radius: 0,
    title: `${label} on ${color}`,
  },
  {
    file: `${slug}-rounded.svg`,
    background,
    foreground,
    radius: 36,
    title: `${label} on ${color}, rounded corners`,
  },
])
for (const { file, background, foreground, radius, title } of logoTiles) {
  const path = markPath.replace(/\bfill="[^"]*"/, `fill="${foreground}"`)
  const corners = radius ? ` rx="${radius}"` : ''
  const svg = `<?xml version="1.0" encoding="utf-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" role="img" aria-label="${title}" viewBox="0 0 160 160" width="160" height="160"><title>${title}</title><rect width="160" height="160"${corners} fill="${background}"/><g transform="translate(43.125 40) scale(0.625)">${path}</g></svg>`
  write(`packages/brand/${file}`, svg)
  write(`${pub}/${file}`, svg)
}
const brandAssets = [
  'mark.svg',
  ...markVariants.map(({ file }) => file),
  'websoft9.svg',
  'websoft9-zh.svg',
  ...Object.keys(localizedTones).map((tone) => `websoft9-zh-${tone}.svg`),
  ...Object.keys(brandVariants),
  ...logoTiles.map(({ file }) => file),
]
const items = ['ui', 'components'].flatMap((pkg) => registryItems(pkg))
json(
  `${pub}/items.json`,
  items.map((item) => item.name),
)
for (const entry of items)
  json(`${pub}/r/${entry.name}.json`, {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    ...entry,
  })
json(`${pub}/registry.json`, {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'websoft9',
  homepage: 'https://design.websoft9.com',
  items,
})

const origin = 'https://design.websoft9.com'
const docs = JSON.parse(read('apps/docs/.content/pages.json'))
const docByKey = new Map(docs.map((page) => [page.key, page]))
const docBySlug = new Map(docs.map((page) => [page.url.split('/').filter(Boolean).at(-1), page]))
const docLink = (label, key) => {
  const page = docByKey.get(key)
  if (!page) throw Error(`Missing llms.txt document: ${key}`)
  return `- [${label}](${origin}${page.url})`
}
const slugify = (name) => name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
const itemNames = new Set(items.map((item) => item.name))
const mainDocs = [
  ['Start here', [
    ['Brand overview', '/brand/'],
    ['Marketing UI', '/marketing/get-started/'],
    ['Product UI', '/product/'],
    ['AI', '/ai/'],
    ['Product UI or Marketing UI?', 'ui-contexts'],
    ['Brand introduction', 'brand-introduction'],
    ['Design values', 'brand-values'],
    ['Design principles', 'design-principles'],
    ['Design tokens', 'design-tokens'],
    ['Accessibility', 'accessibility'],
    ['Product UI installation', 'installation'],
    ['Resources', '/resources/'],
  ]],
  ['Brand', [
    ['Brand voice', 'brand-voice'],
    ['Writing style', 'brand-style'],
    ['Glossary', 'brand-glossary'],
    ['Colors', 'brand-colors'],
    ['Typography', 'brand-typography'],
    ['Internationalization', 'internationalization'],
    ['Logo', 'brand'],
    ['Elements', 'brand-elements'],
    ['Illustrations', 'brand-illustrations'],
    ['Diagrams', 'brand-diagrams'],
    ['Icons', 'brand-icons'],
    ['Motion', 'brand-motion'],
    ['Templates', 'brand-templates'],
    ['Image', 'brand-imagery'],
  ]],
  ['Marketing UI', [
    ['Demos', 'marketing-demos'],
    ['For consumers', '/marketing/get-started/for-consumers/'],
    ['For documentation maintainers', '/marketing/get-started/for-maintainers/'],
    ['Foundations', '/marketing/foundations/'],
    ['Colors', '/marketing/foundations/colors/'],
    ['Typography', '/marketing/foundations/typography/'],
    ['Layout and spacing', '/marketing/foundations/layout/'],
    ['Motion', '/marketing/foundations/motion/'],
    ['Shared controls', '/marketing/components/shared-controls/'],
    ['Components', '/marketing/components/'],
    ['Sections', 'brand-blocks'],
  ]],
  ['Product UI', [
    ['Product UI introduction', 'product-introduction'],
    ['Foundations', '/product/foundations/'],
    ['Colors', 'colors'],
    ['Typography', 'typography'],
    ['Layout and density', 'layout'],
    ['Components', '/product/components/'],
    ['Cloud components', '/product/cloud-components/'],
    ['Data visualization', '/product/data-visualization/'],
    ['Objects', '/product/objects/'],
    ['Object catalog', 'object-catalog'],
    ['Object representations', 'object-views'],
    ['Relationships', 'object-relations'],
    ['State dimensions', 'object-states'],
    ['Component gaps', 'object-gaps'],
    ['Business patterns', '/product/patterns/'],
    ['Templates', '/product/templates/'],
    ['Application console demo', `${origin}/applications/`],
    ['Dashboard', 'dashboard'],
    ['Marketplace', 'marketplace'],
    ['Customer portal', 'customer-portal'],
    ['AI chat', 'ai-chat'],
    ['Documentation template', 'documentation'],
    ['Content', '/product/content/'],
    ['UI writing', 'ui-writing'],
    ['Cloud terminology', 'terminology'],
    ['Product localization', 'product-localization'],
    ['Dates and prices', 'formats'],
  ]],
  ['Resources', [
    ['Registry', 'registry'],
    ['Agent skills', 'skills'],
    ['Changelog', 'changelog'],
    ['Storybook', `${origin}/storybook/`],
  ]],
]
const patternLines = catalogData['pattern-catalog'].patterns.map(
  (pattern) =>
    `- [${pattern.en}](${origin}/product/patterns/${pattern.id}/) — Objects: ${pattern.objects.join(', ')}. Steps: ${pattern.steps.join(' → ')}. Controls: ${pattern.controls.join(', ')}. Recovery: ${pattern.recovery}`,
)
const componentLines = catalogData['component-catalog'].available.map((component) => {
  const slug = slugify(component.name)
  if (!itemNames.has(slug)) throw Error(`Missing registry item for llms.txt: ${component.name}`)
  const page = docBySlug.get(slug)
  const name = page ? `[${component.name}](${origin}${page.url})` : `**${component.name}**`
  return `- ${name} ([API](${origin}/r/${slug}.json)) — ${component.use} Package: \`${component.package}\`.`
})
write(
  `${pub}/llms.txt`,
  [
    '# Websoft9 Design System',
    '',
    '> Deckplane is the shared design system for Websoft9 brand, marketing pages and product UIs.',
    '> Use the linked documentation before generating UI or code. Guidance is English-only; examples use local sample data.',
    '> Verify capabilities and package versions against the target release.',
    '',
    ...mainDocs.flatMap(([heading, links]) => [
      `## ${heading}`,
      ...links.map(([label, key]) =>
        key.startsWith('http') ? `- [${label}](${key})` : docLink(label, key),
      ),
      '',
    ]),
    '## Patterns',
    ...patternLines,
    '',
    '## Components',
    ...componentLines,
    '',
    '## API definitions',
    `- [Registry](${origin}/registry.json) — Installable UI and component source items. Component API links use ${origin}/r/<name>.json.`,
    `- [Component catalog](${origin}/component-catalog.json) — Packages, ownership, providers and usage for all components.`,
    `- [Pattern catalog](${origin}/pattern-catalog.json) — Objects, controls, steps and recovery rules for all patterns.`,
    `- [Object catalog](${origin}/object-catalog.json) — Managed objects, state dimensions and relationships.`,
    `- [Design tokens (DTCG JSON)](${origin}/design.json) — Shared tokens and context modes.`,
    `- [CSS variables](${origin}/tokens.css) — Framework-independent custom properties.`,
    `- [Theme CSS](${origin}/theme.css) — Shared component and layout styles.`,
    `- [Release manifest](${origin}/release-manifest.json) — Package versions, source revision and published assets.`,
  ].join('\n'),
)

const packages = {}
for (const pkg of ['brand', 'components', 'styles', 'tokens', 'ui']) {
  const { name, version } = JSON.parse(read(`packages/${pkg}/package.json`))
  packages[name] = version
}
let source = { commit: null, dirty: null }
try {
  const git = (args) =>
    execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  if (git(['rev-parse', '--show-prefix']) === '') {
    source = {
      commit: git(['rev-parse', 'HEAD']),
      dirty: Boolean(git(['status', '--porcelain', '--untracked-files=normal'])),
    }
  }
} catch {
  // Source archives can build without Git metadata. The release workflow requires a clean commit.
}
json(`${pub}/release-manifest.json`, {
  version: 1,
  source,
  releaseTag: process.env.DECKPLANE_RELEASE_TAG || null,
  packages,
  catalogs,
  assets: [
    'design.json',
    'tokens.css',
    'theme.css',
    ...brandAssets,
    'registry.json',
    'llms.txt',
    ...skills,
    ...iconFiles.map((file) => `icons/${file}`),
    ...elementFiles.map((file) => `elements/${file}`),
    ...diagramFiles.map((file) => `diagrams/${file}`),
    `templates/${socialCoverFile}`,
  ],
})
