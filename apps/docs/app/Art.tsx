import { Websoft9Mark } from '@websoft9/brand'
import { Check, MousePointer2, Plus } from 'lucide-react'
export function Stack() {
  return (
    <svg className="stack" viewBox="0 0 500 392" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="top" x1="0" y1="0" x2=".9" y2=".8">
          <stop stopColor="#84baff" />
          <stop offset=".45" stopColor="#497cff" />
          <stop offset="1" stopColor="#2347eb" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#386bfb" />
          <stop offset=".48" stopColor="#234cea" />
          <stop offset=".52" stopColor="#1232c8" />
          <stop offset="1" stopColor="#2e61ff" />
        </linearGradient>
        <linearGradient id="glass" x2=".8" y2="1">
          <stop stopColor="#f4faff" />
          <stop offset=".6" stopColor="#c7ddff" />
          <stop offset="1" stopColor="#93b8ff" />
        </linearGradient>
        <linearGradient id="rim">
          <stop stopColor="#a8caff" />
          <stop offset=".47" stopColor="#daeaff" />
          <stop offset=".54" stopColor="#779fff" />
          <stop offset="1" stopColor="#a5caff" />
        </linearGradient>
        <filter id="blur" x="-50%" y="-70%" width="200%" height="250%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <path
          id="tile"
          d="M-136 -8 -16 -74 Q0 -83 16 -74 L136 -8 Q151 0 136 8 L16 74 Q0 83 -16 74 L-136 8 Q-151 0 -136 -8Z"
        />
        <path
          id="side"
          d="M-143.5 0V17 Q-143.5 21 -136 25 L-16 91Q0 100 16 91L136 25Q143.5 21 143.5 17V0Z"
        />
        <pattern id="grid" width="72" height="40" patternUnits="userSpaceOnUse">
          <path d="M0 0L72 40M0 40L72 0" stroke="#759cff" opacity=".32" strokeWidth=".8" />
        </pattern>
        <radialGradient id="fade">
          <stop offset=".4" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="fademask">
          <ellipse cx="250" cy="200" rx="340" ry="240" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#fademask)">
        <path fill="url(#grid)" d="M-100 -40H600V460H-100Z" />
        <path
          d="M-20 50L520 350M-20 350L520 50M-20 130L520 430M-20 270L520 -30"
          stroke="#5584ff"
          strokeDasharray="4 6"
          opacity=".55"
        />
      </g>
      <g transform="translate(250 266)">
        <use href="#tile" y="31" fill="#3861d3" opacity=".26" filter="url(#blur)" />
        {[0, -65, -130].map((y, i) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <use href="#side" fill={i === 2 ? 'url(#edge)' : 'url(#rim)'} stroke="#83acff" />
            <use
              href="#tile"
              fill={i === 2 ? 'url(#top)' : 'url(#glass)'}
              stroke="white"
              strokeWidth="1.6"
            />
            {i !== 2 && (
              <>
                <use href="#tile" transform="scale(.94)" stroke="white" />
                <use
                  href="#tile"
                  transform="translate(0 -16) scale(.82)"
                  fill="#2b59f8"
                  opacity=".4"
                  filter="url(#blur)"
                />
              </>
            )}
          </g>
        ))}
        <g transform="matrix(.91 .5 -.91 .5 0 -130) translate(-59 -64)">
          <Websoft9Mark width={118} height={128} tone="white" />
        </g>
      </g>
      {[
        [66, 178, 1],
        [421, 95, 0.78],
        [400, 281, 0.53],
        [142, 54, 0.38],
      ].map(([x, y, s]) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          stroke="#5082ff"
          strokeWidth="1.25"
          strokeLinejoin="round"
        >
          <path d="M0 -23L21 -11V12L0 24L-21 12V-11Z" fill="#e2efff" />
          <path d="M0 1L21 -11V12L0 24Z" fill="#90b8ff" />
          <path d="M0 1L-21 -11V12L0 24Z" fill="#c5ddff" />
          <path d="M0 -23V0M-21 12L0 0L21 12" strokeDasharray="3 3" opacity=".65" />
        </g>
      ))}
      {[
        [34, 240],
        [430, 180],
        [106, 320],
        [322, 40],
      ].map(([x, y]) => (
        <path key={x} d={`M${x - 5} ${y}h10m-5 -5v10`} stroke="#5682ff" strokeWidth="1.8" />
      ))}
    </svg>
  )
}
export function Illustration({ id }: { id: string }) {
  return (
    <div className={'art ' + id} aria-hidden="true">
      {id === 'brand' ? (
        <div className="fan">
          {['#a18aff', '#4cbbd9', '#3363f6'].map((c, i) => (
            <div key={c} style={{ transform: `rotate(${i * 31 - 39}deg)` }}>
              <i style={{ background: c }} />
              <i style={{ background: c, opacity: 0.68 }} />
              <i style={{ background: c, opacity: 0.36 }} />
              <em />
            </div>
          ))}
        </div>
      ) : id === 'product' ? (
        <div className="kit">
          <b>
            <Plus size={16} />
            Button
          </b>
          <i />
          <span>
            <Check size={15} strokeWidth={3} />
          </span>
          <em />
          <MousePointer2 size={33} fill="#182341" stroke="white" />
        </div>
      ) : (
        <div className="wire">
          <b>•••</b>
          <i />
          <div>
            <em />
            <em />
            <span />
          </div>
        </div>
      )}
    </div>
  )
}

export function LayeredStack() {
  return (
    <svg className="stack" viewBox="0 0 500 392" fill="none" aria-hidden="true">
      <defs>
        <pattern id="layers-grid" width="56" height="28" patternUnits="userSpaceOnUse">
          <path d="M0 0L56 28M0 28L56 0" stroke="#6290ff" strokeOpacity=".16" strokeWidth=".8" />
        </pattern>
        <radialGradient id="layers-fade">
          <stop offset=".4" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="layers-mask">
          <rect width="500" height="392" fill="url(#layers-fade)" />
        </mask>
      </defs>
      <g mask="url(#layers-mask)">
        <rect width="500" height="392" fill="url(#layers-grid)" />
        <path
          d="M0 128L500 378M0 264L500 14"
          stroke="#6290ff"
          strokeOpacity=".22"
          strokeDasharray="4 7"
        />
      </g>
      <path
        d="M250 24V368"
        stroke="#90b4ff"
        strokeOpacity=".45"
        strokeWidth="1.2"
        strokeDasharray="4 7"
      />

      <g strokeLinejoin="round">
        <path d="M250 213L380 278L250 343L120 278Z" fill="#1d3177" stroke="#6290ff" strokeWidth="2" />
        <path
          d="M250 229L354 278L250 327L146 278Z"
          stroke="#6290ff"
          strokeOpacity=".5"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <path d="M198 302L250 324L302 302" stroke="#6290ff" strokeWidth="1.4" strokeOpacity=".8" />
        <g stroke="#90b4ff" strokeWidth="1.4">
          <path d="M198 294L216 302L198 310L180 302Z" fill="#203fc4" />
          <path d="M302 294L320 302L302 310L284 302Z" fill="#203fc4" />
          <path d="M250 314L270 324L250 334L230 324Z" fill="#90b4ff" stroke="#dbe8ff" />
        </g>

        <path d="M250 145L356 198L250 251L144 198Z" fill="#294fe4" stroke="#90b4ff" strokeWidth="2" />
        <path
          d="M190 210L232 232M244 238L270 251M310 210L268 232M256 238L230 251"
          stroke="#b9d0ff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeOpacity=".85"
        />

        <path d="M250 79L332 120L250 161L168 120Z" fill="#dbe8ff" stroke="#6290ff" strokeWidth="2" />
        <g transform="matrix(1 .5 -1 .5 250 79)">
          <rect
            x="24"
            y="24"
            width="34"
            height="34"
            rx="5"
            fill="#ffffff"
            stroke="#294fe4"
            strokeWidth="1.4"
          />
          <path d="M24 34H58" stroke="#b9d0ff" strokeWidth="1" />
          <path d="M30 29H42" stroke="#294fe4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="52" cy="29" r="1.5" fill="#6290ff" />
          <path
            d="M34 46L40 52L51 40"
            stroke="#294fe4"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <path
        d="M64 88h12m-6-6v12M422 310h12m-6-6v12M72 332h8m-4-4v8"
        stroke="#6290ff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity=".8"
      />
    </svg>
  )
}
