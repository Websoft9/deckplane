import { ArrowRight, Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@websoft9/ui'
import elements from '../.content/brand-elements.json'
import cover from '../.content/social-cover.json'
import { AssetDownload } from './AssetDownload'
import { fileStem, svgDimensions } from './asset-utils'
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
          <a href="/brand/primitives/introduction/">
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
      {compositions.map(({ id, title, description, asset }) => {
        const { width, height } = svgDimensions(asset.svg, 640, 460)
        const label = title.toLowerCase()
        return (
          <figure key={id}>
            <BrandStack compact={id === 'folded-stack-compact'} />
            <figcaption>
              <strong>{title}</strong>
              <p>{description}</p>
              <AssetDownload
                href={`/elements/${asset.file}`}
                fileName={fileStem(asset.file)}
                width={width}
                height={height}
                name={label}
              >
                {`Download ${label}`}
              </AssetDownload>
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}

export function SocialCoverExample() {
  const { width, height } = svgDimensions(cover.svg, 1500, 500)
  return (
    <figure className="brand-social-cover">
      <div className="brand-social-art" dangerouslySetInnerHTML={{ __html: cover.svg }} />
      <figcaption>
        <span>1500 × 500 px · English</span>
        <AssetDownload
          className="w9-btn"
          triggerVariant="outline"
          href={`/templates/${cover.file}`}
          fileName={fileStem(cover.file)}
          width={width}
          height={height}
          name="social cover"
        >
          <Download size={20} aria-hidden="true" /> Download social cover
        </AssetDownload>
      </figcaption>
    </figure>
  )
}
