'use client'

import { useRef, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import { AssetDownload } from './AssetDownload'

const c = {
  blue50: '#eff5ff',
  blue100: '#dbe8ff',
  blue200: '#b9d0ff',
  blue300: '#90b4ff',
  blue400: '#6290ff',
  blue500: '#436afa',
  blue600: '#294fe4',
  blue700: '#203fc4',
  blue800: '#1f3799',
  blue900: '#1d3177',
  blue950: '#141e49',
  white: '#ffffff',
}

function Scene({ id, children }: { id: string; children: ReactNode }) {
  return (
    <svg className="illustration-art" viewBox="0 0 320 220" fill="none" aria-hidden="true">
      <defs>
        <pattern id={`${id}-grid`} width="40" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 0L40 20M0 20L40 0" stroke={c.blue400} strokeOpacity=".16" strokeWidth=".8" />
        </pattern>
        <radialGradient id={`${id}-fade`}>
          <stop offset=".42" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="320" height="220" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-mask)`}>
        <rect width="320" height="220" fill={`url(#${id}-grid)`} />
        <path
          d="M-20 30L340 210M-20 210L340 30"
          stroke={c.blue400}
          strokeOpacity=".22"
          strokeDasharray="4 7"
        />
      </g>
      {children}
    </svg>
  )
}

function Diamond({
  x,
  y,
  w,
  fill = 'none',
  stroke = c.blue400,
  strokeWidth = 1.5,
  dash,
}: {
  x: number
  y: number
  w: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  dash?: string
}) {
  const h = w / 2
  return (
    <path
      d={`M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}Z`}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      strokeLinejoin="round"
    />
  )
}

function Node({
  x,
  y,
  w = 28,
  fill = c.blue100,
  stroke = c.blue500,
  inner = c.white,
}: {
  x: number
  y: number
  w?: number
  fill?: string
  stroke?: string
  inner?: string
}) {
  return (
    <g>
      <Diamond x={x} y={y} w={w} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <Diamond x={x} y={y} w={w * 0.42} fill={inner} stroke={stroke} strokeWidth={1} />
    </g>
  )
}

function Window({
  x,
  y,
  w,
  h,
  fill = c.blue50,
  stroke = c.blue400,
  strong = false,
  check = false,
}: {
  x: number
  y: number
  w: number
  h: number
  fill?: string
  stroke?: string
  strong?: boolean
  check?: boolean
}) {
  const bar = Math.min(13, Math.round(h * 0.32))
  const body = h - bar
  const titleColor = strong ? c.white : c.blue600
  const ruleColor = strong ? c.blue300 : c.blue200
  const dotColor = strong ? c.blue200 : c.blue400
  const lineColor = strong ? c.blue100 : c.blue400
  const centerY = y + bar + body / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="5" fill={fill} stroke={stroke} strokeWidth="1.5" />
      <path d={`M${x} ${y + bar}H${x + w}`} stroke={ruleColor} strokeWidth="1" />
      <path
        d={`M${x + 7} ${y + Math.round(bar / 2) - 1}h${Math.min(12, w * 0.28)}`}
        stroke={titleColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx={x + w - 8} cy={y + Math.round(bar / 2) - 1} r="1.5" fill={dotColor} />
      {check ? (
        <path
          d={`M${x + w / 2 - 6} ${centerY}l4 4 8-9`}
          stroke={strong ? c.white : c.blue600}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : body >= 20 ? (
        <>
          <path
            d={`M${x + 8} ${y + bar + 8}h${w - 22}`}
            stroke={lineColor}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d={`M${x + 8} ${y + bar + 14}h${Math.max(8, w - 32)}`}
            stroke={strong ? c.blue200 : c.blue300}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : body >= 12 ? (
        <path
          d={`M${x + 8} ${centerY}h${Math.max(8, w - 24)}`}
          stroke={lineColor}
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".8"
        />
      ) : null}
    </g>
  )
}

function Plus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d={`M${x - 5 * s} ${y}h${10 * s}m${-5 * s} ${-5 * s}v${10 * s}`}
      stroke={c.blue400}
      strokeWidth={1.6}
      strokeLinecap="round"
      opacity=".8"
    />
  )
}

function ApplicationStack() {
  return (
    <Scene id="app">
      <path
        d="M112 48V190M208 48V190"
        stroke={c.blue300}
        strokeOpacity=".35"
        strokeWidth="1.1"
        strokeDasharray="4 6"
      />
      <Diamond x={160} y={162} w={144} fill={c.blue900} stroke={c.blue400} strokeWidth={1.6} />
      <g fill={c.blue700} stroke={c.blue300} strokeWidth="1.2" strokeLinejoin="round">
        <path d="M128 157L140 162L128 167L116 162Z" />
        <path d="M160 163L172 168L160 173L148 168Z" />
        <path d="M192 157L204 162L192 167L180 162Z" />
      </g>
      <path d="M128 162L160 168L192 162" stroke={c.blue300} strokeWidth="1.2" opacity=".65" />
      <Diamond x={160} y={116} w={116} fill={c.blue600} stroke={c.blue300} strokeWidth={1.6} />
      <path
        d="M136 116L160 104M146 121L172 108M152 106L168 98"
        stroke={c.blue100}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity=".85"
      />
      <Diamond x={160} y={70} w={92} fill={c.blue50} stroke={c.blue400} strokeWidth={1.6} />
      <Window x={146} y={60} w={28} h={20} stroke={c.blue600} />
      <Plus x={54} y={58} />
      <Plus x={268} y={170} s={0.85} />
      <Plus x={64} y={180} s={0.75} />
    </Scene>
  )
}

function Deployment() {
  return (
    <Scene id="deploy">
      <Diamond x={238} y={88} w={84} fill={c.blue100} stroke={c.blue500} strokeWidth={1.6} />
      <Diamond x={238} y={88} w={62} stroke={c.blue300} dash="3 4" />
      <rect
        x="224"
        y="77"
        width="28"
        height="7"
        rx="2"
        fill={c.white}
        stroke={c.blue600}
        strokeWidth="1.2"
      />
      <rect
        x="224"
        y="91"
        width="28"
        height="7"
        rx="2"
        fill={c.white}
        stroke={c.blue600}
        strokeWidth="1.2"
      />
      <circle cx="247" cy="80.5" r="1.2" fill={c.blue500} />
      <circle cx="247" cy="94.5" r="1.2" fill={c.blue500} />
      <Window x={62} y={104} w={62} h={42} />
      <path
        d="M130 130C160 130 176 118 198 106"
        stroke={c.blue500}
        strokeWidth="1.8"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />
      <path d="M197 100l7 6-8 5" stroke={c.blue600} strokeWidth="1.8" strokeLinecap="round" />
      <Plus x={50} y={64} />
      <Plus x={276} y={166} s={0.85} />
      <Plus x={64} y={178} s={0.75} />
    </Scene>
  )
}

function Marketplace() {
  const marks = [
    { x: 96, y: 50, w: 42, h: 30 },
    { x: 154, y: 38, w: 48, h: 34, selected: true },
    { x: 216, y: 54, w: 42, h: 30 },
    { x: 118, y: 104, w: 42, h: 30 },
    { x: 184, y: 100, w: 42, h: 30 },
  ]
  return (
    <Scene id="market">
      <Diamond x={160} y={96} w={196} stroke={c.blue200} dash="4 6" />
      {marks.map(({ x, y, w, h, selected }) => (
        <Window
          key={`${x}-${y}`}
          x={x}
          y={y}
          w={w}
          h={h}
          fill={selected ? c.blue600 : c.blue50}
          stroke={selected ? c.blue200 : c.blue400}
          strong={selected}
          check={selected}
        />
      ))}
      <Plus x={42} y={68} />
      <Plus x={278} y={156} s={0.85} />
      <Plus x={48} y={166} s={0.75} />
    </Scene>
  )
}

function ControlPanel() {
  return (
    <Scene id="panel">
      <path
        d="M58 162V52a8 8 0 0 1 8-8h188a8 8 0 0 1 8 8v110"
        stroke={c.blue400}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="58"
        y="44"
        width="204"
        height="26"
        rx="8"
        fill={c.blue100}
        stroke={c.blue400}
        strokeWidth="1.5"
      />
      <path d="M72 57h26m8 0h12" stroke={c.blue600} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="244" cy="57" r="2.5" fill={c.blue500} />
      <Window x={78} y={84} w={56} h={34} />
      <Window x={102} y={128} w={56} h={34} />
      <path
        d="M160 146C186 146 190 122 208 110"
        stroke={c.blue400}
        strokeWidth="1.5"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />
      <path d="M222 94L248 110L222 126M222 94V126" stroke={c.blue300} strokeWidth="1.2" />
      <Node x={222} y={94} w={26} />
      <Node x={248} y={110} w={24} />
      <Node x={222} y={126} w={24} />
      <Plus x={38} y={48} />
      <Plus x={284} y={174} s={0.85} />
    </Scene>
  )
}

function Server() {
  return (
    <Scene id="server">
      <path
        d="M124 82V190M196 82V190"
        stroke={c.blue300}
        strokeOpacity=".35"
        strokeWidth="1.1"
        strokeDasharray="4 6"
      />
      <Diamond x={160} y={108} w={112} stroke={c.blue300} dash="4 6" />
      <Diamond x={160} y={128} w={140} stroke={c.blue300} dash="4 6" />
      <Diamond x={160} y={150} w={170} fill={c.blue50} stroke={c.blue400} strokeWidth={1.8} />
      <Diamond x={160} y={150} w={138} stroke={c.blue200} strokeWidth={1.1} />
      <path d="M132 144L160 160L188 144" stroke={c.blue300} strokeWidth="1.2" />
      <Node x={132} y={144} w={28} />
      <Node x={188} y={144} w={28} />
      <Node x={160} y={160} w={30} />
      <Plus x={48} y={70} />
      <Plus x={274} y={176} s={0.85} />
      <Plus x={62} y={178} s={0.75} />
    </Scene>
  )
}

function Container() {
  return (
    <Scene id="container">
      <Diamond x={160} y={112} w={160} fill={c.blue50} stroke={c.blue400} strokeWidth={1.8} />
      <Diamond x={160} y={112} w={130} stroke={c.blue300} dash="4 5" />
      <path
        d="M106 92L98 87M214 92L222 87M106 132L98 137M214 132L222 137"
        stroke={c.blue500}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <Window x={128} y={88} w={64} h={48} fill={c.white} stroke={c.blue600} check />
      <Plus x={48} y={72} />
      <Plus x={274} y={170} s={0.85} />
      <Plus x={64} y={180} s={0.75} />
    </Scene>
  )
}

function Backup() {
  return (
    <Scene id="backup">
      <path
        d="M72 120v26c0 7.7 16.1 14 36 14s36-6.3 36-14v-26Z"
        fill={c.blue50}
        stroke={c.blue500}
        strokeWidth="1.6"
      />
      <ellipse cx="108" cy="120" rx="36" ry="14" fill={c.blue100} stroke={c.blue500} strokeWidth="1.6" />
      <ellipse cx="108" cy="120" rx="19" ry="7" fill="none" stroke={c.blue400} strokeWidth="1.2" />
      <ellipse cx="108" cy="127" rx="28" ry="10.5" fill="none" stroke={c.blue300} strokeWidth="1.1" />
      <Diamond x={226} y={112} w={82} fill={c.blue100} stroke={c.blue600} strokeWidth={1.6} />
      <Diamond x={226} y={112} w={62} stroke={c.blue300} dash="3 4" />
      <path d="M217 112l6 6 12-13" stroke={c.blue600} strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M148 132C170 142 192 134 204 124"
        stroke={c.blue500}
        strokeWidth="1.8"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />
      <path d="M198 121l9 2-3 8" stroke={c.blue600} strokeWidth="1.8" strokeLinecap="round" />
      <Plus x={46} y={78} />
      <Plus x={278} y={162} s={0.85} />
      <Plus x={62} y={178} s={0.75} />
    </Scene>
  )
}

function Connector() {
  return (
    <Scene id="connect">
      <Window x={54} y={98} w={56} h={40} />
      <Diamond x={264} y={118} w={72} fill={c.blue100} stroke={c.blue500} strokeWidth={1.6} />
      <Node x={264} y={118} w={26} fill={c.blue50} stroke={c.blue500} />
      <Diamond x={160} y={54} w={52} fill={c.blue50} stroke={c.blue400} dash="4 5" />
      <g
        transform="translate(160 54) scale(0.65) translate(-12 -12)"
        stroke={c.blue500}
        strokeWidth="1.8"
        strokeLinejoin="round"
      >
        <path d="M7 19h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.6A5 5 0 0 0 7 19Z" />
      </g>
      <path
        d="M160 87V71"
        stroke={c.blue400}
        strokeWidth="1.5"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />
      <path d="M116 118H128M192 118H222" stroke={c.blue400} strokeWidth="1.5" strokeLinecap="round" />
      <Diamond x={160} y={118} w={54} fill={c.blue600} stroke={c.blue200} strokeWidth={1.6} />
      <g
        transform="translate(160 118) scale(0.5) translate(-12 -12)"
        stroke={c.white}
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <circle cx="4" cy="12" r="2" />
        <circle cx="20" cy="12" r="2" />
        <path d="M10 12h4" />
      </g>
      <Plus x={42} y={64} />
      <Plus x={278} y={176} s={0.85} />
      <Plus x={58} y={176} s={0.75} />
    </Scene>
  )
}

function Assistant() {
  return (
    <Scene id="assistant">
      <path
        d="M48 164V54a7 7 0 0 1 7-7h116a7 7 0 0 1 7 7v110"
        stroke={c.blue400}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <rect
        x="48"
        y="47"
        width="130"
        height="22"
        rx="7"
        fill={c.blue100}
        stroke={c.blue400}
        strokeWidth="1.5"
      />
      <path d="M62 58h20m6 0h8" stroke={c.blue600} strokeWidth="2" strokeLinecap="round" />
      <circle cx="160" cy="58" r="2" fill={c.blue500} />
      <g strokeLinecap="round">
        <circle cx="66" cy="88" r="3" fill={c.blue500} />
        <path d="M78 88h52" stroke={c.blue500} strokeWidth="3" />
        <circle cx="66" cy="112" r="3" fill={c.blue200} />
        <path d="M78 112h38" stroke={c.blue300} strokeWidth="3" />
        <circle cx="66" cy="136" r="3" fill={c.blue200} />
        <path d="M78 136h46" stroke={c.blue300} strokeWidth="3" />
      </g>
      <path
        d="M178 98C190 98 194 90 198 84"
        stroke={c.blue400}
        strokeWidth="1.6"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle
        cx="222"
        cy="84"
        r="20"
        fill={c.blue50}
        stroke={c.blue500}
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
      <g
        transform="translate(222 84) scale(0.7) translate(-12 -12)"
        stroke={c.blue600}
        strokeWidth="1.8"
        strokeLinejoin="round"
      >
        <path d="M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-4 3v-3H7a2 2 0 0 1-2-2z" />
        <path d="M9 10h6M9 13h4" strokeLinecap="round" />
      </g>
      <path
        d="M222 108V118"
        stroke={c.blue400}
        strokeWidth="1.6"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <rect
        x="202"
        y="122"
        width="52"
        height="30"
        rx="5"
        fill={c.blue50}
        stroke={c.blue500}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <path d="M212 132h30M212 138h20" stroke={c.blue600} strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M258 137H271"
        stroke={c.blue400}
        strokeWidth="1.6"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle cx="284" cy="137" r="13" fill={c.blue100} stroke={c.blue600} strokeWidth="1.6" />
      <path
        d="M278 137l4 4 8-8"
        stroke={c.blue600}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Plus x={38} y={44} />
      <Plus x={54} y={184} s={0.75} />
    </Scene>
  )
}

function Monitoring() {
  return (
    <Scene id="monitor">
      <path
        d="M48 164V56a8 8 0 0 1 8-8h208a8 8 0 0 1 8 8v108"
        stroke={c.blue400}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M66 82h196M66 110h196M66 138h196"
        stroke={c.blue200}
        strokeOpacity=".7"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <path d="M66 150H262" stroke={c.blue300} strokeWidth="1.2" />
      <path
        d="M68 138C92 138 106 112 128 116C150 120 162 86 188 92C212 98 226 116 258 100"
        stroke={c.blue500}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="128" cy="116" r="3.5" fill={c.blue50} stroke={c.blue500} strokeWidth="1.5" />
      <circle cx="188" cy="92" r="4" fill={c.blue100} stroke={c.blue600} strokeWidth="1.5" />
      <circle cx="258" cy="100" r="3.5" fill={c.blue50} stroke={c.blue500} strokeWidth="1.5" />
      <path d="M188 82V150" stroke={c.blue300} strokeWidth="1.2" strokeDasharray="3 4" opacity=".8" />
      <Plus x={36} y={54} />
      <Plus x={284} y={174} s={0.85} />
    </Scene>
  )
}

const illustrations = [
  {
    id: 'app',
    title: 'Application stack',
    note: 'App, runtime and infrastructure shown as open layered planes.',
    Art: ApplicationStack,
  },
  {
    id: 'deploy',
    title: 'Deployment',
    note: 'An application moving onto a target server.',
    Art: Deployment,
  },
  {
    id: 'market',
    title: 'Marketplace',
    note: 'Comparing applications before choosing one.',
    Art: Marketplace,
  },
  {
    id: 'panel',
    title: 'Control panel',
    note: 'Apps and infrastructure connected in one view.',
    Art: ControlPanel,
  },
  {
    id: 'server',
    title: 'Server',
    note: 'An infrastructure host shown as an open frame with resource nodes.',
    Art: Server,
  },
  {
    id: 'container',
    title: 'Container runtime',
    note: 'An application packaged inside its runtime.',
    Art: Container,
  },
  {
    id: 'backup',
    title: 'Storage and backup',
    note: 'A storage volume copied into a snapshot.',
    Art: Backup,
  },
  {
    id: 'connect',
    title: 'Connector',
    note: 'Two resources linked through a provider.',
    Art: Connector,
  },
  {
    id: 'assistant',
    title: 'AI assistant',
    note: 'An assistant that reads state and proposes a step.',
    Art: Assistant,
  },
  {
    id: 'monitor',
    title: 'Monitoring',
    note: 'Readings and status for running resources.',
    Art: Monitoring,
  },
] as const

function serializeIllustration(title: string, svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', '320')
  clone.setAttribute('height', '220')
  clone.removeAttribute('class')
  clone.removeAttribute('aria-hidden')
  const titleElement = document.createElementNS('http://www.w3.org/2000/svg', 'title')
  titleElement.textContent = title
  clone.insertBefore(titleElement, clone.firstChild)
  const source = new XMLSerializer().serializeToString(clone)
  return `<?xml version="1.0" encoding="UTF-8"?>\n${source}`
}

function IllustrationCard({ id, title, note, Art }: (typeof illustrations)[number]) {
  const frame = useRef<HTMLDivElement>(null)
  return (
    <figure className="illustration-card">
      <div className="illustration-frame" ref={frame}>
        <Art />
      </div>
      <figcaption>
        <div className="illustration-caption">
          <strong>{title}</strong>
          <span>{note}</span>
        </div>
        <AssetDownload
          className="illustration-download"
          fileName={`websoft9-illustration-${id}`}
          width={320}
          height={220}
          name={title}
          ariaLabel={`Download ${title}`}
          title={`Download ${title}`}
          svgSource={() => {
            const svg = frame.current?.querySelector('svg')
            if (!svg) throw new Error('The illustration is unavailable.')
            return serializeIllustration(title, svg)
          }}
        >
          <Download size={20} aria-hidden="true" />
        </AssetDownload>
      </figcaption>
    </figure>
  )
}

export function IllustrationGallery() {
  return (
    <div className="illustration-gallery">
      {illustrations.map((item) => (
        <IllustrationCard key={item.id} {...item} />
      ))}
    </div>
  )
}
