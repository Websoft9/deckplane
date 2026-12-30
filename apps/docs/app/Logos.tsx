'use client'
import { useId, useRef, useState, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import { Websoft9Logo, Websoft9LogoStacked, Websoft9Mark } from '@websoft9/brand'
import design from '@websoft9/tokens/design.json'
import { Field, Input } from '@websoft9/ui'
import { AssetDownload } from './AssetDownload'
import { fileStem } from './asset-utils'

const logoDimensions: Record<string, { width: number; height: number }> = {
  '/websoft9.svg': { width: 508, height: 128 },
  '/websoft9-zh.svg': { width: 499, height: 153 },
  '/websoft9-zh-black.svg': { width: 499, height: 153 },
  '/websoft9-zh-white.svg': { width: 499, height: 153 },
  '/mark.svg': { width: 128, height: 128 },
  '/websoft9-stacked.svg': { width: 380, height: 270 },
  '/websoft9-stacked-black.svg': { width: 380, height: 270 },
  '/websoft9-stacked-white.svg': { width: 380, height: 270 },
  '/websoft9-black.svg': { width: 508, height: 128 },
  '/websoft9-white.svg': { width: 508, height: 128 },
  '/mark-black.svg': { width: 128, height: 128 },
  '/mark-white.svg': { width: 128, height: 128 },
  '/mark-blue-300.svg': { width: 128, height: 128 },
  '/mark-blue-500.svg': { width: 128, height: 128 },
  '/mark-blue-600.svg': { width: 128, height: 128 },
  '/mark-blue-800.svg': { width: 128, height: 128 },
  '/mark-blue-950.svg': { width: 128, height: 128 },
  '/mark-white-on-blue-600.svg': { width: 160, height: 160 },
  '/mark-white-on-blue-950.svg': { width: 160, height: 160 },
  '/mark-black-on-blue-100.svg': { width: 160, height: 160 },
  '/mark-black-on-blue-200.svg': { width: 160, height: 160 },
  '/mark-white-on-blue-600-rounded.svg': { width: 160, height: 160 },
  '/mark-white-on-blue-950-rounded.svg': { width: 160, height: 160 },
  '/mark-black-on-blue-100-rounded.svg': { width: 160, height: 160 },
  '/mark-black-on-blue-200-rounded.svg': { width: 160, height: 160 },
}

function download(href: string, name: string) {
  return (
    <AssetDownload
      className="logo-download"
      href={href}
      fileName={fileStem(href.slice(1))}
      {...logoDimensions[href]}
      name={name}
      ariaLabel={`Download ${name}`}
      title="Download logo"
    >
      <Download size={20} aria-hidden="true" />
    </AssetDownload>
  )
}

function LogoTile({
  title,
  action,
  preview,
  dark = false,
}: {
  title: string
  action: ReactNode
  preview: ReactNode
  dark?: boolean
}) {
  return (
    <figure className="logo-tile">
      <div className={`logo-stage${dark ? ' is-dark' : ''}`}>
        {preview}
        {action}
      </div>
      <figcaption>
        <strong>{title}</strong>
      </figcaption>
    </figure>
  )
}

const logoTones = [
  { tone: 'brand', title: 'Original', suffix: '' },
  { tone: 'black', title: 'Black', suffix: '-black' },
  { tone: 'white', title: 'White', suffix: '-white' },
] as const

const blueIconTones = [
  { step: '300', color: design.blue['300'].$value.hex },
  { step: '500', color: design.blue['500'].$value.hex },
  { step: '600', color: design.blue['600'].$value.hex },
  { step: '800', color: design.blue['800'].$value.hex },
  { step: '950', color: design.blue['950'].$value.hex },
] as const

export function LogoIconGallery() {
  return (
    <div className="logo-icon-grid">
      <LogoTile
        title="Original"
        action={download('/mark.svg', 'original logo icon')}
        preview={<Websoft9Mark width={104} height={113} title="Websoft9 symbol" />}
      />
      <LogoTile
        title="Black"
        action={download('/mark-black.svg', 'black logo icon')}
        preview={<Websoft9Mark width={104} height={113} tone="black" title="Websoft9 symbol" />}
      />
      <LogoTile
        title="White"
        action={download('/mark-white.svg', 'white logo icon')}
        preview={<Websoft9Mark width={104} height={113} tone="white" title="Websoft9 symbol" />}
        dark
      />
      {blueIconTones.map(({ step, color }) => (
        <LogoTile
          key={step}
          title={`Blue ${step}`}
          action={download(`/mark-blue-${step}.svg`, `blue ${step} logo icon`)}
          preview={
            <Websoft9Mark
              width={104}
              height={113}
              tone="current"
              style={{ color }}
              title="Websoft9 symbol"
            />
          }
          dark={step === '300'}
        />
      ))}
    </div>
  )
}

export function LogoLockupGallery({ arrangement }: { arrangement: 'horizontal' | 'stacked' }) {
  const Logo = arrangement === 'horizontal' ? Websoft9Logo : Websoft9LogoStacked
  const size = arrangement === 'horizontal' ? { width: 176, height: 44 } : { width: 104, height: 74 }
  const base = arrangement === 'horizontal' ? '/websoft9' : '/websoft9-stacked'
  return (
    <div className="logo-lockup-grid">
      {logoTones.map(({ title, tone, suffix }) => (
        <LogoTile
          key={tone}
          title={title}
          action={download(`${base}${suffix}.svg`, `${title.toLowerCase()} ${arrangement} logo`)}
          preview={<Logo {...size} tone={tone} title="Websoft9" />}
          dark={tone === 'white'}
        />
      ))}
    </div>
  )
}

const colorVariants = [
  {
    key: 'white-blue-600',
    title: 'White · Blue 600',
    slug: 'mark-white-on-blue-600',
    name: 'white symbol on Blue 600',
  },
  {
    key: 'white-blue-950',
    title: 'White · Blue 950',
    slug: 'mark-white-on-blue-950',
    name: 'white symbol on Blue 950',
  },
  {
    key: 'black-blue-100',
    title: 'Black · Blue 100',
    slug: 'mark-black-on-blue-100',
    name: 'black symbol on Blue 100',
  },
  {
    key: 'black-blue-200',
    title: 'Black · Blue 200',
    slug: 'mark-black-on-blue-200',
    name: 'black symbol on Blue 200',
  },
]

export function LogoSymbolColorGallery({ shape }: { shape: 'square' | 'rounded' }) {
  const suffix = shape === 'rounded' ? '-rounded' : ''
  return (
    <div className="logo-color-tiles">
      {colorVariants.map(({ key, title, slug, name }) => {
        const href = `/${slug}${suffix}.svg`
        return (
          <figure className="logo-tile logo-color-tile" key={`${key}-${shape}`}>
            <div className="logo-stage">
              <img src={href} width={160} height={160} alt="" />
              {download(href, shape === 'rounded' ? `${name} with rounded corners` : name)}
            </div>
            <figcaption>
              <strong>{title}</strong>
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}

function PartnerLogoTile({
  partner,
  variant: { title, tone, suffix },
}: {
  partner: string
  variant: (typeof logoTones)[number]
}) {
  const svg = useRef<SVGSVGElement>(null)
  const dark = tone === 'white'
  const name = `${title.toLowerCase()} partner logo`

  return (
    <LogoTile
      title={title}
      dark={dark}
      preview={
        <svg
          ref={svg}
          viewBox="0 0 800 160"
          width={800}
          height={160}
          role="img"
          aria-label={`Websoft9 and ${partner}`}
        >
          <title>{`Websoft9 and ${partner}`}</title>
          <Websoft9Logo x={26} y={36} width={352} height={88} tone={tone} />
          <g fill={dark ? '#ffffff' : '#10182d'}>
            <rect x={401} y={37} width={2} height={86} />
            <text
              x={601}
              y={80}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="system-ui, sans-serif"
              fontWeight={600}
              fontSize={Math.min(50, 340 / [...partner].length)}
            >
              {partner}
            </text>
          </g>
        </svg>
      }
      action={
        <AssetDownload
          className="logo-download"
          fileName={`websoft9-partner${suffix}`}
          width={800}
          height={160}
          svgSource={() => {
            if (!svg.current) throw new Error('The logo preview is unavailable.')
            return new XMLSerializer().serializeToString(svg.current)
          }}
          name={name}
          ariaLabel={`Download ${name}`}
          title="Download logo"
        >
          <Download size={20} aria-hidden="true" />
        </AssetDownload>
      }
    />
  )
}

export function LogoPartnerExample() {
  const [name, setName] = useState('')
  const id = useId()
  const partner = name.trim() || 'Partner'

  return (
    <div className="logo-partner-example">
      <div className="logo-partner-name">
        <Field id={id} label="Partner name" hint="Updates all three previews and downloads.">
          {(props) => (
            <Input
              {...props}
              value={name}
              maxLength={48}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
      </div>
      <div className="logo-partner-grid">
        {logoTones.map((variant) => (
          <PartnerLogoTile key={variant.tone} variant={variant} partner={partner} />
        ))}
      </div>
    </div>
  )
}

export function LogoLocalizedGallery() {
  return (
    <div className="logo-localized-grid">
      {logoTones.map(({ title, tone, suffix }) => {
        const href = `/websoft9-zh${suffix}.svg`
        return (
          <LogoTile
            key={tone}
            title={title}
            action={download(
              href,
              tone === 'brand' ? 'Chinese localized logo' : `${tone} Chinese localized logo`,
            )}
            preview={<img src={href} width={220} height={67} alt="微聚云 · websoft9.com" lang="zh-CN" />}
            dark={tone === 'white'}
          />
        )
      })}
    </div>
  )
}

export function LogoScale() {
  return (
    <div className="logo-scale">
      {[24, 40, 64].map((size) => (
        <div key={size}>
          <div style={{ padding: size / 4 }}>
            <Websoft9Mark width={size} height={Math.round((size * 128) / 118)} />
          </div>
          <code>
            {size} px · {size / 4} px
          </code>
        </div>
      ))}
    </div>
  )
}
