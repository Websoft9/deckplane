import { buildContent, root } from './content.mjs'
import { watch } from 'node:fs'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'

export default function config(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    let timer
    let pending = Promise.resolve()
    watch(root, { recursive: true, persistent: false }, () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        pending = pending.then(buildContent).catch(console.error)
      }, 100)
    })
  }
  return {
    // Allow the preview proxy origin so the dev client can hydrate and receive HMR.
    allowedDevOrigins: ['**.websoft9.cn'],
    // Static export rejects unknown dynamic params with a 500 in dev.
    // Serve normal 404s locally and enable export for production builds.
    output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
    trailingSlash: true,
    devIndicators: false,
    experimental: { cpus: 2 },
  }
}
