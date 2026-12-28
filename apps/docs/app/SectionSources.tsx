import entries from '../.content/pages.json'
import './section-sources.css'

type Source = {
  layout: string
  origin: 'local' | 'third-party'
  provider: string
  source: string
  revision: string
  license: string
  adaptation: 'original' | 'theme' | 'style' | 'composition' | 'custom'
  status: 'local-example' | 'candidate' | 'adapted' | 'adopted'
}

export function SectionSources({ page }: { page: string }) {
  const entry = entries.find((item) => item.key === page) as { sources?: Source[] } | undefined
  const sources = entry?.sources ?? []
  if (!sources.length) return null
  return (
    <div className="section-sources" aria-label="Section sources">
      {sources.map((source) => (
        <article className="section-source" key={`${source.layout}-${source.provider}-${source.source}`}>
          <header>
            <p className="section-source-title">{source.layout}</p>
            <code>{source.status}</code>
          </header>
          <dl>
            <div>
              <dt>Provider</dt>
              <dd>
                {source.provider} · {source.origin}
              </dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>
                {/^https?:\/\//.test(source.source) ? (
                  <a href={source.source}>{source.source}</a>
                ) : (
                  <code>{source.source}</code>
                )}
              </dd>
            </div>
            <div>
              <dt>Revision</dt>
              <dd>
                <code>{source.revision}</code>
              </dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>{source.license}</dd>
            </div>
            <div>
              <dt>Adaptation</dt>
              <dd>{source.adaptation}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  )
}
