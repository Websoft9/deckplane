export function svgDimensions(
  svg: string | undefined,
  fallbackWidth: number,
  fallbackHeight: number,
) {
  const match = svg?.match(/viewBox=["']([^"']+)["']/)
  const values = match?.[1].trim().split(/[\s,]+/).map(Number)
  if (
    values?.length === 4 &&
    values.every(Number.isFinite) &&
    values[2] > 0 &&
    values[3] > 0
  )
    return { width: Math.round(values[2]), height: Math.round(values[3]) }
  return { width: fallbackWidth, height: fallbackHeight }
}

export function fileStem(file: string) {
  return file.replace(/\.svg$/i, '')
}
