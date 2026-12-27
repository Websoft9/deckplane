import { notFound } from 'next/navigation'
import pages from '../../.content/pages.json'
import redirects from '../../redirects.json'
import Docs from '../Docs'
import LegacyRedirect from '../LegacyRedirect'
import { documentFor, expandsAllGroups } from '../navigation'

export const dynamicParams = false

export function generateStaticParams() {
  const urls = [...pages.map(({ url }) => url), ...Object.keys(redirects)]
  return urls.map((url) => ({ slug: url.slice(1, -1).split('/') }))
}

type Props = { params: Promise<{ slug: string[] }> }

async function article(params: Props['params']) {
  const url = `/${(await params).slug.join('/')}/`
  const page = pages.find((entry) => entry.url === url)
  if (page) return { url, page, redirect: undefined }
  const redirect = (redirects as Record<string, string>)[url]
  if (redirect) return { url, page: undefined, redirect }
  notFound()
}

export async function generateMetadata({ params }: Props) {
  const { url, page, redirect } = await article(params)
  if (redirect)
    return {
      title: 'Redirecting · Deckplane',
      robots: { index: false },
      alternates: { canonical: redirect },
    }
  return {
    title: `${page!.title} · Deckplane`,
    description: page!.description,
    alternates: { canonical: url },
  }
}

export default async function Page({ params }: Props) {
  const { url, page, redirect } = await article(params)
  if (redirect) return <LegacyRedirect to={redirect} />
  return <Docs key={url} id={page!.key} expandAll={expandsAllGroups(url)} />
}
