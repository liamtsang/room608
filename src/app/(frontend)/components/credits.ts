import type { Project } from '@/payload-types'

type Credit = NonNullable<Project['credits']>[number]

// Cinema-style grouping: each role appears once, in first-seen order, with
// every person credited under it stacked in credit order.
export function groupCreditsByRole(credits: Credit[]): { role: string; names: string[] }[] {
  const byRole = new Map<string, string[]>()
  for (const c of credits) {
    const role = c.role.trim()
    if (!byRole.has(role)) byRole.set(role, [])
    const names = byRole.get(role)!
    const name = c.name.trim()
    if (!names.includes(name)) names.push(name)
  }
  return [...byRole.entries()].map(([role, names]) => ({ role, names }))
}

// Exact-match on the whole role so "Director" wins but "Director of Photography" doesn't.
const ROLE_PRIORITY = ['director', 'executive producer', 'writer']

// The single credit shown where there's only room for one line per film:
// the highest-priority role present, falling back to the first credit.
export function primaryCredit(credits: Credit[]): { role: string; names: string[] } | null {
  const grouped = groupCreditsByRole(credits)
  for (const wanted of ROLE_PRIORITY) {
    const hit = grouped.find((g) => g.role.toLowerCase() === wanted)
    if (hit) return hit
  }
  return grouped[0] ?? null
}
