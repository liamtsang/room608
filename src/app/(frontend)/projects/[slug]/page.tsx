import { cache, Fragment } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import { RichText } from '@payloadcms/richtext-lexical/react'
import config from '@/payload.config'
import type { Media, Project } from '@/payload-types'
import { getSiteUrl, absoluteUrl } from '@/lib/site'
import { excerpt } from '@/lib/lexical'
import { awardLabel } from '@/lib/awards'
import { groupCreditsByRole } from '../../components/credits'
import '../../styles.css'

// Render at request time against live D1 (same rationale as the homepage: keep
// `next build` from touching the database, and reflect CMS edits without a redeploy).
export const dynamic = 'force-dynamic'

// Deduped across generateMetadata + the page render within a single request.
const getProject = cache(async (slug: string): Promise<Project | null> => {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'projects',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

function projectImages(project: Project): Media[] {
  return (project.images ?? []).filter((img): img is Media => typeof img !== 'number')
}

// Neighbours in the same -date ordering the work page uses, for prev/next.
const getNeighbours = cache(async (id: number) => {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'projects',
    sort: '-date',
    limit: 0,
    depth: 0,
    select: { title: true, slug: true },
  })
  const withSlug = docs.filter((p) => p.slug)
  const idx = withSlug.findIndex((p) => p.id === id)
  return {
    prev: idx > 0 ? withSlug[idx - 1] : null,
    next: idx >= 0 && idx < withSlug.length - 1 ? withSlug[idx + 1] : null,
  }
})

// Vimeo player chrome (play bar, buttons) in the accent teal — the play
// affordance is a primary action. Mirrors --accent in tokens.css.
function accentEmbedSrc(url: string): string {
  return `${url}${url.includes('?') ? '&' : '?'}color=0f766e`
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) return { title: 'Not found — Room 608' }

  const description =
    excerpt(project.description) ||
    `${project.title}${creditLine(project) ? ` — ${creditLine(project)}` : ''}`
  const ogImage = absoluteUrl(projectImages(project)[0]?.url)
  const url = `${getSiteUrl()}/projects/${project.slug}`

  return {
    metadataBase: new URL(getSiteUrl()),
    title: `${project.title} — Room 608`,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'video.other',
      title: project.title,
      description,
      url,
      siteName: 'Room 608',
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  }
}

/** Short "Director Name, Producer Name" style line for fallbacks. */
function creditLine(project: Project): string {
  return (project.credits ?? [])
    .slice(0, 3)
    .map((c) => c.name)
    .join(', ')
}

/** schema.org CreativeWork with credits mapped to people so the work is tied to its creators. */
function jsonLd(project: Project) {
  const credits = project.credits ?? []
  const person = (name: string) => ({ '@type': 'Person', name })
  // Unique names for a role predicate, preserving first-seen order.
  const namesByRole = (match: (role: string) => boolean) => [
    ...new Set(credits.filter((c) => match(c.role.toLowerCase())).map((c) => c.name)),
  ]

  const directorNames = namesByRole((r) => r.includes('director'))
  const producerNames = namesByRole((r) => r.includes('producer'))
  const credited = new Set([...directorNames, ...producerNames])
  // Everyone else, minus anyone already listed as a director/producer.
  const contributorNames = [
    ...new Set(
      credits
        .map((c) => c.name)
        .filter((name) => {
          const roles = credits.filter((c) => c.name === name).map((c) => c.role.toLowerCase())
          return !credited.has(name) && !roles.some((r) => r.includes('director') || r.includes('producer'))
        }),
    ),
  ]

  const director = directorNames.map(person)
  const producer = producerNames.map(person)
  const contributor = contributorNames.map(person)

  const images = projectImages(project)
    .map((img) => absoluteUrl(img.url))
    .filter((u): u is string => Boolean(u))

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    url: `${getSiteUrl()}/projects/${project.slug}`,
    description: excerpt(project.description, 500) || undefined,
  }
  if (project.date) data.datePublished = new Date(project.date).toISOString().slice(0, 10)
  if (images.length) data.image = images
  if (director.length) data.director = director
  if (producer.length) data.producer = producer
  if (contributor.length) data.contributor = contributor
  const awards = (project.awards ?? []).map((a) =>
    a.details ? `${awardLabel(a.type)} — ${a.details}` : awardLabel(a.type),
  )
  if (awards.length) data.award = awards
  return data
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) notFound()

  const images = projectImages(project)
  const credits = project.credits ?? []
  const awards = project.awards ?? []
  const { prev, next } = await getNeighbours(project.id)

  return (
    <div className="page min-h-screen w-full">
      {/* Structured data: strongest signal tying creators' names to this work. */}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(project)) }}
      />

      <div className="column">
        <div className="page-sections">
          <nav className="t-caption h-[var(--u)] content-center">
            <Link href="/sitemap">← sitemap</Link>
          </nav>

          <h1 className="m-0 t-title">{project.title}</h1>

          {project.vimeoUrl && (
            <div className="img-frame relative aspect-video overflow-hidden">
              <iframe
                src={accentEmbedSrc(project.vimeoUrl)}
                title={project.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          )}

          {credits.length > 0 && (
            <section aria-label="Credits" className="card card--kv">
              <h2 className="m-0 card__header font-normal">Credits</h2>
              <dl className="card__body">
                {groupCreditsByRole(credits).map((row, i) => (
                  <Fragment key={i}>
                    <dt className="card__key">{row.role}</dt>
                    <dd className="card__val">
                      {row.names.map((name) => (
                        <div key={name}>{name}</div>
                      ))}
                    </dd>
                  </Fragment>
                ))}
              </dl>
            </section>
          )}

          {project.description && (
            <section className="card card--prose">
              <h2 className="m-0 card__header font-normal">Synopsis</h2>
              <div className="card__body">
                <RichText data={project.description} />
              </div>
            </section>
          )}

          {awards.length > 0 && (
            <section aria-label="Awards" className="card card--tally">
              <h2 className="m-0 card__header font-normal">Awards</h2>
              <div className="card__body">
                {awards.map((a, i) => (
                  <Fragment key={i}>
                    <span className="card__count">×1</span>
                    <span>
                      {awardLabel(a.type)}
                      {a.details ? ` — ${a.details}` : ''}
                    </span>
                  </Fragment>
                ))}
              </div>
            </section>
          )}

          {images.length > 0 && (
            <section aria-label="Images" className="grid gap-[var(--u)]">
              {images.map((img) =>
                img.url ? (
                  <img
                    key={img.id}
                    src={img.url}
                    alt={img.alt ?? project.title}
                    className="img-frame w-full"
                  />
                ) : null,
              )}
            </section>
          )}

          {(prev || next) && (
            <nav aria-label="Project navigation" className="flex justify-between gap-[var(--u)]">
              {prev ? <Link href={`/projects/${prev.slug}`}>← {prev.title}</Link> : <span />}
              {next ? (
                <Link href={`/projects/${next.slug}`} className="text-right">
                  {next.title} →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
