import type { ReactNode } from 'react'
import { AppCard, DeploymentStatus, ResourceUsage } from '@websoft9/components'
import { documents } from '../.content'
import type { MDXComponents } from 'mdx/types'
import { Button, Table } from '@websoft9/ui'
import design from '@websoft9/tokens/design.json'
import uiPackage from '../../../packages/ui/package.json'
import shared from '../.content/shared.json'
import { LayeredStack } from './Art'
import { BrandGuide } from './BrandGuide'
import { BrandColorSwatch, BrandPalette, StatusColorExamples } from './BrandColors'
import { LocaleExamples } from './LocaleExamples'
import { MarkdownHeaderCell, MarkdownTable } from './MarkdownTable'
import { ObjectGuide } from './ObjectGuide'
import { Pattern } from './Patterns'
import { PrincipleExamples } from './PrincipleExamples'

import './guide.css'
import { IndustrialHero } from './Industrial'
import { IllustrationGallery } from './Illustrations'
import { IconGallery } from './IconGallery'
import { DomainIconGallery } from './DomainIconGallery'
import { ElementGallery, PatternGallery, ElementComposition } from './Elements'
import { DiagramGallery } from './Diagrams'
import { EmailSignatureExample } from './TemplateExamples'
import { BrandOverviewHero, FoldedStackCompositions, SocialCoverExample } from './BrandOverview'
import {
  LogoIconGallery,
  LogoLocalizedGallery,
  LogoLockupGallery,
  LogoPartnerExample,
  LogoScale,
  LogoSymbolColorGallery,
} from './Logos'
import { SectionSources } from './SectionSources'
import { HeroDemo } from './HeroExamples'
import { FaqDemo, FeatureGridDemo, PricingDemo } from './SectionExamples'
import {
  CardsSample,
  MediaSample,
  PricingDisplaySample,
  TestimonialsSample,
} from './MarketingComponentSamples'
import {
  ComparisonDemo,
  CtaDemo,
  CustomerProofDemo,
  FooterDemo,
  HeaderDemo,
  HowItWorksDemo,
  DirectoryDemo,
  LogoCloudDemo,
  ProductPreviewDemo,
  TrustSecurityDemo,
  UseCasesDemo,
} from './SectionShowcase'

const { terms } = shared
const { context: modes, dark, light, text, space } = design
const palette = { light, dark }

const app = { name: 'PostgreSQL', version: '17', status: 'Running' } as const

export function AppIdentity({ zh, view }: { zh: boolean; view: 'marketplace' | 'dashboard' }) {
  const servers = [
    { ...app, server: 'web-01', cpu: 32 },
    { name: 'Redis', version: '8', status: 'Updating', server: 'db-02', cpu: 62 },
  ] as const
  const status = (value: (typeof servers)[number]['status']) => (
    <DeploymentStatus status={value} label={zh ? terms[value] : value} />
  )
  return (
    <div data-w9={view === 'marketplace' ? 'marketing' : 'product'} className="identity-example">
      {view === 'marketplace' ? (
        <div className="w9-grid">
          {servers.map((item) => (
            <AppCard key={item.server} name={item.name} version={item.version}>
              {status(item.status)}
            </AppCard>
          ))}
          <AppCard name="Nginx" version="1.28" />
        </div>
      ) : (
        <>
          <div className="server-table">
            <Table
              label={zh ? '服务器' : 'Servers'}
              columns={zh ? ['服务器', '应用', '状态', 'CPU'] : ['Server', 'App', 'Status', 'CPU']}
              rows={servers.map((item) => [
                item.server,
                `${item.name} ${item.version}`,
                status(item.status),
                <ResourceUsage label="CPU" value={item.cpu} />,
              ])}
            />
          </div>
          <div className="server-cards">
            {servers.map((item) => (
              <AppCard key={item.server} name={item.name} version={item.version}>
                <div className="w9-row">
                  <code>{item.server}</code>
                  {status(item.status)}
                </div>
                <ResourceUsage label="CPU" value={item.cpu} />
              </AppCard>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function ContextComparison({ zh }: { zh: boolean }) {
  const t = (en: string, cn: string) => (zh ? cn : en)
  const contexts = ['product', 'marketing', 'documentation'] as const
  const labels = ['Product UI', 'Marketing UI', t('Documentation', '文档')]
  const dimension = (token: { $value: { value: number; unit: string } }) =>
    `${token.$value.value}${token.$value.unit}`
  return (
    <>
      <p>
        {t(
          'Both sections use the same Button, typeface, action colors and focus ring. Change data-w9 when the task changes. The light or dark theme stays in effect.',
          '两个区域共用按钮、字体、操作色和焦点环。任务改变时切换 data-w9，明暗主题保持不变。',
        )}
      </p>
      <div className="w9-grid context-comparison">
        <section data-w9="product" className="w9-panel">
          <code>Product UI · product</code>
          <h2 className="w9-title">PostgreSQL · web-01</h2>
          <DeploymentStatus status="Running" label={zh ? terms.Running : 'Running'} />
          <ResourceUsage label="CPU" value={32} />
          <Button asChild>
            <a href="/product/templates/dashboard/">{t('View dashboard', '查看控制台')}</a>
          </Button>
        </section>
        <section data-w9="marketing" className="w9-panel">
          <code>Marketing UI · marketing</code>
          <h2 className="w9-title">
            {t('Choose a database for your next project', '为下一个项目选择合适的数据库')}
          </h2>
          <p>
            {t(
              'Compare PostgreSQL and Redis in the app marketplace.',
              '在应用市场比较 PostgreSQL 和 Redis。',
            )}
          </p>
          <Button asChild>
            <a href="/product/templates/marketplace/">{t('Explore apps', '浏览应用')}</a>
          </Button>
        </section>
      </div>
      <h2>{t('Context tokens', '场景变量')}</h2>
      <Table
        label={t('Context tokens', '场景变量')}
        columns={['Token', ...labels]}
        rows={[
          ['data-w9', ...contexts],
          ...(['body', 'title', 'display', 'action'] as const).map((key) => [
            `text-${key}`,
            ...contexts.map((c) => dimension(modes[c].text[key])),
          ]),
          ['leading-body', ...contexts.map((c) => modes[c].leading.body.$value)],
          ['size-control', ...contexts.map((c) => dimension(modes[c].size.control))],
          ['space-md', ...contexts.map((c) => dimension(modes[c].space.md))],
          ['space-section', ...contexts.map((c) => dimension(modes[c].space.section))],
          ['radius-lg', ...contexts.map((c) => dimension(modes[c].radius.lg))],
        ]}
      />
      <p>
        {t(
          'Use the --w9- prefix in CSS. Control height is a minimum. Give text room to wrap.',
          'CSS 变量使用 --w9- 前缀。控件高度为最小值，请为文字换行留出空间。',
        )}
      </p>
    </>
  )
}

function guideBlocks(page: string, zh: boolean) {
  const t = (en: string, cn: string) => (zh ? cn : en)
  const instant = '2026-05-14T08:30:00Z'
  return {
    table: MarkdownTable,
    th: MarkdownHeaderCell,
    IndustrialHero,
    PrincipleExamples,
    ContextComparison: () => <ContextComparison zh={zh} />,
    Pattern: () => <Pattern id={page} zh={zh} />,
    ObjectGuide: () => <ObjectGuide page={page} zh={zh} />,
    LocaleExamples: () => <LocaleExamples page={page} />,
    CampaignLocalization: () => <LocaleExamples page="brand-localization" />,
    Capitalization: () => <BrandGuide page="brand-style" zh={zh} />,
    Blocks: () => <BrandGuide page="brand-blocks" zh={zh} />,
    CompareUI: () => <BrandGuide page="ui-contexts" zh={zh} />,
    BrandColorSwatch,
    BrandPalette,
    StatusColorExamples,
    IllustrationGallery,
    IconGallery,
    DomainIconGallery,
    ElementGallery,
    PatternGallery,
    ElementComposition,
    DiagramGallery,
    EmailSignatureExample,
    BrandOverviewHero,
    FoldedStackCompositions,
    SocialCoverExample,
    SectionSources: () => <SectionSources page={page} />,
    HeroDemo,
    FeatureGridDemo,
    PricingDemo,
    FaqDemo,
    HeaderDemo,
    FooterDemo,
    CtaDemo,
    LogoCloudDemo,
    HowItWorksDemo,
    UseCasesDemo,
    ProductPreviewDemo,
    CustomerProofDemo,
    ComparisonDemo,
    DirectoryDemo,
    TrustSecurityDemo,
    CardsSample,
    PricingDisplaySample,
    TestimonialsSample,
    MediaSample,
    PackageVersion: () => (
      <>
        <p>
          {t('Workspace UI package version', '工作区 UI 软件包版本')} <code>{uiPackage.version}</code>
        </p>
      </>
    ),
    LogoIconGallery,
    LogoLockupGallery,
    LogoPartnerExample,
    LogoLocalizedGallery,
    LogoSymbolColorGallery,
    LogoScale,
    ThemeComparison: () => (
      <>
        <div className="w9-grid">
          {(['light', 'dark'] as const).map((theme) => (
            <div
              key={theme}
              className="w9-panel"
              style={{
                background: palette[theme].surface.$value.hex,
                color: palette[theme].ink.$value.hex,
              }}
            >
              <strong style={{ fontSize: 'var(--w9-text-title)' }}>Websoft9</strong>
              <p>{t('Choose an app to deploy.', '选择要部署的应用。')}</p>
              <Button
                asChild
                style={{
                  background: palette[theme].primary.$value.hex,
                  color: palette[theme]['on-primary'].$value.hex,
                }}
              >
                <a href="/product/templates/marketplace/">{t('Browse apps', '浏览应用')}</a>
              </Button>
              <p>
                <code>primary · {palette[theme].primary.$value.hex}</code>
              </p>
            </div>
          ))}
        </div>
      </>
    ),
    Layers: () => (
      <>
        <div className="brand-stage">
          <div>
            <strong>{t('From app to infrastructure', '从应用到基础设施')}</strong>
            <span>
              {t(
                'Use layered shapes to explain how app, runtime and infrastructure fit together. Label the layers in text when their order matters.',
                '用分层图形说明应用、运行环境与基础设施之间的关系。顺序重要时，用文字标注各层。',
              )}
            </span>
          </div>
          <LayeredStack />
        </div>
      </>
    ),
    Spacing: () => (
      <>
        {(['xs', 'sm', 'md', 'lg', 'xl', 'row', 'section', 'control-y'] as const).map((k) => (
          <p key={k}>
            --w9-space-{k} · {space[k].$value.value}px{' '}
            <span
              style={{
                display: 'inline-block',
                width: `var(--w9-space-${k})`,
                height: 12,
                background: 'var(--w9-color-primary)',
              }}
            />
          </p>
        ))}
      </>
    ),
    Radius: () => (
      <>
        <div className="w9-grid">
          {['sm', 'md', 'lg', 'pill'].map((k) => (
            <div
              key={k}
              className="w9-panel"
              style={{ borderRadius: `var(--w9-radius-${k})`, boxShadow: 'var(--w9-shadow-sm)' }}
            >
              --w9-radius-{k}
            </div>
          ))}
        </div>
      </>
    ),
    TypeScale: () => (
      <>
        {Object.entries(text).map(([key, token]) =>
          typeof token !== 'string' ? (
            <div className="type-sample" key={key}>
              <code>
                {key} · {token.$value.value}
                {token.$value.unit}
              </code>
              <p style={{ fontSize: `var(--w9-text-${key})` }}>
                {t('Websoft9 Cloud Apps', 'Websoft9 云应用')}
              </p>
            </div>
          ) : null,
        )}
      </>
    ),
    ErrorExample: () => (
      <>
        <div className="demo">
          <strong>{t('Changes to web-01 were not saved.', 'web-01 的更改未保存。')}</strong>
          <p>{t('Port 443 is in use. Choose another port.', '端口 443 已被占用。请选择其他端口。')}</p>
          <code>{t('Action: Change port', '操作：更改端口')}</code>
        </div>
      </>
    ),
    Terms: () => (
      <>
        <Table
          label={t('Cloud terms', '云产品术语')}
          columns={['English', '中文']}
          rows={Object.entries(terms).map(([en, cn]) => [
            <span lang="en">{en}</span>,
            <span lang="zh-CN">{cn}</span>,
          ])}
        />
      </>
    ),
    Formats: () => (
      <>
        <div className="w9-grid">
          {['en-US', 'zh-CN'].map((locale) => {
            const price = new Intl.NumberFormat(locale, {
              style: 'currency',
              currency: 'USD',
              currencyDisplay: 'code',
            }).format(29)
            return (
              <div className="w9-panel" lang={locale} key={locale}>
                <strong>{locale}</strong>
                <br />
                <code>{instant}</code>
                <p>
                  <time dateTime={instant}>
                    {new Intl.DateTimeFormat(locale, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      timeZone: 'UTC',
                    }).format(new Date(instant))}{' '}
                    UTC
                  </time>
                </p>
                <code>29 · USD</code>
                <p>{locale === 'en-US' ? `${price} per month` : `每月 ${price}`}</p>
                <small>
                  {locale === 'en-US'
                    ? 'Sample data. Use the billing system’s amount, currency and period.'
                    : '仅为示例。金额、币种和周期以计费系统为准。'}
                </small>
              </div>
            )
          })}
        </div>
      </>
    ),
  }
}
export function Article({
  page,
  zh,
  components,
}: {
  page: string
  zh: boolean
  components?: MDXComponents
}) {
  const Body = documents[page]
  return <Body components={{ ...guideBlocks(page, zh), ...components }} />
}
export function Guide({ page, zh }: { page: string; zh: boolean }) {
  return (
    <div className="guide">
      <Article page={page} zh={zh} />
    </div>
  )
}
