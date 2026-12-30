import type { ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  Boxes,
  Cloud,
  Database,
  FileText,
  GitBranch,
  Layers,
  Server,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import { Websoft9Mark } from '@websoft9/brand'
import { CTA, Footer, Header } from './MarketingReference'
import { DeploymentStatus, ResourceUsage } from '@websoft9/components'
import { Button, Table } from '@websoft9/ui'
import './section-examples.css'
import './section-showcase.css'

const apps = [
  { name: 'PostgreSQL', version: '17', category: 'Relational database', Icon: Database },
  { name: 'WordPress', version: '6.8', category: 'Content publishing', Icon: FileText },
  { name: 'Redis', version: '8', category: 'In-memory storage', Icon: Layers },
  { name: 'Nextcloud', version: '31', category: 'File collaboration', Icon: Cloud },
  { name: 'GitLab', version: '18', category: 'Source control', Icon: GitBranch },
  { name: 'n8n', version: '1.99', category: 'Workflow automation', Icon: Workflow },
]

const directoryItems = [
  {
    name: 'Landing page',
    description: 'Introduce an offer, show evidence and name one next step.',
    category: 'Template',
    href: '/landing/',
  },
  {
    name: 'Resource collection',
    description: 'Find, filter and act on a list of records without losing context.',
    category: 'Pattern',
    href: '/product/patterns/resource-collection/',
  },
  {
    name: 'Product introduction',
    description: 'Set up a product workspace and connect a first resource.',
    category: 'Guide',
    href: '/product/introduction/',
  },
  {
    name: 'Colors',
    description: 'Apply semantic color roles and accessible contrast.',
    category: 'Reference',
    href: '/brand/primitives/colors/',
  },
  {
    name: 'Shared controls',
    description: 'Use shared controls in marketing sections.',
    category: 'Guide',
    href: '/marketing/components/shared-controls/',
  },
  {
    name: 'App card',
    description: 'Group application identity, version and state inside a product preview.',
    category: 'Component',
    href: '/product/cloud-components/app-card/',
  },
]

function Brand({ children }: { children?: ReactNode }) {
  return (
    <span className="showcase-brand">
      <Websoft9Mark width={26} height={28} />
      <span>{children ?? 'Websoft9'}</span>
    </span>
  )
}

export function HeaderDemo() {
  return (
    <div className="section-demo header-demo" data-w9="marketing">
      <Header brand={<Brand />}>
        <a href="/landing/#catalog">Apps</a>
        <a href="/landing/#how">How it works</a>
        <a href="/landing/#cost">Pricing</a>
        <Button asChild variant="outline">
          <a href="/applications/">
            Open demo
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </Button>
      </Header>
    </div>
  )
}

export function CtaDemo() {
  return (
    <div className="section-demo cta-demo" data-w9="marketing">
      <CTA title="Try your first deployment">
        <p>Choose a template and a sample server in the demo workspace. No account required.</p>
        <Button asChild>
          <a href="/landing/#catalog">
            Explore apps
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </Button>
      </CTA>
    </div>
  )
}

export function FooterDemo() {
  return (
    <div className="section-demo footer-demo" data-w9="marketing">
      <Footer>
        <div className="footer-demo-brand">
          <Brand />
          <small>One control panel for applications and infrastructure.</small>
        </div>
        <nav className="footer-demo-links" aria-label="Footer">
          <a href="/landing/#catalog">Apps</a>
          <a href="/landing/#cost">Pricing</a>
          <a href="/landing/#faq">FAQ</a>
          <a href="/product/">Console</a>
        </nav>
        <small>© 2026 Websoft9 · Sample footer</small>
      </Footer>
    </div>
  )
}

export function LogoCloudDemo() {
  return (
    <section className="section-demo showcase-split logo-cloud-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">Works with the apps your team already runs</h3>
        <p className="section-demo-lede">
          Connect the apps and services your team already runs from one control panel.
        </p>
        <p className="section-demo-note">Sample ecosystem names.</p>
      </div>
      <ul className="logo-cloud-grid">
        {apps.slice(0, 6).map(({ name, category, Icon }) => (
          <li key={name}>
            <span className="showcase-icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <span>
              <strong>{name}</strong>
              <small>{category}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function HowItWorksDemo() {
  const steps = [
    {
      index: '01',
      title: 'Choose a template',
      body: 'Review the app and version before setup.',
      meta: 'template: PostgreSQL 17',
    },
    {
      index: '02',
      title: 'Select a server',
      body: 'Confirm a connected server for the deployment.',
      meta: 'server: web-01',
    },
    {
      index: '03',
      title: 'Check the result',
      body: 'Inspect the running app or retry a failed check.',
      meta: 'status: Running',
    },
  ]
  return (
    <section className="section-demo how-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">From template to running app</h3>
        <p className="section-demo-lede">
          Choose a template, select a server and check the result before your team relies on it.
        </p>
        <p className="section-demo-note">Sample data. No live deployment runs on this page.</p>
      </div>
      <ol className="how-steps">
        {steps.map((step) => (
          <li key={step.index}>
            <span className="how-index">{step.index}</span>
            <h4>{step.title}</h4>
            <p>{step.body}</p>
            <code>{step.meta}</code>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function UseCasesDemo() {
  const cases = [
    {
      tag: 'Operations',
      title: 'See every app on every server',
      body: 'Start from the server, check what runs there and act from the same row.',
      meta: 'web-01 · PostgreSQL 17 · Running',
    },
    {
      tag: 'Platform',
      title: 'Keep environments separate',
      body: 'Group workspaces by client or environment without losing the shared view.',
      meta: 'web-02 · Redis 8 · Running',
    },
    {
      tag: 'AI teams',
      title: 'Check the runtime before the model',
      body: 'Show the server and application state beside the capability being introduced.',
      meta: 'db-02 · CPU 62% · Updating',
    },
  ]
  return (
    <section className="section-demo showcase-split usecase-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">Choose the use case that matches the visitor</h3>
        <p className="section-demo-lede">
          Different teams start from the same control panel and focus on their own task.
        </p>
        <p className="section-demo-note">Illustrative scenarios.</p>
      </div>
      <ul className="usecase-list">
        {cases.map((item) => (
          <li key={item.tag}>
            <span className="usecase-tag">{item.tag}</span>
            <div>
              <strong>{item.title}</strong>
              <p>{item.body}</p>
              <code>{item.meta}</code>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ProductPreviewDemo() {
  const rows = [
    {
      name: 'PostgreSQL',
      version: '17',
      server: 'web-01',
      status: 'Running' as const,
      cpu: 32,
      Icon: Database,
    },
    {
      name: 'Redis',
      version: '8',
      server: 'db-02',
      status: 'Updating' as const,
      cpu: 62,
      Icon: Layers,
    },
    {
      name: 'Nextcloud',
      version: '31',
      server: 'web-01',
      status: 'Running' as const,
      cpu: 18,
      Icon: Cloud,
    },
  ]
  return (
    <section className="section-demo preview-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">See the product before choosing</h3>
        <p className="section-demo-lede">
          Review apps, servers and readings in one workspace before you choose.
        </p>
        <p className="section-demo-note">Sample workspace · no live connection.</p>
      </div>
      <div
        className="preview-frame"
        data-w9="product"
        role="group"
        aria-label="Sample Websoft9 application list"
      >
        <div className="preview-window" aria-hidden="true">
          <span />
          <span />
          <span />
          <span className="preview-window-title">Websoft9 / Demo workspace</span>
        </div>
        <div className="preview-layout">
          <div className="preview-rail" aria-hidden="true">
            <span className="preview-rail-item is-active">
              <Boxes size={16} /> Applications
            </span>
            <span className="preview-rail-item">
              <Server size={16} /> Servers
            </span>
            <span className="preview-rail-item">
              <Activity size={16} /> Activity
            </span>
          </div>
          <div className="preview-main">
            <div className="preview-heading">
              <strong>Applications</strong>
              <small>All servers · sample data</small>
            </div>
            {rows.map(({ name, version, server, status, cpu, Icon }) => (
              <div className="preview-row" key={name}>
                <span className="showcase-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <div className="preview-identity">
                  <strong>{name}</strong>
                  <small>
                    <code>{server}</code> · {version}
                  </small>
                </div>
                <DeploymentStatus status={status} />
                <ResourceUsage label="CPU" value={cpu} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function CustomerProofDemo() {
  return (
    <section className="section-demo proof-demo" data-w9="marketing">
      <h3 className="section-demo-title">Results in practice</h3>
      <figure className="proof-quote">
        <blockquote>
          “We can see which app runs on each server and recover from a failed update without losing the
          running release.”
        </blockquote>
        <figcaption>Operations lead · sample organization</figcaption>
      </figure>
      <dl className="proof-metrics">
        <div>
          <dt>Servers managed</dt>
          <dd>12</dd>
        </div>
        <div>
          <dt>Apps across hosts</dt>
          <dd>38</dd>
        </div>
        <div>
          <dt>Minutes to review</dt>
          <dd>4</dd>
        </div>
      </dl>
      <p className="section-demo-note proof-note">Sample quote and metrics for layout only.</p>
    </section>
  )
}

export function ComparisonDemo() {
  return (
    <section className="section-demo comparison-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">Compare the options on the same fields</h3>
        <p className="section-demo-lede">
          Use one table when visitors need to compare apps, plans or deployment options. Keep the unit,
          version and purpose in the same row.
        </p>
      </div>
      <div className="comparison-table" role="region" aria-label="Application comparison" tabIndex={0}>
        <Table
          label="Sample application comparison"
          columns={['App', 'Type', 'Version', 'Best for']}
          rows={apps
            .slice(0, 3)
            .map(({ name, category, version }) => [
              <code key="name">{name}</code>,
              category,
              version,
              name === 'PostgreSQL'
                ? 'Persistent app data'
                : name === 'Redis'
                  ? 'Caching and queues'
                  : 'Shared documents',
            ])}
        />
      </div>
      <p className="section-demo-note">Sample data. Confirm versions in the target release.</p>
    </section>
  )
}

export function DirectoryDemo() {
  return (
    <section className="section-demo directory-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">Find the resource that fits the task</h3>
        <p className="section-demo-lede">
          Repeat the same fields for every item: a name, a one-sentence purpose, a kind and one
          destination.
        </p>
        <p className="section-demo-note">Sample directory entries.</p>
      </div>
      <ul className="directory-grid">
        {directoryItems.map(({ name, description, category, href }) => (
          <li key={name}>
            <a className="directory-item" href={href}>
              <span className="directory-copy">
                <strong>{name}</strong>
                <small>{description}</small>
              </span>
              <span className="directory-meta">{category}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function TrustSecurityDemo() {
  const rules = [
    {
      title: 'Credentials',
      body: 'Keep secrets and tokens outside page content. Show connection state, not secret values.',
    },
    {
      title: 'Access',
      body: 'Name the permission and the affected resource before a change. Keep configuration in Product UI.',
    },
    {
      title: 'Logs',
      body: 'Pass only redacted text to log views. Preserve the failed step and its timestamp.',
    },
    {
      title: 'Recovery',
      body: 'State what still works after a failure and give the next safe action.',
    },
  ]
  return (
    <section className="section-demo showcase-split trust-demo" data-w9="marketing">
      <div className="section-demo-copy">
        <span className="trust-mark" aria-hidden="true">
          <ShieldCheck size={22} />
        </span>
        <h3 className="section-demo-title">State the boundaries clearly</h3>
        <p className="section-demo-lede">
          Clear answers about credentials, access, logs and recovery before a commitment.
        </p>
        <p className="section-demo-note">Design checklist · not a compliance claim.</p>
      </div>
      <dl className="trust-list">
        {rules.map((rule) => (
          <div key={rule.title}>
            <dt>{rule.title}</dt>
            <dd>{rule.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
