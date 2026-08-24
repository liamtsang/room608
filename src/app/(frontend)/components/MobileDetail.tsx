'use client'

import { useEffect, useMemo, useRef, useState, type Ref, type UIEvent } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Media, Project } from '@/payload-types'
import { groupCreditsByRole } from './credits'

// How the detail panel moves: `enter` is the side the incoming panel slides in
// from, `exit` is where the outgoing panel leaves to. Swiping to an adjacent
// project sets them to opposite sides so old and new panels travel the same
// direction; swipe-down-to-close exits downward instead. `fromX` is the
// outgoing panel's drag offset at commit: the incoming panel starts exactly
// one screen-width from it, and since both then travel the same distance under
// the same spring they stay glued edge-to-edge — no gap for the gallery to
// show through mid-transition.
export type DetailMotion = {
  enter: 'left' | 'right'
  exit: 'left' | 'right' | 'down'
  fromX?: number
}

// Finger travel before the gesture locks to an axis.
const AXIS_LOCK = 10
// Commit thresholds on release: fraction of viewport width (horizontal),
// absolute px (vertical pull-down), or a flick past the velocity gate.
const COMMIT_X_FRACTION = 0.35
const COMMIT_Y = 110
const COMMIT_VELOCITY = 450
// Pull-down distance over which the panel background fades to reveal the
// gallery — well inside COMMIT_Y so the reveal reads before the close commits.
const BG_FADE_DISTANCE = 120
const SPRING = { type: 'spring', stiffness: 260, damping: 30 } as const

const HINT_CLASSES = 'top-2 inset-x-0 z-30 pointer-events-none'

// Wordless "pull down to go back" affordance: a chevron that periodically
// bobs downward, miming the gesture.
function PullHint() {
  return (
    <motion.svg
      width="22"
      height="11"
      viewBox="0 0 22 11"
      fill="none"
      animate={{ y: [0, 5, 0] }}
      transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' }}
      className="mx-auto"
    >
      <path
        d="M2.5 2.5 L11 8.5 L19.5 2.5"
        stroke="#3D3D3D"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  )
}

// All targets in px (not %) so exit animations continue seamlessly from a
// drag-tracked px position without unit conversion. Only rendered client-side
// (the mobile branch mounts after the matchMedia effect), so window is safe.
const detailVariants = {
  initial: (m: DetailMotion) => ({
    x: (m.enter === 'left' ? -window.innerWidth : window.innerWidth) + (m.fromX ?? 0),
    y: 0,
  }),
  animate: { x: 0, y: 0 },
  // Omit the untouched axis so a dragged position on it isn't yanked back.
  exit: (m: DetailMotion) =>
    m.exit === 'down'
      ? { y: window.innerHeight }
      : { x: m.exit === 'left' ? -window.innerWidth : window.innerWidth },
}

// The panel's content column, shared between the live panel and its peeks.
// Peeks swap the Vimeo iframe for a black stand-in (an iframe is too heavy to
// mount three times, and the player renders black anyway) and don't scroll, so
// a committed panel mounts pixel-identical over the peek it replaces.
function DetailBody({
  project,
  peek,
  scrollRef,
  onScroll,
}: {
  project: Project
  peek?: boolean
  scrollRef?: Ref<HTMLDivElement>
  onScroll?: (e: UIEvent<HTMLDivElement>) => void
}) {
  const images = useMemo(
    () => (project.images ?? []).filter((img): img is Media => typeof img !== 'number'),
    [project],
  )

  const credits = project.credits ?? []

  const emmyAwards = useMemo(
    () =>
      (project.awards ?? []).filter(
        (a) =>
          a.type === 'news-documentary-emmy' ||
          a.type === 'primetime-emmy' ||
          a.type === 'emmy-nomination' ||
          a.type === 'daytime-emmy' ||
          a.type === 'new-york-emmy',
      ),
    [project],
  )

  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      className={`flex-1 ${peek ? 'overflow-hidden' : 'overflow-y-auto overscroll-none'} p-3 pt-8 flex flex-col gap-3`}
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
    >
      {project.vimeoUrl && (
        <div className="relative aspect-video shrink-0 overflow-hidden border border-white outline-2 outline-[#3D3D3D] bg-black">
          {!peek && (
            <iframe
              src={project.vimeoUrl}
              title={project.title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          )}
        </div>
      )}

      {credits.length > 0 && (
        <div className="bg-[#C6B79C] outline-1 outline-color-[#3D3D3D] drop-shadow-md p-3 grid gap-2 grid-cols-[auto, 1fr]">
          <div className="grid grid-cols-subgrid col-span-2 w-fit gap-2">
            <div className="outline-1 outline-color-[#3D3D3D] p-2">Title</div>
            <div className="outline-1 outline-color-[#3D3D3D] p-2">{project.title}</div>
          </div>
          {groupCreditsByRole(credits).map((row, i) => (
            <div className="grid grid-cols-subgrid col-span-2 w-fit gap-2" key={i}>
              <div className="outline-1 outline-color-[#3D3D3D] p-2">{row.role}</div>
              <div className="outline-1 outline-color-[#3D3D3D] p-2">
                {row.names.map((name) => (
                  <div key={name}>{name}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {project.description && (
        <div className="bg-[#C6B79C] outline-1 outline-color-[#515151] drop-shadow-md">
          <RichText data={project.description} />
        </div>
      )}

      {images.map((img) => (
        <div key={img.id} className="border-b border-white">
          {img.url && (
            <img
              src={img.url}
              alt={img.alt}
              className="w-full object-contain border border-white outline-2 outline-[#3D3D3D]"
            />
          )}
        </div>
      ))}

      {emmyAwards.length > 0 && (
        <div className="flex flex-col items-center py-4">
          <div className="group relative flex flex-col items-center">
            <img
              src="/awards/emmy.png"
              alt="Emmy Award"
              draggable={false}
              className="h-32 w-auto select-none drop-shadow-lg"
            />
            <div className="mt-2 bg-[#C6B79C] outline-1 outline-[#3D3D3D] drop-shadow-md p-3">
              {emmyAwards.map((a, i) => (
                <div key={i} className="text-sm">
                  {a.details || a.type}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// A neighbor panel glued to the live panel's side. Being a child of the
// dragged panel it inherits the drag transform, so it tracks the finger for
// free. Always mounted (its images preload while the panel is open) but only
// made visible during a horizontal drag — otherwise it would sweep across the
// screen during the open/close animations, which travel a full screen-width.
function PeekPanel({
  project,
  side,
  visible,
}: {
  project: Project
  side: 'left' | 'right'
  visible: boolean
}) {
  return (
    <div
      aria-hidden
      className={`dot-grid-bg absolute top-0 h-full w-full flex flex-col pointer-events-none ${
        side === 'left' ? 'right-full' : 'left-full'
      }`}
      style={{ visibility: visible ? 'visible' : 'hidden' }}
    >
      <div className={`absolute ${HINT_CLASSES}`}>
        <PullHint />
      </div>
      <DetailBody project={project} peek />
    </div>
  )
}

interface MobileDetailProps {
  project: Project
  detailMotion: DetailMotion
  /** Neighbors shown peeking in during a horizontal drag. */
  prevProject: Project | null
  nextProject: Project | null
  /** More than one project exists, so horizontal swipes can commit. */
  canNavigate: boolean
  /** Swipe committed: 1 = next (swiped left), -1 = previous (swiped right).
      `fromX` is this panel's drag offset at release. */
  onNavigate: (dir: 1 | -1, fromX: number) => void
  /** Pull-down past threshold released — close back to the grid. */
  onSwipeClose: () => void
}

type Gesture = {
  x: number
  y: number
  // Drag offsets at gesture start, so re-grabbing the panel mid-animation
  // (e.g. catching a snap-back) continues from where it is instead of jumping.
  baseX: number
  baseY: number
  atTop: boolean
  // 'scroll' = vertical move that belongs to the inner scroller, not the panel.
  axis: 'x' | 'y' | 'scroll' | null
}

export function MobileDetail({
  project,
  detailMotion,
  prevProject,
  nextProject,
  canNavigate,
  onNavigate,
  onSwipeClose,
}: MobileDetailProps) {
  // Per-panel drag values: the panel follows the finger 1:1 through these, and
  // because each mounted panel owns its own pair, the exit animation of the
  // outgoing panel and the enter animation of the incoming one don't fight.
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const gestureRef = useRef<Gesture | null>(null)
  // Peeks stay visible from horizontal axis-lock until the drag resolves: a
  // commit unmounts this panel anyway, a snap-back hides them after settling.
  const [peeking, setPeeking] = useState(false)
  // The dot-grid backdrop (and the hint) fade out early in the pull-down so
  // the gallery shows through behind the sliding content. Driven by dragY, so
  // the fade also plays through the committed downward exit and reverses on a
  // snap-back — no extra bookkeeping.
  const bgOpacity = useTransform(dragY, [0, BG_FADE_DISTANCE], [1, 0])
  // The hint only applies at the top (that's where pull-down engages), and
  // being fixed it would otherwise sit on top of scrolled content.
  const [scrolledPast, setScrolledPast] = useState(false)

  // Native non-passive listeners (React's synthetic touch events are passive,
  // so preventDefault is a no-op there). Once a panel drag claims the gesture
  // we must cancel the touchmoves: with touch-action pan-y the browser scrolls
  // vertically in parallel, which does nothing while pulling down from the top
  // — but the moment the finger reverses, the content starts scrolling under
  // the still-offset panel and the two motions fight.
  const panelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = panelRef.current
    if (!el) return

    const onTouchStart = (e: globalThis.TouchEvent) => {
      const t = e.touches[0]
      gestureRef.current = {
        x: t.clientX,
        y: t.clientY,
        baseX: dragX.get(),
        baseY: dragY.get(),
        atTop: (scrollRef.current?.scrollTop ?? 0) <= 0,
        axis: null,
      }
    }

    const onTouchMove = (e: globalThis.TouchEvent) => {
      const g = gestureRef.current
      if (!g || e.touches.length !== 1) return
      const t = e.touches[0]
      const dx = t.clientX - g.x
      const dy = t.clientY - g.y

      if (!g.axis) {
        if (Math.abs(dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) {
          // Touchmoves stop being cancelable once a native scroll starts, so
          // from the top hold the browser off until the axis is decided — by
          // lock time it would be too late to claim the gesture.
          if (g.atTop) e.preventDefault()
          return
        }
        g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        // Downward pull only reads as "close" from the top of the content;
        // anything else vertical is the scroller's business.
        if (g.axis === 'y' && (!g.atTop || dy < 0)) g.axis = 'scroll'
        if (g.axis === 'x') setPeeking(true)
      }

      if (g.axis === 'x') {
        e.preventDefault()
        dragX.set(g.baseX + dx)
      } else if (g.axis === 'y') {
        e.preventDefault()
        dragY.set(Math.max(0, g.baseY + dy))
      }
    }

    const onTouchEnd = () => {
      const g = gestureRef.current
      gestureRef.current = null
      if (!g) return

      if (g.axis === 'x') {
        const x = dragX.get()
        const v = dragX.getVelocity()
        const flick = Math.abs(v) > COMMIT_VELOCITY && Math.sign(v) === Math.sign(x)
        const commit = canNavigate && (Math.abs(x) > window.innerWidth * COMMIT_X_FRACTION || flick)
        if (commit) {
          // Strip the finger's release velocity: the exit spring would inherit
          // it and launch ahead of the incoming panel's at-rest spring, opening
          // a gap between the two panels mid-transition.
          dragX.jump(x)
          onNavigate(x < 0 ? 1 : -1, x)
        } else {
          animate(dragX, 0, SPRING).then(() => setPeeking(false))
        }
      } else if (g.axis === 'y') {
        const y = dragY.get()
        const flick = dragY.getVelocity() > COMMIT_VELOCITY && y > AXIS_LOCK
        if (y > COMMIT_Y || flick) {
          onSwipeClose()
        } else {
          animate(dragY, 0, SPRING)
        }
      }
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('touchcancel', onTouchEnd)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [canNavigate, onNavigate, onSwipeClose, dragX, dragY])

  return (
    <motion.div
      ref={panelRef}
      custom={detailMotion}
      variants={detailVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SPRING}
      className="absolute inset-0 z-20 flex flex-col"
      style={{ x: dragX, y: dragY, touchAction: 'pan-y' }}
    >
      {/* -z-10 keeps this behind the in-flow content (as a positioned sibling
          it would otherwise paint over anything without its own stacking
          context, e.g. the images) and pointer-events-none lets touches reach
          the scroll container instead of dying on a non-scrollable layer. */}
      <motion.div
        className="dot-grid-bg absolute inset-0 -z-10 pointer-events-none"
        style={{ opacity: bgOpacity }}
      />
      {prevProject && <PeekPanel project={prevProject} side="left" visible={peeking} />}
      {nextProject && <PeekPanel project={nextProject} side="right" visible={peeking} />}
      <div
        className={`fixed inset-x-0 top-0 transition-opacity duration-300 ${scrolledPast ? 'opacity-0' : ''}`}
      >
        <motion.div className={`absolute ${HINT_CLASSES}`} style={{ opacity: bgOpacity }}>
          <PullHint />
        </motion.div>
      </div>
      <DetailBody
        project={project}
        scrollRef={scrollRef}
        onScroll={(e) => setScrolledPast(e.currentTarget.scrollTop > 24)}
      />
    </motion.div>
  )
}
