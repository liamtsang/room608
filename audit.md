# Design-system audit (Phase 0 drift map)

Scope: everything under `src/app/(frontend)/`. The Payload admin (`src/app/(payload)/custom.scss`)
is out of scope for the design system. Checkboxes are ticked during Phase 3 as each item is
migrated to the card component / tokens, or deliberately deleted.

## 1. Container / box styles in use

| # | Style (background / border / shadow) | Where | Disposition |
|---|---|---|---|
| C1 | ☐ Tan card: `bg-[#C6B79C]` + `outline-1 outline-[#3D3D3D]` + `drop-shadow-md` | ProjectDetail.tsx:34,56,66,73 (frame, kv table, open-page link, prose panel); Workspace.tsx:108,123,149 (mobile credits kv, description, emmy card); ContactForm.tsx:16 (success box) | → card (`card--kv` / `card--prose`) |
| C2 | ☐ Tan card, work-page variant: `bg-[#C6B79C]` + `outline outline-black` + 4px solid black bottom border (DialKit `cards.borderWidth`) + radius 0 | ProjectConveyor.tsx:686 (DetailPanel), :719 (CreditCard) | → card; reconcile with C1 (different outline color + bottom-border lip) |
| C3 | ☐ Internal kv cells: `outline-1 outline-[#3D3D3D]` per cell | ProjectDetail.tsx:57–60; Workspace.tsx:110–116; ProjectConveyor.tsx:727–753 | → `card--kv` internal `--card-line` dividers |
| C4 | ☐ Dark button chip: `bg-[#282828]` + `border-2 border-[#C6B79C]` + `outline outline-black` | MobileHamburger.tsx:24,76; Workspace.tsx:89 (back button); ProjectConveyor.tsx:1161,1170 (prev/next arrows) | → decide: card treatment or delete style (these are actions → accent per rule 3) |
| C5 | ☐ Image/video frame: `border border-white` + `outline-2 outline-[#3D3D3D]` | MobileGrid.tsx:53,62; Workspace.tsx:96,134; ProjectDetail.tsx:35 | → the single image-frame treatment (tokens decision) |
| C6 | ☐ Image frame, about variant: `border-2 border-white` + `outline outline-black` | about/page.tsx:58 (portraits) | → merge into C5 |
| C7 | ☐ Placeholder tile: `bg-[#b3a488]` (inside C5 frame) | ProjectDetail.tsx:44; MobileGrid.tsx:62; ProjectConveyor.tsx:404 | → token (or `--card-bg`) |
| C8 | ☐ Mobile menu drawer: `bg-[#1f1f1f]` panel + `bg-black/60` overlay | MobileHamburger.tsx:41,50 | → restyle to card language |
| C9 | ☐ Form inputs: `border border-[#515151]`, `rounded-sm`, focus `border-[#282828]` | ContactForm.tsx:8–9 | → rows inside `card--kv` |
| C10 | ☐ Submit button: `bg-[#282828] text-white` | ContactForm.tsx:89 | → accent primary action w/ card border+shadow |
| C11 | ☐ Video overlay controls: `bg-black/55` play puck (ProjectDetail.tsx:47), `bg-black/45` mute/fullscreen pucks + `rounded` (ProjectConveyor.tsx:351,380) | → keep or restyle; play affordance becomes accent (Phase 3 project page) |
| C12 | ☐ Global `p` graph-paper background: `#c0b7a4` lines / `#d3c8b3` fill, 1ch × 1lh cells | styles.css:100–127 | → becomes `card--prose` texture (card-local, not global on every `p`) |
| C13 | ☐ Timeline: `#323232` bg, `#868686` border, white ticks, `#00f1a2` selected marker | styles.css:149–283 | DEAD CODE — Timeline/ components referenced nowhere. Delete |
| C14 | ☐ Payload-starter leftovers: `.home .links .admin/.docs/.codeLink` (black/white chips, `rgb(60,60,60)` bg, 4px radius) | styles.css:285–357 | DEAD CODE — page.tsx renders Workspace, not this markup. Delete |
| C15 | ☐ Dot/graph background: `.dot-grid-bg` — currently *lines* (linear-gradients), `--dot-bg #cbbbb9` / `--dot-color #ad9f9d` / 2px / 32px set on `body` | styles.css:50–77; applied in layout.tsx:62, page.tsx:23, about, sitemap, projects/[slug], Workspace.tsx:84 | → Phase 1 `.page` radial-gradient dots |
| C16 | ☐ DialKit runtime override of the dot grid on the work page only: `dots.bg #e0e0e0`, `dots.color #919191`, size 2, space 64 written to body inline styles | ProjectConveyor.tsx:891–908 | DRIFT: work page runs a different grid (64px grey) than every other page (32px tan-pink). Must collapse to one `--u` |

## 2. Typefaces and sizes in use

Faces:
- ☐ `iA Writer Mono` — @font-face (styles.css:3), body font (styles.css:80), timeline labels. The de-facto `--font-mono`.
- ☐ `Roboto Mono` — declared as `--font-mono` (styles.css:16) but **never loaded**; the var is only consumed as a fallback in the dead timeline rule. Delete or repoint.
- ☐ `font-sans` (Tailwind default stack) — nav.tsx:31 only. This is the current de-facto `--font-nav`.
- ☐ `font-mono` (Tailwind default stack, NOT iA Writer) — sitemap/page.tsx:28. Drift: sitemap's mono ≠ body mono.

Sizes:
- ☐ html 16px / line-height 32px; ≤1024px: 15px / 24px (styles.css:37–39, 90–93)
- ☐ `text-base` bold — project page h1 (projects/[slug]/page.tsx:155)
- ☐ `text-sm` — project page body (:148), conveyor kv cells, mobile emmy details
- ☐ `text-xs` — sitemap tree (leading-5), project-page back link + section labels (uppercase tracking-wider), conveyor "No description"
- ☐ 10px / 9px — timeline labels (dead)
- ☐ `text-3xl` — mobile menu close ×
→ collapse to the 4-size scale (page title / section label / body / caption).

## 3. Accent-color occurrences

- `#00f1a2` (teal) appears **once**, in the dead timeline rule (styles.css:246). The live site
  currently has **no accent color**: links are black + underline, primary actions are dark grey
  `#282828` chips. `--accent` is a genuinely new owner decision, not an extraction.

## 4. Hardcoded layout values (margins / paddings / gaps / fixed sizes)

styles.css:
- ☐ `--dot-space: 32px`, `--dot-size: 2px` (body)
- ☐ `.home`: padding 45px (24px ≤400px), max-width 1024px, gaps 12/8/6px (dead with C14)
- ☐ timeline: 96px/108px heights, 20rem track, 12/28/36px ticks, 6px label offsets (dead with C13)
- ☐ `p` margin `calc(var(--base) * 0.75)` — **`--base` is never defined**; rule is a no-op bug

Tailwind utilities (px equivalents):
- ☐ layout.tsx / pages: `p-8` (32), `md:pt-24` (96), `p-4` (16), `p-2`/`p-3` (8/12), `max-w-6xl/5xl/3xl/2xl/md/xs`
- ☐ nav.tsx: `p-8`, `px-2`, logo 30×30
- ☐ ProjectDetail: `gap-6/3/2`, `p-2/3/4`, `max-h-[80vh]`, play puck `h-14 w-14`
- ☐ projects/[slug]: `gap-6`, `gap-x-6`, `gap-3`, `mb-1`, `leading-6`
- ☐ about: `gap-4/8`, `mb-8`, `mt-8`, `mb-3`, portraits 120×120 `w-[15%]`, logos `h-8 md:h-12`
- ☐ ContactForm: `gap-3`, `px-2 py-1`, `px-5`, `mt-8`, `mt-1`, `mb-3`
- ☐ MobileHamburger: `top-4 right-8`, `p-6`, `gap-4`, `w-2/3`, bars `w-5 h-[2px]` gap `[3px]`
- ☐ Workspace mobile: `p-3 pt-16`, `gap-3`, `top-4 left-4`, `px-2 py-1`, emmy `h-32`, `py-4`
- ☐ MobileGrid: `TILE_GAP = 12` (JS), `px-3`, `gap-3`, `p-1`
- ☐ ProjectConveyor: `TILE_GAP = 0` (JS/DialKit), `gap-4 py-4` rows, `p-2`, cell `px-3 py-2`, pucks `w-8 h-8 bottom-2 right-2/right-12`, arrows `left-4/right-4 px-3 py-2`, iframe oversize `+16px`
- ☐ Timeline components (dead)

## 5. Other notes

- Dead code to delete: `components/RoomScene.tsx`, `components/Timeline/*` (+ their styles.css
  rules C13), styles.css `.home` block (C14), commented-out cursor rule (styles.css:26–35),
  commented-out `main` background (styles.css:57–64).
- DialKit (`useDialKit`, `DialRoot` in layout) exposes card border, dot grid, and springs as
  runtime dials with `persist: true` — persisted tweaks can silently diverge from tokens.
  Decide in Phase 2/3 whether card/dot dials remain or get pinned to tokens.
- Radii in use: `rounded-sm` (inputs), `rounded` (video pucks), `rounded-full` (play puck),
  4px (starter chips, dead), DialKit card radius 0–32 (default 0). System language is square;
  radius should become a token-level decision (likely 0 except pucks).
- Scroll model: `main` is `h-[100dvh] overflow-hidden`; pages scroll inside `#transitionWrapper`.
  The Phase 1 `.page` wrapper must live inside that so dots travel with content.
