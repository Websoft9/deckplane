import { ArrowRight, Database, Layers, Workflow } from 'lucide-react'
import { Badge, Button } from '@websoft9/ui'
import { DeploymentStatus, ResourceUsage } from '@websoft9/components'
import elements from '../.content/brand-elements.json'
import './marketing-component-samples.css'

const cards = [
  { name: 'PostgreSQL', version: '17', category: 'Relational database', Icon: Database },
  { name: 'Redis', version: '8', category: 'In-memory storage', Icon: Layers },
  { name: 'n8n', version: '1.99', category: 'Workflow automation', Icon: Workflow },
]

const plans = [
  {
    name: 'One server',
    price: 'USD 10',
    period: '/ month',
    scope: 'Single project workspace',
    included: ['One connected server', 'Deploy and monitor apps'],
    featured: false,
  },
  {
    name: 'Three servers',
    price: 'USD 30',
    period: '/ month',
    scope: 'Separate web, data and automation hosts',
    included: ['Three connected servers', 'Deploy, monitor and recover apps'],
    featured: true,
  },
]

export function CardsSample() {
  return (
    <section className="mcs-sample" data-w9="marketing" aria-label="Card sample">
      <ul className="mcs-card-grid">
        {cards.map(({ name, version, category, Icon }) => (
          <li key={name}>
            <a className="mcs-card mcs-card--link" href="/landing/#catalog">
              <span className="mcs-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span className="mcs-card-head">
                <h3>{name}</h3>
                <code>{version}</code>
              </span>
              <span className="mcs-card-body">{category}</span>
              <span className="mcs-card-action">
                View app <ArrowRight size={15} aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mcs-note">
        Sample catalogue data. Each card carries identity, version, purpose and one link.
      </p>
    </section>
  )
}

export function PricingDisplaySample() {
  return (
    <section className="mcs-sample" data-w9="marketing" aria-label="Pricing display sample">
      <div className="mcs-plans">
        {plans.map((plan) => (
          <article className={`mcs-plan${plan.featured ? ' mcs-plan--featured' : ''}`} key={plan.name}>
            <header className="mcs-plan-head">
              <h3>{plan.name}</h3>
              {plan.featured && <Badge>Recommended</Badge>}
            </header>
            <p className="mcs-price">
              <span>{plan.price}</span>
              <small>{plan.period}</small>
            </p>
            <p className="mcs-plan-scope">{plan.scope}</p>
            <ul className="mcs-plan-list">
              {plan.included.map((item) => (
                <li key={item}>
                  <span className="mcs-bullet" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button asChild variant={plan.featured ? undefined : 'outline'}>
              <a href="/applications/">Choose plan</a>
            </Button>
          </article>
        ))}
      </div>
      <p className="mcs-note">
        Illustrative prices for the Websoft9 workspace only. Hosting is separate; no payment is
        taken here.
      </p>
    </section>
  )
}

export function TestimonialsSample() {
  return (
    <section className="mcs-sample" data-w9="marketing" aria-label="Testimonial sample">
      <figure className="mcs-testimonial">
        <blockquote>
          “We can see which app runs on each server and recover from a failed update without losing
          the running release.”
        </blockquote>
        <figcaption>
          <strong>Operations lead</strong>
          <span>Sample organization</span>
        </figcaption>
      </figure>
      <dl className="mcs-metrics">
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
      <p className="mcs-note">Sample quote and metrics for layout only.</p>
    </section>
  )
}

const compactStack = elements.find(({ id }) => id === 'folded-stack-compact')!.svg

export function MediaSample() {
  const rows = [
    { name: 'PostgreSQL', version: '17', server: 'web-01', status: 'Running' as const, cpu: 32 },
    { name: 'Redis', version: '8', server: 'db-02', status: 'Updating' as const, cpu: 62 },
  ]
  return (
    <section className="mcs-sample mcs-media" data-w9="marketing" aria-label="Media sample">
      <figure className="mcs-figure">
        <div
          className="mcs-art"
          role="img"
          aria-label="Folded-stack brand element"
          dangerouslySetInnerHTML={{ __html: compactStack }}
        />
        <figcaption>Approved brand element for a hero promise.</figcaption>
      </figure>
      <figure className="mcs-product-preview" data-w9="product">
        <div className="mcs-preview-window" aria-hidden="true">
          <span />
          <span />
          <span />
          <span className="mcs-preview-title">Websoft9 / Demo workspace</span>
        </div>
        <div className="mcs-preview-heading">
          <strong>Applications</strong>
          <small>All servers · sample data</small>
        </div>
        {rows.map(({ name, version, server, status, cpu }) => (
          <div className="mcs-preview-row" key={name}>
            <div>
              <strong>{name}</strong>
              <small>
                <code>{server}</code> · {version}
              </small>
            </div>
            <div className="mcs-preview-meta">
              <DeploymentStatus status={status} />
              <ResourceUsage label="CPU" value={cpu} />
            </div>
          </div>
        ))}
        <figcaption>Sample application list · no live connection.</figcaption>
      </figure>
    </section>
  )
}
