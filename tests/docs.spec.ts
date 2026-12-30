import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { buffer, text } from 'node:stream/consumers'
import shared from '../apps/docs/.content/shared.json' with { type: 'json' }
import { ai, domains, domainFor, resources, docUrl } from '../apps/docs/app/navigation'
import entries from '../apps/docs/.content/pages.json' with { type: 'json' }

const { positioning } = shared
async function revealNavLink(page: Page, key: string) {
  const domain = domainFor(key)
  const area = page.locator(`header .domains a[href="${domain.url}"]`)
  if (domain === resources || domain === ai) {
    if (!new URL(page.url()).pathname.startsWith(domain.url)) await page.goto(domain.url)
  } else {
    if (!(await area.getAttribute('aria-current'))) await area.click()
    await expect(area).toHaveAttribute('aria-current', 'true')
  }
  if (domain !== resources && domain !== ai && key !== domain.url) {
    const group = domain.groups.find(
      (g) =>
        g.index === key ||
        g.links.includes(key) ||
        g.groups?.some((sub) => sub.links.includes(key)),
    )!
    const groupIndex = domain.groups.indexOf(group)
    const button = page.locator('aside nav .nav-group-toggle').nth(groupIndex)
    if ((await button.getAttribute('aria-expanded')) === 'false') await button.click()
    const sub = group.groups?.find((sub) => sub.links.includes(key))
    if (sub) {
      const subButton = page
        .locator('aside nav section.nav-group')
        .nth(groupIndex)
        .locator('.nav-subgroup-toggle')
        .filter({ hasText: sub.en })
      if ((await subButton.getAttribute('aria-expanded')) === 'false') await subButton.click()
    }
  }
  if (domain === ai) return page.locator(`header .domains a[href="${docUrl(key)}"]`)
  return key === domain.url
    ? page.locator(`aside .area-title[href="${docUrl(key)}"]`)
    : page.locator(`aside section a[href="${docUrl(key)}"]`)
}
test('design.philosophy and design.principles: keep the hero and principle examples', async ({
  page,
}) => {
  await page.goto('/brand/primitives/introduction/')
  await expect(page.locator('.industrial-hero')).toContainText('Industrial minimalism')
  await page.goto('/brand/primitives/principles/')
  await expect(page.locator('.doc').getByRole('heading', { level: 2 })).toHaveCount(10)
  await expect(page.locator('.principle-examples')).toHaveCount(10)
  await expect(page.locator('.principle-case[data-kind="good"]')).toHaveCount(10)
  await expect(page.locator('.principle-case[data-kind="bad"]')).toHaveCount(10)
})
test('brand.voice: agents and readers can open the same guidance', async ({ page }) => {
  await page.goto('/resources/skills/')
  const response = await page.request.get('/websoft9-design.md')
  expect(response.ok()).toBe(true)
  const voice = docUrl('brand-voice')
  expect(await response.text()).toContain(voice)
  await page.goto(voice)
  await expect(page.getByRole('heading', { name: 'Check a draft' })).toBeVisible()
  await expect(page.locator('main table')).toHaveCount(2)
  await expect(page.getByRole('heading', { name: 'Writing or reviewing Websoft9 copy in any channel' })).toHaveCount(0)
  expect((await page.request.get('/design-rules.json')).status()).toBe(404)

  await page.setViewportSize({ width: 390, height: 900 })
  const { violations } = await new AxeBuilder({ page }).include('main').withRules(['scrollable-region-focusable']).analyze()
  expect(violations).toEqual([])
})
test('governance.release: Changelog links to the build manifest', async ({ page }) => {
  await page.goto('/resources/changelog/')
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 900 })
    for (const theme of ['light', 'dark']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      const link = page.getByRole('link', { name: 'Build manifest (JSON)', exact: true })
      await expect(link).toHaveAttribute('href', '/release-manifest.json')
      await link.focus()
      await expect(link).toBeFocused()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const { violations } = await new AxeBuilder({ page }).include('.guide').analyze()
      expect(violations).toEqual([])
      await page.getByRole('button', { name: 'Theme' }).click()
    }
  }
  const response = await page.request.get('/release-manifest.json')
  expect(response.ok()).toBe(true)
  const manifest = await response.json()
  expect(manifest.version).toBe(1)
  expect(manifest.catalogs).not.toHaveProperty('design-rules')
})
test('brand.identity keeps the approved definition and the two domains', async ({ page }) => {
  const expected = 'Websoft9 is an AI-driven unified control panel for applications and infrastructure.'
  const { domains, headline } = positioning
  expect(Object.keys(domains).sort()).toEqual(['applications', 'infrastructure'])
  await page.goto('/brand/primitives/introduction/')
  await expect(page.locator('main')).toContainText(expected)
  for (const term of ['self-hosted', 'SaaS', 'AI applications', 'servers', 'containers', 'storage', 'networks', 'cloud resources'])
    await expect(page.locator('main')).toContainText(term)
  await page.goto('/landing/')
  await expect(page.locator('main .w9-hero h1')).toHaveText(headline.en)
})
test('/brand opens the brand overview with all sidebar groups expanded', async ({ page }) => {
  await page.goto('/brand/')
  await expect(page).toHaveURL(/\/brand\/$/)
  await expect(page.locator('.doc > h1')).toHaveText('Brand')
  await expect(
    page.getByRole('heading', { name: 'Industrial precision, digital simplicity' }),
  ).toBeVisible()
  await expect(page.locator('.brand-overview-hero')).toContainText(
    'Websoft9 is an AI-driven unified control panel for applications and infrastructure.',
  )
  await expect(page.getByRole('link', { name: 'Edit on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Websoft9/deckplane/edit/main/docs/brand/index.mdx',
  )
  for (const name of ['Primitives', 'Editorial', 'Visual Assets']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  }
  await expect(page.locator('aside a[href="/brand/primitives/"]')).toHaveCount(0)
  await expect(page.locator('aside a[href="/brand/primitives/introduction/"]')).toBeVisible()
  await expect(page.locator('aside a[href="/brand/assets/logo/"]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Overview', exact: true })).toHaveCount(0)
  await expect(page.locator('.topic-list')).toHaveCount(0)
})
test('brand.elements and brand.templates link to downloadable artwork', async ({ page }) => {
  await page.goto('/brand/')
  const main = page.locator('main')
  await main.getByRole('link', { name: 'Elements', exact: true }).click()
  await expect(page).toHaveURL(/\/brand\/assets\/elements\/#folded-stack-compositions$/)
  for (const name of ['Download full composition', 'Download compact composition']) {
    const link = main.getByRole('link', { name })
    await expect(link).toHaveAttribute('download', '')
    const response = await page.request.get((await link.getAttribute('href'))!)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/svg+xml')
  }
  await main.getByRole('link', { name: 'social cover', exact: true }).click()
  await expect(page).toHaveURL(/\/brand\/assets\/templates\/#social-cover$/)
  const cover = main.getByRole('link', { name: 'Download social cover' })
  await expect(cover).toHaveAttribute('download', '')
  const response = await page.request.get((await cover.getAttribute('href'))!)
  expect(response.ok()).toBe(true)
  const svg = await response.text()
  expect(svg).toContain('viewBox="0 0 1500 500"')
  expect(svg).toContain('viewBox="0 0 508 128"')
  expect(svg).toContain('viewBox="0 0 640 460"')
})
test('asset downloads offer PNG dimensions or direct SVG download', async ({ page }) => {
  await page.goto('/brand/assets/diagrams/')
  const trigger = page.getByRole('link', { name: 'Download Control loop' })
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('radio', { name: /PNG/ })).toBeChecked()
  const width = dialog.getByLabel(/^Width/)
  const height = dialog.getByLabel(/^Height/)
  await expect(width).toHaveValue('360')
  await expect(height).toHaveValue('220')
  await width.fill('720')
  await expect(height).toHaveValue('440')
  await height.fill('110')
  await expect(width).toHaveValue('180')
  const pngPromise = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Download PNG' }).click()
  expect((await pngPromise).suggestedFilename()).toBe('control-loop-flow.png')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await trigger.click()
  const svgPromise = page.waitForEvent('download')
  await page.getByRole('dialog').getByRole('radio', { name: /SVG/ }).click()
  expect((await svgPromise).suggestedFilename()).toBe('control-loop-flow.svg')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(trigger).toBeFocused()
})
test('illustration downloads use PNG dimensions or direct SVG download', async ({ page }) => {
  await page.goto('/brand/assets/illustrations/')
  const trigger = page.getByRole('button', { name: 'Download Application stack' })
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel(/^Width/)).toHaveValue('320')
  await expect(dialog.getByLabel(/^Height/)).toHaveValue('220')
  const pngPromise = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Download PNG' }).click()
  expect((await pngPromise).suggestedFilename()).toBe('websoft9-illustration-app.png')
  await expect(dialog).toHaveCount(0)
  await trigger.click()
  const svgPromise = page.waitForEvent('download')
  await page.getByRole('dialog').getByRole('radio', { name: /SVG/ }).click()
  expect((await svgPromise).suggestedFilename()).toBe('websoft9-illustration-app.svg')
})
test('Brand navigation and assets', async ({ page }) => {
  await page.goto('/brand/primitives/introduction/')
  const group = page.getByRole('button', { name: 'Visual Assets', exact: true })
  for (const name of ['Primitives', 'Editorial', 'Visual Assets']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  }
  await page.locator('aside a[href="/brand/primitives/values/"]').click()
  await expect(page.locator('.doc > h1')).toHaveText('Design values')
  for (const name of ['Primitives', 'Editorial', 'Visual Assets']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  }
  await expect(page.locator('aside a[href="/brand/assets/logo/"]')).toBeVisible()
  await group.click()
  await expect(group).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('aside a[href="/brand/assets/logo/"]')).toHaveCount(0)
  await page.locator('aside a[href="/brand/primitives/introduction/"]').click()
  await expect(page.locator('.doc > h1')).toHaveText('Brand introduction')
  await expect(group).toHaveAttribute('aria-expanded', 'false')
  await group.click()
  await expect(group).toHaveAttribute('aria-expanded', 'true')
  await page.locator('aside a[href="/brand/assets/logo/"]').click()
  for (const asset of ['websoft9', 'mark']) {
    await expect(page.locator(`main a[download][href="/${asset}.svg"]`).first()).toBeVisible()
  }
  const horizontalLogo = page
    .locator('main .logo-lockup-grid')
    .getByRole('img', { name: 'Websoft9' })
    .first()
  await expect(horizontalLogo).toHaveAttribute('viewBox', '0 0 508 128')
  await expect(horizontalLogo.locator('path')).toHaveCount(9)
  await expect(page.locator('main .logo-scale svg')).toHaveCount(3)
  await expect(page.locator('main .logo-partner-grid .logo-tile')).toHaveCount(3)
  await expect(page.locator('main .logo-icon-grid .logo-tile')).toHaveCount(8)
  await expect(page.locator('main .logo-lockup-grid .logo-tile')).toHaveCount(6)
  await expect(page.locator('main .logo-localized-grid .logo-tile')).toHaveCount(3)
  await expect(page.locator('main .logo-color-tiles .logo-tile')).toHaveCount(8)
  await expect(page.locator('main .logo-download')).toHaveCount(28)
  for (const asset of [
    'mark',
    'mark-black',
    'mark-white',
    'mark-blue-300',
    'mark-blue-500',
    'mark-blue-600',
    'mark-blue-800',
    'mark-blue-950',
    'websoft9',
    'websoft9-zh',
    'websoft9-zh-black',
    'websoft9-zh-white',
    'websoft9-black',
    'websoft9-white',
    'websoft9-stacked',
    'websoft9-stacked-black',
    'websoft9-stacked-white',
    'mark-white-on-blue-600',
    'mark-white-on-blue-950',
    'mark-black-on-blue-100',
    'mark-black-on-blue-200',
    'mark-white-on-blue-600-rounded',
    'mark-white-on-blue-950-rounded',
    'mark-black-on-blue-100-rounded',
    'mark-black-on-blue-200-rounded',
  ])
    await expect(page.locator(`main a[download][href="/${asset}.svg"]`)).toBeVisible()
})
test('brand.logo downloads named partner and localized logo variants', async ({ page }) => {
  await page.goto('/brand/assets/logo/')
  const input = page.getByRole('textbox', { name: 'Partner name' })
  const partner = '微聚云 & <Cloud>'
  await input.fill(partner)
  await expect(page.getByRole('img', { name: `Websoft9 and ${partner}` })).toHaveCount(3)
  const dialog = page.getByRole('dialog')
  const svgTrigger = page.getByRole('button', { name: 'Download white partner logo' })
  await svgTrigger.press('Enter')
  const svgReady = page.waitForEvent('download')
  await dialog.getByRole('radio', { name: /SVG/ }).click()
  const svg = await svgReady
  expect(svg.suggestedFilename()).toBe('websoft9-partner-white.svg')
  const source = await text(await svg.createReadStream())
  expect(await page.evaluate((markup) => {
    const document = new DOMParser().parseFromString(markup, 'image/svg+xml')
    return document.querySelector('text')?.textContent
  }, source)).toBe(partner)
  await expect(svgTrigger).toBeFocused()

  for (const [name, file] of [
    ['original partner logo', 'websoft9-partner'],
    ['black Chinese localized logo', 'websoft9-zh-black'],
  ]) {
    await page.getByLabel(`Download ${name}`, { exact: true }).click()
    const pngReady = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Download PNG' }).click()
    const png = await pngReady
    expect(png.suggestedFilename()).toBe(`${file}.png`)
    expect((await buffer(await png.createReadStream())).subarray(1, 4).toString()).toBe('PNG')
  }
})

test('content.terms keeps app identity across views, themes and widths', async ({ page }) => {
  await page.goto('/product/templates/marketplace/')
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 })
    for (const theme of ['light', 'dark']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      for (const view of ['marketplace', 'dashboard']) {
        await page.goto(docUrl(view))
        if (width === 1440)
          await expect(await revealNavLink(page, view)).toHaveAttribute('aria-current', 'page')
        const card = view === 'marketplace' || width === 375
        const item = page.locator(card ? 'main .demo article' : 'main .demo tbody tr').first()
        await expect(item).toBeVisible()
        if (view === 'dashboard') await expect(item).toContainText('CPU · 32%')
        await expect(item).toContainText('PostgreSQL')
        await expect(item).toContainText('17')
        await expect(item).toContainText('Running')
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      }
      await page.getByRole('button', { name: 'Theme' }).click()
    }
  }
})
test('ui.context, layout.density and type.hierarchy isolate density and share action states', async ({
  page,
}) => {
  await page.goto('/brand/primitives/tokens/')
  const panels = page.locator('.context-comparison section')
  await expect(panels).toHaveCount(2)
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 900 })
    for (const theme of ['light', 'dark']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await expect(panels.first().getByRole('link')).toHaveText('View dashboard')
      const samples = await panels.evaluateAll((elements) =>
        elements.map((panel) => {
          const style = getComputedStyle(panel)
          const control = getComputedStyle(panel.querySelector('a')!)
          return [
            style.fontSize,
            style.paddingLeft,
            style.borderRadius,
            getComputedStyle(panel.querySelector('h2')!).fontSize,
            control.minHeight,
            control.color,
            style.getPropertyValue('--w9-color-primary'),
            panel.scrollWidth <= panel.clientWidth,
          ]
        }),
      )
      expect(samples[0].slice(0, 5)).toEqual(['14px', '12px', '10px', '20px', '36px'])
      expect(samples[1].slice(0, 5)).toEqual(['16px', '20px', '18px', '32px', '48px'])
      expect(samples[0].slice(5)).toEqual(samples[1].slice(5))
      expect(samples[0][7]).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.getByRole('button', { name: 'Theme' }).click()
    }
  }
  const link = panels.last().getByRole('link')
  await panels.first().getByRole('link').focus()
  await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
  await expect(link).toHaveCSS('outline-width', '3px')
  await expect(link).toHaveCSS('transition-duration', '0s')
  await link.hover()
  await expect(link).toHaveCSS('background-color', 'rgb(32, 63, 196)')
  await page.mouse.down()
  await expect(link).toHaveCSS('background-color', 'rgb(31, 55, 153)')
  await page.mouse.move(0, 0)
  await page.mouse.up()
  const nested = await panels.last().evaluate((parent) => {
    const inner = document.createElement('div')
    inner.dataset.w9 = 'documentation'
    parent.append(inner)
    const style = getComputedStyle(inner)
    const values = ['space-md', 'size-control', 'radius-lg', 'leading-body'].map((k) =>
      style.getPropertyValue(`--w9-${k}`).trim(),
    )
    inner.remove()
    return values
  })
  expect(nested).toEqual(['16px', '40px', '14px', '1.72'])
})
test('Storybook serves the component explorer', async ({ page }) => {
  await page.goto('/storybook/iframe.html?id=websoft9-library--shared-foundations&viewMode=story')
  await expect(page.locator('.context-comparison section')).toHaveCount(2, { timeout: 15000 })
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts).some(
        (face) => face.family.includes('Inter Variable') && face.status === 'loaded',
      ),
    ),
  ).toBe(true)
  await page.goto('/storybook/iframe.html?id=websoft9-library--design-guides&viewMode=story')
  await expect(page.getByText('Introducing Websoft9')).toBeVisible({ timeout: 15000 })
  await page.goto('/storybook/iframe.html?id=websoft9-library--buttons&viewMode=story')
  await expect(page.getByRole('button', { name: 'Deploy' })).toBeVisible({ timeout: 15000 })
})
test('resource.missing-reading preserves a measured zero', async ({ page }) => {
  await page.goto('/storybook/iframe.html?id=websoft9-library--missing-reading&viewMode=story')
  await expect(page.getByText('web-02 CPU · Unknown')).toBeVisible({ timeout: 15000 })
  await page.goto('/product/cloud-components/resource-usage/')
  const demo = page.locator('main .demo')
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 })
    for (const theme of ['light', 'dark']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await expect(demo.getByRole('progressbar')).toHaveCount(1)
      await expect(demo.getByRole('progressbar', { name: 'web-01 CPU' })).toHaveAttribute('value', '0')
      await expect(demo).toContainText('web-02 CPU · Unknown')
      expect(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      await page.getByRole('button', { name: 'Theme' }).click()
    }
  }
})
test.describe('documentation language', () => {
  test.use({ locale: 'zh-CN' })
  test('English source ignores stored product preferences', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.lang = 'zh'
    })
    await page.goto('/brand/primitives/internationalization/')
    await expect(page.getByRole('heading', { name: 'Internationalization' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Language' })).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('navigation', { name: 'Documentation language' })).toHaveCount(0)
    await page.goto('/brand/primitives/typography/')
    await expect(page.locator('main .type-sample').first()).toContainText('Websoft9 Cloud Apps')
  })
})
test('field.validation, form.choice and form.multiline keep user input', async ({ page }) => {
  await page.goto('/product/components/field/')
  const name = page.getByRole('textbox', { name: 'Server name' })
  const notes = page.getByRole('textbox', { name: 'Deployment notes' })
  await notes.fill('Before')
  await notes.press('End')
  await notes.press('Enter')
  await notes.pressSequentially('After')
  await notes.press('Tab')
  const backup = page.getByRole('checkbox')
  await expect(backup).toBeFocused()
  await backup.press('Space')
  await page.getByRole('button', { name: 'Check settings' }).click()
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(name).toHaveAccessibleDescription(/Enter a server name/)
  await expect(notes).toHaveValue('Before\nAfter')
  await expect(backup).toBeChecked()
  expect(
    (await new AxeBuilder({ page }).include('.product-example').analyze()).violations.map((v) => v.id),
  ).toEqual([])
  await name.fill('web-01')
  await name.press('Enter')
  await expect(page.getByRole('status')).toContainText('Settings checked')
  await expect(page.locator('main').getByRole('alert')).toHaveCount(0)
  await page.goto('/product/components/textarea/')
  const field = page.getByRole('textbox', { name: 'Backup notes' })
  await field.fill('x'.repeat(202))
  await expect(field).toHaveValue('x'.repeat(200))
})
test('alert.priority, confirm.destructive and table.row-action preserve focus', async ({ page }) => {
  await page.goto('/product/components/alert/')
  await expect(page.getByRole('status')).toContainText('pending')
  await page.getByRole('button', { name: 'Simulate failure' }).click()
  await expect(page.locator('main').getByRole('alert')).toContainText('443')
  await expect(page.getByRole('button', { name: 'Reset example' })).toBeFocused()
  await page.goto('/product/components/confirm-dialog/')
  const backup = page.getByRole('button', { name: 'Delete backup' })
  await backup.click()
  await page.keyboard.press('Escape')
  await expect(backup).toBeFocused()
  await backup.click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete backup' }).click()
  await expect(page.getByRole('button', { name: 'Reset example' })).toBeFocused()
  await page.goto('/product/components/table/')
  const trigger = page.getByRole('button', { name: 'Delete PostgreSQL' })
  const dialog = page.getByRole('alertdialog', { name: 'Delete PostgreSQL?' })
  const cancel = page.getByRole('button', { name: 'Cancel' })
  await trigger.click()
  await expect(cancel).toBeFocused()
  await expect(dialog).toHaveAccessibleDescription(/PostgreSQL and its data/)
  expect(
    (await new AxeBuilder({ page }).include('.w9-confirm').analyze()).violations.map((v) => v.id),
  ).toEqual([])
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await cancel.click()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await dialog.getByRole('button', { name: 'Delete app' }).click()
  await expect(trigger).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Delete Redis' })).toBeFocused()
  await page.getByRole('button', { name: 'Reset example' }).click()
  await expect(trigger).toBeFocused()
})
test('brand.values, brand.style and ui.context use the English guidance', async ({ page }) => {
  await page.goto('/brand/primitives/values/')
  for (const value of ['Clear', 'Accessible', 'Unified', 'Reliable'])
    await expect(page.getByRole('heading', { name: value })).toBeVisible()
  await page.goto('/brand/editorial/style/')
  await expect(page.locator('main')).toContainText('Websoft9, PostgreSQL')
  await page.goto('/resources/ui-contexts/')
  for (const href of ['/product/', '/marketing/get-started/', '/product/foundations/'])
    await expect(page.locator(`.guide a[href="${href}"]`)).toBeVisible()
  for (const context of ['product', 'marketing'])
    await expect(page.locator(`main [data-w9="${context}"]`)).toBeVisible()
})
test('i18n.layout, brand.localization and product.localization', async ({ page }) => {
  for (const width of [320, 375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const theme of ['light', 'dark']) {
      await page.goto('/brand/primitives/internationalization/')
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await expect(page.locator('main button[lang]')).toHaveCount(6)
      await expect(page.locator('main [lang="ar"] bdi').first()).toHaveText('web-01')
      await expect(page.locator('main [lang="ar"] bdi').first()).toHaveCSS('direction', 'ltr')
      await expect(page.locator('main button[lang="de"]')).toHaveText('Bereitstellen')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.getByRole('link', { name: 'Brand localization', exact: true }).click()
      await expect(page.locator('main a[href^="/landing/?locale="]')).toHaveCount(2)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.goto('/product/content/localization/')
      const count = page.getByLabel('Backup count')
      await expect(page.locator('main')).toContainText('1 backup failed')
      await count.selectOption('3')
      await expect(page.locator('main')).toContainText('3 backups failed')
      await expect(page.locator('main')).toContainText('3 个备份失败')
      await count.selectOption('0')
      await expect(page.locator('main')).toContainText('No backups failed')
      await expect(page.locator('main')).not.toContainText('Disk full')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.getByRole('button', { name: 'Theme' }).click()
    }
  }
})
test('brand.localization follows each CTA and content.formats preserves the instant and charge', async ({
  page,
}) => {
  for (const [label, title, lang] of [
    ['浏览应用', '你想部署什么应用？', 'zh-CN'],
    ['Explore apps', 'What will you deploy?', 'en'],
  ]) {
    await page.goto('/brand/primitives/internationalization/')
    await page.getByRole('link', { name: label, exact: true }).click()
    await expect(page.locator('#catalog h2')).toHaveText(title)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
  }
  await page.goto('/product/content/formats/')
  for (const lang of ['en-US', 'zh-CN']) {
    const panel = page.locator(`main .w9-panel[lang="${lang}"]`)
    await expect(panel.locator('time')).toHaveAttribute('datetime', '2026-05-14T08:30:00Z')
    await expect(panel).toContainText(/USD\s*29\.00/)
    await expect(panel).toContainText(lang === 'en-US' ? 'per month' : '每月')
  }
})
test('responsive themes', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await expect(page).toHaveScreenshot('overview.png')
  await page.getByRole('button', { name: 'Theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page).toHaveScreenshot('dark.png')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'Theme' }).click()
  await expect(page).toHaveScreenshot('mobile.png')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('aside .domains').getByRole('link', { name: 'Product UI' }).click()
  await expect(page.locator('h1')).toHaveText('Product UI')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Foundations', exact: true }).click()
  await page.locator('aside').getByRole('link', { name: 'Colors', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Colors' })).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
test('keyboard navigation, modal focus and switch', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Get started', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Installation')
  await page.keyboard.press('Control+k')
  await page.getByRole('textbox').fill('dialog')
  await page.keyboard.press('Enter')
  const button = page.getByRole('button', { name: 'View server' })
  await button.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await (await revealNavLink(page, 'switch')).click()
  const toggle = page.getByRole('switch')
  await toggle.click()
  await expect(toggle).not.toBeChecked()
})
test('marketing component samples use a nested sidebar group', async ({ page }) => {
  await page.goto('/marketing/components/samples/cards/')
  const samples = page.locator('aside nav .nav-subgroup-toggle').filter({ hasText: 'Samples' })
  await expect(samples).toHaveAttribute('aria-expanded', 'true')
  const links = page
    .locator('aside nav section.nav-group')
    .filter({ has: page.locator('.nav-subgroup') })
    .locator('.nav-subgroup a')
  await expect(links).toHaveCount(4)
  await expect(page.locator('aside a[href="/marketing/components/samples/cards/"]')).toHaveAttribute(
    'aria-current',
    'page',
  )
  await samples.click()
  await expect(samples).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('aside a[href="/marketing/components/samples/cards/"]')).toHaveCount(0)
  await expect(page.locator('aside a[href="/marketing/components/layout/"]')).toBeVisible()
})

test('type.hierarchy keeps brand weights, prose column and tracking', async ({ page }) => {
  await page.goto('/brand/primitives/typography/')
  await page.evaluate(() => document.fonts.ready)
  const measure = await page.locator('.doc .guide > p').first().evaluate((p) => {
    const style = getComputedStyle(p)
    return { width: p.getBoundingClientRect().width, maxInlineSize: style.maxInlineSize }
  })
  expect(measure.maxInlineSize).toBe('none')
  expect(measure.width).toBeGreaterThanOrEqual(850)
  expect(measure.width).toBeLessThanOrEqual(950)
  await page.goto('/brand/')
  const hero = await page.locator('.brand-overview-copy h2').evaluate((el) => {
    const style = getComputedStyle(el)
    return [style.fontWeight, style.letterSpacing]
  })
  expect(hero).toEqual(['600', 'normal'])
  await page.goto('/product/objects/views/')
  await expect(page.locator('.w9-title').first()).toHaveCSS('font-weight', '600')
})
test('AI global entry references product AI guidance and AI workflows', async ({ page }) => {
  await page.goto('/ai/')
  await expect(page.locator('.doc > h1')).toHaveText('AI')
  await expect(page.locator('header .domains a[href="/ai/"]')).toHaveAttribute('aria-current', 'true')
  await expect(page.locator('aside nav[aria-label="Topics"]')).toHaveCount(0)
  await expect(page.locator('aside.ai-blank')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Design AI experiences' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Maintain this documentation with AI' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Consume the design system with AI' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'AI chat', exact: true })).toHaveAttribute(
    'href',
    '/product/templates/ai-chat/',
  )
  await expect(page.getByRole('link', { name: 'Restrained AI' })).toHaveAttribute(
    'href',
    '/brand/primitives/introduction/#restrained-ai',
  )
  await expect(page.getByRole('link', { name: 'Agent skills' })).toHaveAttribute(
    'href',
    '/resources/skills/',
  )
})
test('all pages render and examples work', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  const visited = new Set<string>()
  test.setTimeout(180000)
  for (const domain of [...domains, ai, resources]) {
    if (domain === resources) await page.goto(domain.url)
    else await page.locator(`header .domains a[href="${domain.url}"]`).click()
    visited.add(domain.url)
    await expect(page.locator('.doc > h1')).toHaveText(
      domain.id === 'marketing'
        ? entries.find((entry) => entry.url === domain.url)!.title
        : domain.en,
    )
    for (const group of domain.groups) {
      if (domain !== resources) {
        const button = page.locator('aside').getByRole('button', {
          name: domain.id === 'marketing' ? `Toggle ${group.en}` : group.en,
          exact: true,
        })
        if ((await button.getAttribute('aria-expanded')) === 'false') await button.click()
      }
      if (group.index) {
        const link = page.locator(`aside section a[href="${docUrl(group.index)}"]`)
        await link.click()
        await expect(link).toHaveAttribute('aria-current', 'page')
        await expect(page.locator('.doc > h1')).toHaveText(entries.find((p) => p.key === group.index)!.title)
        await expect(page.locator('main .doc > :nth-child(3)')).toBeVisible()
        visited.add(group.index)
      }
      for (const key of group.links) {
        const link = page.locator(`aside section a[href="${docUrl(key)}"]`)
        await link.click()
        await expect(link).toHaveAttribute('aria-current', 'page')
        await expect(page.locator('.doc > h1')).toHaveText(entries.find((p) => p.key === key)!.title)
        await expect(page.locator('main .doc > :nth-child(3)')).toBeVisible()
        visited.add(key)
      }
      for (const sub of group.groups ?? []) {
        const subButton = page.locator('aside nav .nav-subgroup-toggle').filter({ hasText: sub.en }).first()
        if ((await subButton.getAttribute('aria-expanded')) === 'false') await subButton.click()
        for (const key of sub.links) {
          const link = page.locator(`aside section a[href="${docUrl(key)}"]`)
          await link.click()
          await expect(link).toHaveAttribute('aria-current', 'page')
          await expect(page.locator('.doc > h1')).toHaveText(entries.find((p) => p.key === key)!.title)
          await expect(page.locator('main .doc > :nth-child(3)')).toBeVisible()
          visited.add(key)
        }
      }
    }
  }
  expect(visited).toEqual(new Set(entries.map((p) => p.key)))
  await (await revealNavLink(page, 'ai-chat')).click()
  await page.getByLabel('Message', { exact: true }).fill('CPU?')
  await page.getByLabel('Send', { exact: true }).click()
  await expect(page.getByRole('log')).toContainText('32%')
  await expect(page.getByRole('log')).toContainText('Confirm before')
  expect(errors).toEqual([])
})
test('automated accessibility checks', async ({ page }) => {
  test.setTimeout(120000)
  await page.goto('/')
  for (const hash of new Set([
    'overview',
    'colors',
    'accessibility',
    'button',
    'dialog',
    'dashboard',
    'ai-chat',
    '/marketing/get-started/',
    'field',
    'textarea',
    'checkbox',
    'alert',
    'confirm-dialog',
    ...entries.filter((entry) => entry.ruleIds.length).map((entry) => entry.key),
  ])) {
    if (hash !== 'overview') {
      await (await revealNavLink(page, hash)).click()
      await expect(page.locator('aside [aria-current="page"]')).toHaveAttribute('href', docUrl(hash))
    }
    if (hash === 'dialog') await page.getByRole('button', { name: 'View server' }).click()
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect.soft(violations.map((v) => [hash, v.id, v.nodes.map((n) => n.target)])).toEqual([])
    await page.keyboard.press('Escape')
  }
})
