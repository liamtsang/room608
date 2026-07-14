# Design-system audit (Phase 0 drift map)

Scope: everything under `src/app/(frontend)/`. The Payload admin (`src/app/(payload)/custom.scss`)
is out of scope for the design system.

**Status legend:** ✅ migrated · 🗑 deleted · ⏸ deferred (work-page canvas — owner exempted the
Workspace/ProjectConveyor/MobileGrid surface from migration; its shared chrome C4/C8 rides along).

## 1. Container / box styles in use

| # | Style (background / border / shadow) | Where | Disposition |
|---|---|---|---|
| C1 | ✅ Tan card: `bg-[#C6B79C]` + `outline-1 outline-[#3D3D3D]` + `drop-shadow-md` | was: ProjectDetail, Workspace mobile, ContactForm | Interior pages now use `.card` (`card--kv`/`card--prose`/`card--tally`). Work-canvas copies (ProjectDetail.tsx, Workspace.tsx) ⏸ |
| C2 | ⏸ Tan card, work-page variant (black outline + 4px DialKit bottom lip) | ProjectConveyor DetailPanel/CreditCard | work canvas |
| C3 | ✅ Internal kv cells `outline-1 outline-[#3D3D3D]` | project page credits | now `--card-line` dividers in `card--kv`; work-canvas copies ⏸ |
| C4 | ⏸ Dark button chip `bg-[#282828]` + tan border + black outline | MobileHamburger, work-page back/prev/next | work canvas + shared mobile nav chrome |
| C5/C6 | ✅ Image/video frames (white border + dark outline, two variants) | about portraits, project media | unified as `.img-frame` (1px `--card-border`, no shadow — tokens decision). Work-canvas tiles ⏸ |
| C7 | ⏸ Placeholder tile `bg-[#b3a488]` | work canvas only | |
| C8 | ⏸ Mobile menu drawer `#1f1f1f` | MobileHamburger | shared mobile nav chrome |
| C9 | ✅ Form inputs (grey border, rounded-sm) | ContactForm | 🗑 replaced by `card--kv` rows; inputs are bare fields inside value cells, accent focus ring |
| C10 | ✅ Submit `bg-[#282828]` | ContactForm | now `.card--action` (accent + card border/shadow) in a `card__footer` strip |
| C11 | ✅/⏸ Video overlay controls | project page play affordance now = accent Vimeo player chrome (`color=` param mirrors `--accent`); work-canvas pucks ⏸ |
| C12 | ✅ Global `p` graph-paper texture | styles.css | kept as the `card--prose` texture; colors now `--card-line`/`--card-cell` tokens |
| C13 | 🗑 Timeline styles + components | deleted (was dead code) |
| C14 | 🗑 Payload-starter `.home` styles | deleted (was dead code) |
| C15 | ✅ `.dot-grid-bg` line grid | interior pages now use `.page` radial dots (center-anchored X so the centered 24u column sits ON dots at any width); `.dot-grid-bg` remains only as the work-canvas/backdrop, its vars mapped to tokens |
| C16 | 🗑 DialKit dot-grid override on the work page | dials cut; body vars come from tokens |

## 2. Typefaces and sizes

- ✅ `--font-mono` = iA Writer Mono (400 + 700 faces loaded); phantom 'Roboto Mono' var 🗑
- ✅ `--font-nav` = `--font-mono` (nav no longer `font-sans`); sitemap's Tailwind `font-mono` 🗑
- ✅ Scale collapsed to 4: title 16 bold / label 12 caps tracked / body 16 / caption 12.
  Mobile 15px body override 🗑. Body line-height = 1u (32px) so text rows ride the grid.
- ⏸ work-canvas text-sm/text-3xl etc.

## 3. Accent

- `--accent` (teal `#0f766e`) referenced only by: `.page a`, focus-visible outlines
  (interaction state of links/actions), `.card--action`. Vimeo embed `color=0f766e` param
  mirrors it (documented exception — a URL param can't read CSS vars). Dead `#00f1a2` 🗑.

## 4. Hardcoded layout values

- ✅ Migrated pages (project detail, about, sitemap, nav, ContactForm) use only
  `calc(var(--u) * n)` / `--u`-derived utilities and `m-0`/`p-0` resets.
- Documented exceptions: 1px borders and cell dividers, 2px focus outline + underline
  offsets, 0.75px prose cell hairline, font metrics, media-query breakpoints, `--dot-size`.
- ⏸ work-canvas values (TILE_GAP, pucks, arrows, drawer).

## 5. Accepted notes (Phase 4)

- Section tops land on the unit except for accumulated 1px card borders (≤3px per
  preceding card) — covered by the documented border exception.
- The 16:9 video block is 13.5u tall in a 24u column, so blocks after it sit on
  half-units (rule 1 allows half units).
- Below the fluid breakpoint the column is viewport-fitted, so horizontal dot alignment
  is approximate there by design (plan §Phase 1.5).
- Form error text uses Tailwind `text-red-800` — no error color exists in the token set;
  add one if this bothers anyone.
- Festival logo row may wrap to a second line on narrower desktops; still uniform-height
  and monochrome.
- MobileHamburger chrome (C4/C8) kept as-is for now — shared with the exempt work canvas.
