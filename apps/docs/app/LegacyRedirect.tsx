'use client'
import { useEffect } from 'react'

export default function LegacyRedirect({ to }: { to: string }) {
  useEffect(() => {
    const target = new URL(to, location.origin)
    target.search = location.search
    if (location.hash) target.hash = location.hash
    location.replace(target.href)
  }, [to])
  return (
    <main>
      <a href={to}>Continue to the documentation</a>
    </main>
  )
}
