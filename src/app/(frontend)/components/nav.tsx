'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

const links = [
  { href: '/', label: 'work' },
  { href: '/about', label: 'about' },
  { href: '/sitemap', label: 'sitemap' },
]

export default function Nav() {
  const pathname = usePathname()

  return (
    <nav
      className="hidden md:flex flex-row fixed top-0 isolate z-10 p-[var(--u)]"
      style={{ fontFamily: 'var(--font-nav)' }}
    >
      <Image
        src="/logo hd.png"
        alt="room608 logo"
        width={30}
        height={30}
        className="border border-[var(--card-border)]"
      />
      {links.map(({ href, label }) => {
        const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={`border border-[var(--card-border)] border-l-0 w-fit px-[calc(var(--u)/4)] ${
              isActive ? 'text-[var(--ink)] font-bold' : 'text-[var(--ink-muted)] font-normal'
            }`}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
