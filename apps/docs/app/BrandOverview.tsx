import { ArrowRight, Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@websoft9/ui'
import elements from '../.content/brand-elements.json'
import cover from '../.content/social-cover.json'
import './brand-overview.css'

const compositions = [
  {
    id: 'folded-stack',
    title: 'Full composition',
    description: 'Three layers, recessed details and construction guides for large artwork.',
  },
  {
    id: 'folded-stack-compact',
    title: 'Compact composition',
    description:
      'Two layers and the same fold for small surfaces, with the grid and fine detail removed.',
  },
].map((composition) => ({ ...composition, asset: elements.find(({ id }) => id === composition.id)! }))

function BrandStack({ compact = false }: { compact?: boolean }) {
  const { asset } = compositions[compact ? 1 : 0]
  return (
    <div
      className="brand-stack-art"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: asset.svg }}
    />
  )
}

export function BrandOverviewHero({ children }: { children: ReactNode }) {
  return (
    <div className="brand-overview-hero">
      <div className="brand-overview-copy">
        {children}
        <Button asChild>
          <a href="/brand/guidelines/introduction/">
            Read the brand introduction <ArrowRight aria-hidden="true" />
          </a>
        </Button>
      </div>
      <BrandStack />
    </div>
  )
}

export function FoldedStackCompositions() {
  return (
    <div className="brand-compositions">
      {compositions.map(({ id, title, description, asset }) => (
        <figure key={id}>
          <BrandStack compact={id === 'folded-stack-compact'} />
          <figcaption>
            <strong>{title}</strong>
            <p>{description}</p>
            <a href={`/elements/${asset.file}`} download>{`Download ${title.toLowerCase()} SVG`}</a>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function SocialCoverExample() {
  return (
    <figure className="brand-social-cover">
      <div className="brand-social-art" dangerouslySetInnerHTML={{ __html: cover.svg }} />
      <figcaption>
        <span>1500 × 500 px · English</span>
        <Button asChild variant="outline">
          <a href={`/templates/${cover.file}`} download>
            <Download aria-hidden="true" /> Download social cover SVG
          </a>
        </Button>
      </figcaption>
    </figure>
  )
}
