import { expect, test } from '@playwright/test'
import pages from '../apps/docs/.content/pages.json' with { type: 'json' }
import legacy from '../apps/docs/legacy.json' with { type: 'json' }
import { legacyUrl } from '../apps/docs/app/navigation'

test('ui.context: domain-specific foundations survive reload and history', async ({ page }) => {
  await page.goto('/')
  const areas = page.locator('header .domains')
  await expect(areas.getByRole('link')).toHaveText(['Brand', 'Marketing UI', 'Product UI', 'AI'])
  await areas.getByText('Marketing UI').press('Enter')
  await expect(page).toHaveURL(/\/marketing\/get-started\/$/)
  await expect(page.locator('.doc > h1')).toHaveText(
    pages.find((page) => page.url === '/marketing/get-started/')!.title,
  )
  await page.locator('aside').getByRole('button', { name: 'Toggle Foundations' }).click()
  await page.locator('aside').getByText('Colors', { exact: true }).click()
  await expect(page).toHaveURL(/\/marketing\/foundations\/colors\/$/)
  await page.reload()
  await expect(areas.locator('[aria-current]')).toHaveText('Marketing UI')
  await expect(page.locator('aside [aria-current="page"]')).toHaveText('Colors')
  await areas.getByText('Product UI').click()
  await page.waitForURL('/product/', { waitUntil: 'load' })
  await expect(areas.locator('[aria-current]')).toHaveText('Product UI')
  await page.goBack()
  await expect(page).toHaveURL('/marketing/foundations/colors/')
  await expect(areas.locator('[aria-current]')).toHaveText('Marketing UI')
  await expect(page.locator('aside [aria-current="page"]')).toHaveText('Colors')
  await page.goto('/product/')
  await page.locator('aside').getByRole('button', { name: 'Foundations' }).click()
  await page.locator('aside').getByText('Colors', { exact: true }).click()
  await expect(page).toHaveURL(/\/product\/foundations\/colors\/$/)
  await expect(areas.locator('[aria-current]')).toHaveText('Product UI')
  await expect(page.locator('.doc-meta a')).toHaveAttribute(
    'href',
    /\/product\/foundations\/colors\.mdx$/,
  )
})

test('header Resources menu and single-row footer expose contribute links', async ({ page }) => {
  await page.goto('/')
  const areas = page.locator('header .domains')
  const trigger = areas.getByRole('button', { name: 'Resources' })
  await trigger.click()
  const menu = page.getByRole('menu', { name: 'Resources' })
  await expect(menu.getByRole('menuitem')).toHaveText([
    'Registry',
    'Agent skills',
    'Product UI or Marketing UI?',
    'Changelog',
    'Storybook',
  ])
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await menu.getByRole('menuitem', { name: 'Registry' }).click()
  await expect(page).toHaveURL(/\/resources\/registry\/$/)
  await expect(trigger).toHaveAttribute('aria-current', 'true')
  const sidebar = page.locator('aside')
  await expect(sidebar.getByRole('button', { name: 'Overview' })).toHaveCount(0)
  await expect(sidebar.locator('section a')).toHaveText([
    'Registry',
    'Agent skills',
    'Product UI or Marketing UI?',
    'Changelog',
    'Storybook',
  ])
  const footer = page.locator('.site-footer')
  await expect(footer.locator('.footer-nav')).toHaveCount(0)
  await expect(footer.locator('.footer-contribute a')).toHaveText([
    'Contributing',
    'Report an issue',
    'Consumer feedback',
    'License',
  ])
})

test('area sidebars link to their full-page demos', async ({ page }) => {
  await page.goto('/marketing/get-started/')
  const marketing = page.locator('aside')
  const demos = marketing.getByRole('link', { name: 'Demos' })
  await expect(demos).toHaveAttribute('href', '/marketing/get-started/demos/')
  await demos.click()
  await expect(page).toHaveURL(/\/marketing\/get-started\/demos\/$/)
  const card = page.locator('.demo-card')
  const landing = card.getByRole('link', { name: 'Landing page demo' })
  await expect(landing).toHaveAttribute('href', '/landing/')
  await expect(card.locator('img')).toHaveAttribute('src', '/demos/landing-page.png')
  await expect(card.locator('img')).toBeVisible()
  await expect(card).not.toContainText('Open demo')
  expect((await page.request.get('/demos/landing-page.png')).ok()).toBe(true)
  await landing.click()
  await expect(page).toHaveURL(/\/landing\/$/)
  await page.goto('/product/')
  const product = page.locator('aside')
  await product.getByRole('button', { name: 'Templates', exact: true }).click()
  const consoleLink = product.getByRole('link', { name: 'Application console demo' })
  await expect(consoleLink).toHaveAttribute('href', '/applications/')
  await consoleLink.click()
  await expect(page).toHaveURL(/\/applications\/$/)
})

test('old article paths and home hashes redirect to canonical pages', async ({ page, request }) => {
  for (const [section, keys] of Object.entries(legacy)) {
    for (const key of keys) {
      const url = legacyUrl(key)!
      const response = await request.get(`/docs/${section}/${key}/`)
      expect(response.ok(), key).toBe(true)
      expect(await response.text(), key).toContain(`href="${url}"`)
    }
  }
  for (const [old, target] of [
    ['/#brand-system', '/brand/'],
    ['/#brand', '/brand/assets/logo/'],
    ['/#brand-ui', '/marketing/get-started/'],
    ['/#components', '/product/'],
    ['/#brand-ui/colors', '/marketing/foundations/colors/'],
    ['/docs/foundations/colors/?area=brand-ui', '/marketing/foundations/colors/'],
    [
      '/product/foundations/tokens/?source=docs#adjust-density',
      '/brand/primitives/tokens/?source=docs#adjust-density',
    ],
    ['/product/foundations/spacing/?source=docs', '/brand/primitives/tokens/?source=docs#spacing'],
    ['/product/foundations/accessibility/', '/brand/primitives/accessibility/'],
    ['/product/foundations/interaction/', '/brand/primitives/accessibility/'],
    ['/brand/guidelines/interaction/', '/brand/primitives/accessibility/'],
    ['/brand/guidelines/introduction/', '/brand/primitives/introduction/'],
    ['/brand/guidelines/layout/', '/brand/primitives/tokens/#choosing-page-density'],
    ['/docs/components/button/#usage', '/product/components/button/#usage'],
    ['/#button', '/product/components/button/'],
    ['/resources/reference-pages/', '/resources/ui-contexts/'],
    ['/marketing/templates/landing-page/', '/landing/'],
  ]) {
    await page.goto(old)
    await expect(page).toHaveURL(target)
  }
})

test('Each article has an independent HTML export and title', async ({ request }) => {
  const urls = new Set(pages.map((page) => page.url))
  expect(urls.size).toBe(pages.length)
  for (const page of pages) {
    expect(page.url).toBe('/' + page.path.replace(/\.mdx?$/, '').replace(/\/index$/, '') + '/')
    const response = await request.get(page.url)
    expect(response.ok(), page.url).toBe(true)
    const html = await response.text()
    expect(html, page.url).toContain(`<title>${page.title.replaceAll('&', '&amp;')} · Deckplane</title>`)
    expect(html, page.url).toContain('<article class="doc">')
    expect(html).toContain(`href="https://design.websoft9.com${page.url}"`)
    expect(html).toContain(`href="https://github.com/Websoft9/deckplane/edit/main/docs/${page.path}"`)
    for (const [, href] of html.matchAll(/<a\b[^>]* href="([^"]+)"/g)) {
      expect(href, page.url).not.toMatch(/^\/(?:#|docs\/)|[?&]area=/)
      if (/^\/(ai|brand|marketing|product|resources)\//.test(href))
        expect(urls.has(href.split('#')[0]), `${page.url} → ${href}`).toBe(true)
    }
  }
})
test('Folder index documents with render false keep metadata without an Overview route', async ({
  request,
}) => {
  for (const url of ['/brand/primitives/', '/brand/editorial/', '/brand/assets/']) {
    expect(pages.some((page) => page.url === url)).toBe(false)
    expect((await request.get(url)).status()).toBe(404)
  }
})

test('llms.txt is published at the site root for agents', async ({ request }) => {
  const response = await request.get('/llms.txt')
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('text/plain')
  const text = await response.text()
  expect(text).toContain('# Websoft9 Design System')
  expect(text).toContain('https://design.websoft9.com/product/patterns/deployment/')
  expect(text).toContain('https://design.websoft9.com/r/button.json')
  expect(text).toContain('https://design.websoft9.com/registry.json')
})

test('Markdown search, sticky headings and legacy links', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto('/product/installation/')
  const menu = page.getByRole('navigation', { name: 'On this page' })
  const buttons = menu.getByRole('link')
  await expect(buttons.first()).toHaveAttribute('aria-current', 'location')
  const top = await menu.evaluate((el) => el.getBoundingClientRect().top)
  await buttons.nth(1).press('Enter')
  await expect(page).toHaveURL(/\/product\/installation\/#2-load-styles$/)
  await expect(buttons.nth(1)).toHaveAttribute('aria-current', 'location')
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await expect(buttons.last()).toHaveAttribute('aria-current', 'location')
  expect(await menu.evaluate((el) => el.getBoundingClientRect().top)).toBe(top)
  await page.keyboard.press('Control+k')
  await page.getByRole('textbox').fill('Industrial precision, digital simplicity')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/brand/primitives/introduction/')
  await expect(page.locator('.doc')).toContainText('Industrial precision, digital simplicity')
  await page.goto('/?translation=zh#introduction')
  await expect(page).toHaveURL('/brand/primitives/introduction/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.doc')).toContainText('Industrial precision, digital simplicity')
})

test('Markdown pages show the last updated date and source edit link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto('/docs/start/installation/?translation=zh')
  await expect(page).toHaveURL('/product/installation/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  const article = page.locator('article.doc')
  const meta = article.locator('.doc-meta')
  await expect(meta).toContainText('Last updated at')
  await expect(meta.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/)
  await expect(meta.getByRole('link', { name: 'Edit on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Websoft9/deckplane/edit/main/docs/product/installation.mdx',
  )
  const tocWidth = await page
    .getByRole('navigation', { name: 'On this page' })
    .evaluate((el) => el.getBoundingClientRect().width)
  expect(tocWidth).toBeGreaterThanOrEqual(240)
})
