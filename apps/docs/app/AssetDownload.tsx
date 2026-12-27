'use client'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Dialog as D } from 'radix-ui'
import { X } from 'lucide-react'
import { Button, Field, Input } from '@websoft9/ui'
import './asset-download.css'

type AssetDownloadProps = {
  name: string
  fileName: string
  width: number
  height: number
  href?: string
  svgSource?: () => string
  className?: string
  ariaLabel?: string
  title?: string
  triggerVariant?: 'primary' | 'outline' | 'ghost' | 'danger'
  children: ReactNode
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.style.display = 'none'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function serializeSvg(svgText: string, width: number, height: number) {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml')
  const root = doc.documentElement
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror'))
    throw new Error('The SVG file could not be read.')
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  root.setAttribute('width', String(width))
  root.setAttribute('height', String(height))
  return new XMLSerializer().serializeToString(root)
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The SVG could not be rendered.'))
    image.src = url
  })
}

async function renderPng(svgText: string, width: number, height: number) {
  const url = URL.createObjectURL(
    new Blob([serializeSvg(svgText, width, height)], {
      type: 'image/svg+xml;charset=utf-8',
    }),
  )
  try {
    const image = await loadImage(url)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('The PNG could not be created.')
    context.drawImage(image, 0, 0, width, height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('The PNG could not be created.'))),
        'image/png',
      )
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function AssetDownload({
  name,
  fileName,
  width: baseWidth,
  height: baseHeight,
  href,
  svgSource,
  className,
  ariaLabel,
  title,
  triggerVariant,
  children,
}: AssetDownloadProps) {
  const [open, setOpen] = useState(false)
  const [format, setFormat] = useState<'png' | 'svg'>('png')
  const [widthInput, setWidthInput] = useState(String(baseWidth))
  const [heightInput, setHeightInput] = useState(String(baseHeight))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const anchorRef = useRef<HTMLAnchorElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  const formatName = `${id}-format`

  useEffect(() => {
    if (!open) return
    setFormat('png')
    setWidthInput(String(baseWidth))
    setHeightInput(String(baseHeight))
    setBusy(false)
    setError(null)
  }, [open, baseWidth, baseHeight])

  const parsedWidth = Number(widthInput)
  const parsedHeight = Number(heightInput)
  const widthValid = Number.isInteger(parsedWidth) && parsedWidth > 0
  const heightValid = Number.isInteger(parsedHeight) && parsedHeight > 0
  const validSize = widthValid && heightValid

  function changeWidth(value: string) {
    setWidthInput(value)
    setError(null)
    const next = Number(value)
    if (Number.isInteger(next) && next > 0)
      setHeightInput(String(Math.max(1, Math.round((next * baseHeight) / baseWidth))))
  }

  function changeHeight(value: string) {
    setHeightInput(value)
    setError(null)
    const next = Number(value)
    if (Number.isInteger(next) && next > 0)
      setWidthInput(String(Math.max(1, Math.round((next * baseWidth) / baseHeight))))
  }

  function downloadSvg() {
    setFormat('svg')
    setError(null)
    try {
      if (svgSource) {
        const source = svgSource()
        saveBlob(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }), `${fileName}.svg`)
      } else if (href) {
        const link = document.createElement('a')
        link.href = href
        link.download = `${fileName}.svg`
        link.style.display = 'none'
        document.body.append(link)
        link.click()
        link.remove()
      } else {
        throw new Error('The SVG source is unavailable.')
      }
      setOpen(false)
    } catch {
      setError('The SVG file could not be downloaded.')
    }
  }

  async function downloadPng() {
    if (!validSize || busy) return
    setBusy(true)
    setError(null)
    try {
      const source = svgSource
        ? svgSource()
        : href
          ? await fetch(href).then((response) => {
              if (!response.ok) throw new Error('The SVG file could not be read.')
              return response.text()
            })
          : null
      if (!source) throw new Error('The SVG source is unavailable.')
      await document.fonts?.ready
      const png = await renderPng(source, parsedWidth, parsedHeight)
      saveBlob(png, `${fileName}.png`)
      setOpen(false)
    } catch {
      setError('The PNG file could not be created. Try another size.')
    } finally {
      setBusy(false)
    }
  }

  const triggerProps = {
    className,
    'aria-label': ariaLabel,
    title,
    'data-variant': triggerVariant,
  }

  return (
    <>
      {href ? (
        <a
          {...triggerProps}
          ref={anchorRef}
          href={href}
          download
          onClick={(event) => {
            event.preventDefault()
            setOpen(true)
          }}
        >
          {children}
        </a>
      ) : (
        <button
          {...triggerProps}
          ref={buttonRef}
          type="button"
          onClick={() => setOpen(true)}
        >
          {children}
        </button>
      )}
      <D.Root open={open} onOpenChange={setOpen}>
        <D.Portal>
          <D.Overlay className="w9-overlay" />
          <D.Content
            className="w9-dialog asset-download-dialog"
            data-w9="documentation"
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              ;(href ? anchorRef : buttonRef).current?.focus()
            }}
          >
            <D.Title className="w9-title">Download {name}</D.Title>
            <D.Close className="w9-close" aria-label="Close">
              <X size={18} aria-hidden="true" />
            </D.Close>
            <D.Description className="asset-download-description">
              Choose a format for {fileName}. SVG downloads immediately. PNG lets you set the
              pixel size with the aspect ratio locked.
            </D.Description>
            <fieldset className="asset-download-formats">
              <legend>Format</legend>
              <label className="asset-download-option">
                <input
                  type="radio"
                  name={formatName}
                  value="png"
                  checked={format === 'png'}
                  onChange={() => {
                    setFormat('png')
                    setError(null)
                  }}
                />
                <span>
                  <strong>PNG</strong>
                  <small>Set pixel dimensions</small>
                </span>
              </label>
              <label className="asset-download-option">
                <input
                  type="radio"
                  name={formatName}
                  value="svg"
                  checked={format === 'svg'}
                  onChange={downloadSvg}
                />
                <span>
                  <strong>SVG</strong>
                  <small>Vector · downloads immediately</small>
                </span>
              </label>
            </fieldset>
            {format === 'png' && (
              <>
                <div className="asset-download-size">
                  <Field
                    id={`${id}-width`}
                    label="Width (px)"
                    required
                    error={widthValid ? undefined : 'Enter a whole number greater than 0.'}
                  >
                    {(fieldProps) => (
                      <Input
                        {...fieldProps}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        step={1}
                        value={widthInput}
                        onChange={(event) => changeWidth(event.target.value)}
                      />
                    )}
                  </Field>
                  <Field
                    id={`${id}-height`}
                    label="Height (px)"
                    required
                    error={heightValid ? undefined : 'Enter a whole number greater than 0.'}
                  >
                    {(fieldProps) => (
                      <Input
                        {...fieldProps}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        step={1}
                        value={heightInput}
                        onChange={(event) => changeHeight(event.target.value)}
                      />
                    )}
                  </Field>
                </div>
                <p className="asset-download-ratio">
                  Aspect ratio locked · {baseWidth} × {baseHeight}
                </p>
              </>
            )}
            {error && (
              <p className="asset-download-error" role="alert">
                {error}
              </p>
            )}
            <div className="asset-download-actions">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              {format === 'png' && (
                <Button
                  type="button"
                  onClick={() => void downloadPng()}
                  disabled={busy || !validSize}
                >
                  {busy ? 'Creating PNG…' : 'Download PNG'}
                </Button>
              )}
            </div>
          </D.Content>
        </D.Portal>
      </D.Root>
    </>
  )
}
