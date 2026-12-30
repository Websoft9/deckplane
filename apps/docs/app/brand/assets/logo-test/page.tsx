/// <reference types="next/image-types/global" />

import Image from 'next/image'
import comparison from './comparison.png'
import './preview.css'

export const metadata = {
  title: 'Websoft9 logo test · Deckplane',
  robots: { index: false, follow: false },
}

export default function LogoTestPage() {
  return (
    <main className="home logo-test-preview">
      <p>
        <a href="/brand/assets/logo/">Back to the logo guide</a>
      </p>
      <h1>Websoft9 logo test: Direction C</h1>
      <p>
        Temporary review of the open ring, isometric stack, and horizontal lockup. The comparison
        shows the current logo and the proposed refinement on light and dark surfaces, with
        monochrome samples at 16, 24, and 32 px.
      </p>
      <Image
        src={comparison}
        alt="The current logo is on the left. Direction C on the right uses a wider ring opening, a smaller symbol, and blue gradients tuned for each background. Below, the compact symbol uses one middle band instead of two."
        unoptimized
      />
      <p>
        <a href={comparison.src}>View the full-size comparison image</a>
      </p>
    </main>
  )
}
