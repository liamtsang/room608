import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { MobileHamburger } from '../components/MobileHamburger'

// Request-time render so the list stays in sync with the projects collection.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sitemap — Room 608',
  description: 'Index of every page on room608.nyc.',
}

const BRANCH = '├── '
const LAST = '└── '

export default async function SitemapPage() {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'projects',
    limit: 0,
    depth: 0,
    sort: '-date',
  })
  const projects = docs.filter((p) => p.slug)

  return (
    <div className="page min-h-screen">
      <MobileHamburger />
      <div className="column">
        <div className="page-sections">
          <div className="card">
            <div className="card__header">
            <h1 className="m-0 font-normal">-sitemap</h1>
            </div>
            <ul className="card__body m-0 list-none">
              <li className="flex">
                <span className="select-none whitespace-pre shrink-0">{BRANCH}</span>
                <Link href="/">Home</Link>
              </li>
              <li className="flex">
                <span className="select-none whitespace-pre shrink-0">{BRANCH}</span>
                <Link href="/about">About</Link>
              </li>
              <li>
                <span className="select-none whitespace-pre">{LAST}</span>Projects
                <ul className="m-0 p-0 list-none">
                  {projects.map((p, i) => (
                    <li key={p.id} className="flex">
                      <span className="select-none whitespace-pre shrink-0">
                        {'    '}
                        {i === projects.length - 1 ? LAST : BRANCH}
                      </span>
                      <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                    </li>
                  ))}
                  {projects.length === 0 && (
                    <li className="flex">
                      <span className="select-none whitespace-pre shrink-0">
                        {'    '}
                        {LAST}
                      </span>
                      <span className="text-[var(--ink-muted)]">(none yet)</span>
                    </li>
                  )}
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
