'use client'
import { useEffect } from 'react'

export default function LegacyRedirect({ to }: { to: string }) {
  useEffect(() => {
    location.replace(to + location.search + location.hash)
  }, [to])
  return (
    <main>
      <a href={to}>Continue to the documentation</a>
    </main>
  )
}
