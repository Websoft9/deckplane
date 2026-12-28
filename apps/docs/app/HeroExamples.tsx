import { Database, Layers } from 'lucide-react'
import { Button } from '@websoft9/ui'
import { DeploymentStatus } from '@websoft9/components'
import elements from '../.content/brand-elements.json'
import './hero-examples.css'

const compactStack = elements.find(({ id }) => id === 'folded-stack-compact')!.svg

function Copy() {
  return (
    <>
      <h3 className="hero-demo-title">One control panel for applications and infrastructure</h3>
      <p className="hero-demo-desc">See which apps run on each server.</p>
    </>
  )
}

function Preview() {
  const apps = [
    { name: 'PostgreSQL', version: '17', server: 'web-01', Icon: Database },
    { name: 'Redis', version: '8', server: 'web-02', Icon: Layers },
  ]
  return (
    <div className="hero-demo-preview" data-w9="product">
      <div className="hero-demo-window" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="hero-demo-window-title">Websoft9 / Demo workspace</span>
      </div>
      <div className="hero-demo-preview-heading">
        <strong>Applications</strong>
        <small>All servers · sample data</small>
      </div>
      <div className="hero-demo-rows">
        {apps.map(({ name, version, server, Icon }) => (
          <div className="hero-demo-row" key={name}>
            <span className="hero-demo-icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <div>
              <strong>{name}</strong>
              <small>
                <code>{server}</code> · {version}
              </small>
            </div>
            <DeploymentStatus status="Running" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function HeroDemo({ layout }: { layout: 'centered' | 'split' }) {
  if (layout === 'centered')
    return (
      <section className="hero-demo hero-demo--centered" data-w9="marketing">
        <div
          className="hero-demo-band"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: compactStack }}
        />
        <div className="hero-demo-copy">
          <Copy />
          <Button asChild>
            <a href="/landing/#catalog">Explore apps</a>
          </Button>
        </div>
      </section>
    )
  return (
    <section className="hero-demo hero-demo--split" data-w9="marketing">
      <div className="hero-demo-copy">
        <Copy />
        <Button asChild>
          <a href="/landing/#catalog">Explore apps</a>
        </Button>
      </div>
      <Preview />
    </section>
  )
}
