import entries from '../.content/pages.json'
import folders from '../.content/folders.json'

const byKey = new Map(entries.map((p) => [p.key, p]))
const byUrl = new Map(entries.map((p) => [p.url, p]))
const folderIndexes = new Map(
  Object.entries(folders as Record<string, { title?: string; order?: number }>),
)

export function docUrl(key: string) {
  const page = byKey.get(key)
  if (!page) throw Error(`Unknown document: ${key}`)
  return page.url
}

// Area entry URLs can open another document or expand all sidebar groups in that area.
export const rootRoutes = new Map<string, { key?: string; expandAll?: boolean }>([
  ['/brand/', { expandAll: true }],
])

export function documentFor(url: string) {
  const route = rootRoutes.get(url)
  return route?.key ? byKey.get(route.key) : byUrl.get(url)
}

export function expandsAllGroups(url: string) {
  for (const [route, { expandAll }] of rootRoutes)
    if (expandAll && url.startsWith(route)) return true
  return false
}

export function ancestors(url: string) {
  const parts = url.split('/').filter(Boolean)
  return parts
    .slice(0, -1)
    .map((_, i) => byUrl.get('/' + parts.slice(0, i + 1).join('/') + '/'))
    .filter((p) => p !== undefined)
}

type NavSubgroup = { en: string; order: number; links: string[] }
type NavGroup = {
  en: string
  order: number
  links: string[]
  index?: string
  groups?: NavSubgroup[]
}

// The first folder selects the area. Each subdirectory has an optional index.
function area(id: string) {
  const root = byUrl.get(`/${id}/`)!
  const groups = new Map<string, NavGroup>()
  const subgroups = new Map<string, Map<string, NavSubgroup>>()
  for (const page of entries) {
    if (!page.url.startsWith(root.url) || page === root) continue
    const path = page.url.slice(root.url.length, -1)
    const folder = path.split('/')[0]
    const indexPath = `${root.url}${folder}/`
    const index = byUrl.get(indexPath)
    const meta = folderIndexes.get(indexPath) ?? index
    const nested =
      path.includes('/') || page.path.endsWith('/index.mdx') || page.path.endsWith('/index.md')
    const pageGroup = (page as { group?: string }).group
    let en = 'Overview'
    let order = 0
    if (pageGroup) {
      en = pageGroup
      order = page.order
    } else if (nested) {
      en = meta?.title ?? folder.replaceAll('-', ' ')
      order = meta?.order ?? 1000
    }
    const group = groups.get(en) ?? { en, order, links: [] }
    const relative = path === folder ? '' : path.slice(folder.length + 1)
    const subfolder = relative.includes('/') ? relative.split('/')[0] : ''
    if (page === index && nested && (!pageGroup || page.title === en)) {
      if (id === 'marketing') group.index = page.key
      else group.links.unshift(page.key)
    } else if (subfolder) {
      const bySubgroup = subgroups.get(en) ?? new Map<string, NavSubgroup>()
      const subPath = `${root.url}${folder}/${subfolder}/`
      const subMeta = folderIndexes.get(subPath)
      const sub = bySubgroup.get(subfolder) ?? {
        en: subMeta?.title ?? subfolder.replaceAll('-', ' '),
        order: subMeta?.order ?? 1000,
        links: [] as string[],
      }
      sub.links.push(page.key)
      bySubgroup.set(subfolder, sub)
      subgroups.set(en, bySubgroup)
    } else group.links.push(page.key)
    groups.set(en, group)
  }
  for (const [en, group] of groups) {
    const nested = subgroups.get(en)
    if (nested) group.groups = [...nested.values()].sort((a, b) => a.order - b.order)
  }
  return {
    id,
    url: root.url,
    en: root.title,
    description: root.description,
    groups: [...groups.values()].sort((a, b) => a.order - b.order),
  }
}

export const domains = ['brand', 'marketing', 'product'].map(area)
export const resources = area('resources')
const areas = [...domains, resources]

export function domainFor(key: string) {
  const url = docUrl(key)
  return areas.find((d) => url.startsWith(d.url))!
}

// Only the former home and /docs/ entry points interpret a hash as a page.
const oldGroups = new Map(
  Object.entries({
    overview: '/',
    start: '/resources/',
    'brand-system': '/brand/',
    'brand-ui': '/marketing/',
    components: '/product/',
    foundations: '/product/foundations/',
    objects: '/product/objects/',
    workflows: '/product/patterns/',
    patterns: '/product/templates/',
    content: '/product/content/',
    resources: '/resources/',
  }),
)

const legacyAliases = new Map([
  ['introduction', 'brand-introduction'],
  ['brand-culture', 'brand-values'],
  ['brand-visual', 'brand-colors'],
  ['spacing', 'design-tokens'],
  ['radius', 'design-tokens'],
  ['brand-layout', 'design-tokens'],
  ['icons', 'brand-icons'],
  ['interaction', 'accessibility'],
])

export function legacyUrl(raw: string, preferred?: string | null) {
  const parts = raw.split('/')
  const key = parts.length === 2 && oldGroups.has(parts[0]) ? parts[1] : raw
  const url = byKey.get(legacyAliases.get(key) ?? key)?.url ?? oldGroups.get(key)
  if (url && (parts.length === 2 ? parts[0] : preferred) === 'brand-ui') {
    const marketing = url.replace(/^\/product\//, '/marketing/')
    if (byUrl.has(marketing)) return marketing
  }
  return url
}
