import type { ReactNode } from 'react'
import './industrial.css'

const blue = {
  50: '#eff5ff',
  100: '#dbe8ff',
  200: '#b9d0ff',
  300: '#90b4ff',
  400: '#6290ff',
  500: '#436afa',
  600: '#294fe4',
  700: '#203fc4',
  800: '#1f3799',
  900: '#1d3177',
  950: '#141e49',
  white: '#ffffff',
} as const

const size = 126
const thickness = 11
const top = { x: 200, y: 18 }
const middle = { x: 200, y: 122 }
const bottom = { x: 200, y: 226 }

function Slab({
  origin,
  face,
  left,
  right,
  stroke,
  children,
}: {
  origin: { x: number; y: number }
  face: string
  left: string
  right: string
  stroke: string
  children?: ReactNode
}) {
  const { x, y } = origin
  const half = size / 2
  return (
    <g>
      <path
        d={`M${x - size} ${y + half}L${x} ${y + size}L${x} ${y + size + thickness}L${x - size} ${y + half + thickness}Z`}
        fill={left}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d={`M${x + size} ${y + half}L${x} ${y + size}L${x} ${y + size + thickness}L${x + size} ${y + half + thickness}Z`}
        fill={right}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d={`M${x} ${y}L${x + size} ${y + half}L${x} ${y + size}L${x - size} ${y + half}Z`}
        fill={face}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {children}
    </g>
  )
}

function Plane({ origin, children }: { origin: { x: number; y: number }; children: ReactNode }) {
  return <g transform={`matrix(1 .5 -1 .5 ${origin.x} ${origin.y})`}>{children}</g>
}

function AppCard({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="36" height="36" rx="6" fill={blue[50]} stroke={blue[300]} strokeWidth="1" />
      <path d="M0 14h36" stroke={blue[200]} strokeWidth="1" />
      <path d="M8 8h12" stroke={blue[600]} strokeWidth="2" strokeLinecap="round" />
      <circle cx="29" cy="8" r="1.6" fill={blue[400]} />
      <path
        d="M8 21h20M8 27h13"
        stroke={blue[400]}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity=".85"
      />
    </g>
  )
}

function Cube({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <path d="M-11 -5.5L0 0L0 7L-11 1.5Z" fill={blue[600]} stroke={blue[400]} strokeWidth="1" />
      <path d="M11 -5.5L0 0L0 7L11 1.5Z" fill={blue[700]} stroke={blue[400]} strokeWidth="1" />
      <path d="M0 -11L11 -5.5L0 0L-11 -5.5Z" fill={blue[200]} stroke={blue[50]} strokeWidth="1.1" />
    </g>
  )
}

function Disk({
  x,
  y,
  rx = 18,
  ry = 7,
  h = 6,
}: {
  x: number
  y: number
  rx?: number
  ry?: number
  h?: number
}) {
  return (
    <g>
      <path
        d={`M${x - rx} ${y}H${x + rx}V${y + h}H${x - rx}Z`}
        fill={blue[700]}
        stroke={blue[400]}
        strokeWidth="1"
      />
      <ellipse cx={x} cy={y + h} rx={rx} ry={ry} fill={blue[700]} stroke={blue[400]} strokeWidth="1" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={blue[100]} stroke={blue[50]} strokeWidth="1.2" />
      <ellipse
        cx={x}
        cy={y}
        rx={rx * 0.56}
        ry={ry * 0.56}
        fill="none"
        stroke={blue[500]}
        strokeOpacity=".6"
        strokeWidth="1"
      />
    </g>
  )
}

function NetworkNode({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-10 4L1 -7L12 4"
        stroke={blue[300]}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="-10" cy="4" r="4" fill={blue[50]} stroke={blue[400]} strokeWidth="1" />
      <circle cx="1" cy="-7" r="4.5" fill={blue[100]} stroke={blue[400]} strokeWidth="1" />
      <circle cx="12" cy="4" r="3.5" fill={blue[50]} stroke={blue[400]} strokeWidth="1" />
    </g>
  )
}

function CloudTile({ x, y }: { x: number; y: number }) {
  const half = 23
  const quarter = 11.5
  const height = 5
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path
        d={`M${-half} 0L0 ${quarter}L0 ${quarter + height}L${-half} ${height}Z`}
        fill={blue[800]}
        stroke={blue[400]}
        strokeWidth="1"
      />
      <path
        d={`M${half} 0L0 ${quarter}L0 ${quarter + height}L${half} ${height}Z`}
        fill={blue[950]}
        stroke={blue[400]}
        strokeWidth="1"
      />
      <path
        d={`M0 ${-quarter}L${half} 0L0 ${quarter}L${-half} 0Z`}
        fill={blue[700]}
        stroke={blue[300]}
        strokeWidth="1.1"
      />
      <path
        d="M-9 2c-2.6 0-4.5-1.7-4.5-3.8s1.9-3.8 4.5-3.8c.8-2.4 3-4.1 5.5-4.1 3.1 0 5.7 2.2 6.3 5.1 2.1.2 3.7 1.6 3.7 3.3 0 1.8-1.7 3.3-3.8 3.3Z"
        fill={blue[100]}
        stroke={blue[50]}
        strokeWidth="1"
      />
    </g>
  )
}

function Assembly() {
  return (
    <svg viewBox="0 0 400 372" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="industrial-fade" gradientUnits="userSpaceOnUse" cx="200" cy="190" r="210">
          <stop offset=".35" stopColor={blue.white} />
          <stop offset="1" stopColor={blue.white} stopOpacity="0" />
        </radialGradient>
        <mask id="industrial-mask">
          <rect width="400" height="372" fill="url(#industrial-fade)" />
        </mask>
      </defs>

      <g mask="url(#industrial-mask)" strokeLinecap="round">
        <g stroke={blue[300]} strokeOpacity=".28" strokeWidth=".8">
          <path d="M14 70L386 256M14 130L386 316M386 70L14 256M386 130L14 316" />
        </g>
        <path
          d="M200 6V366"
          stroke={blue[300]}
          strokeOpacity=".35"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
      </g>

      <g strokeLinecap="round" strokeLinejoin="round">
        <Slab origin={bottom} face={blue[900]} left={blue[800]} right={blue[950]} stroke={blue[400]} />

        <g stroke={blue[300]} strokeWidth="1.2" strokeDasharray="3 5" strokeOpacity=".8">
          <path d="M200 170L130 298" />
          <path d="M244 192L246 298" />
          <path d="M156 192L176 304" />
          <path d="M200 214L204 326" />
        </g>

        <NetworkNode x={130} y={298} />
        <Disk x={176} y={292} />
        <Disk x={176} y={303} />
        <Cube x={244} y={296} />
        <Cube x={258} y={303} s={0.68} />
        <CloudTile x={204} y={326} />

        <Slab origin={middle} face={blue[600]} left={blue[500]} right={blue[800]} stroke={blue[300]}>
          <Plane origin={middle}>
            <AppCard x={34} y={34} />
            <AppCard x={78} y={34} />
            <AppCard x={34} y={78} />
            <AppCard x={78} y={78} />
          </Plane>
        </Slab>

        <Slab origin={top} face={blue[50]} left={blue[300]} right={blue[500]} stroke={blue[400]}>
          <Plane origin={top}>
            <rect
              x="20"
              y="20"
              width="86"
              height="86"
              rx="10"
              fill={blue.white}
              stroke={blue[600]}
              strokeWidth="1.4"
            />
            <path d="M20 41H106" stroke={blue[200]} strokeWidth="1" />
            <path d="M30 30H54" stroke={blue[600]} strokeWidth="2" strokeLinecap="round" />
            <circle cx="94" cy="30" r="2" fill={blue[400]} />
            <circle cx="101" cy="30" r="2" fill={blue[200]} />

            <circle cx="31" cy="56" r="2.6" fill={blue[500]} />
            <path d="M41 56H69" stroke={blue[400]} strokeWidth="3" strokeLinecap="round" />
            <circle cx="31" cy="72" r="2.6" fill={blue[200]} />
            <path d="M41 72H59" stroke={blue[200]} strokeWidth="3" strokeLinecap="round" />
            <circle cx="31" cy="88" r="2.6" fill={blue[200]} />
            <path d="M41 88H64" stroke={blue[200]} strokeWidth="3" strokeLinecap="round" />

            <circle cx="88" cy="72" r="15" fill={blue[600]} />
            <path
              d="M81 72L86 77L95 67"
              stroke={blue.white}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Plane>
        </Slab>
      </g>
    </svg>
  )
}

export function IndustrialHero({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="industrial-hero">
      <figcaption>
        <span className="industrial-label">{label}</span>
        {children}
      </figcaption>
      <Assembly />
    </figure>
  )
}
