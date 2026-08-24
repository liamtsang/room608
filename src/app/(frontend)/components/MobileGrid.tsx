'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from 'motion/react'
import type { Media, Project } from '@/payload-types'
import { useRoom } from './RoomContext'

const COLUMN_COUNT = 2
const TILE_GAP = 8
const TOUCH_STEP = 1
const WHEEL_STEP = 1.5
// Near-critically damped so the loop tracks the finger closely while dragging
// (heavily overdamped springs crawl to the target and read as lag) and still
// smooths the momentum glide after release.
const SPRING = { stiffness: 420, damping: 30, mass: 0.4 }
// Seconds of release velocity projected ahead on touchend — the fling distance.
const FLING_PROJECTION = 0.35
// Multiplier on tileHeight for off-screen pad per column end. >= 1 keeps the
// column-to-column teleport hidden behind the column's overflow clip.
const PAD_FACTOR = 1
const OFFSCREEN_Y = -99999
const INTRO_DURATION = 4
const INTRO_EASE = [0.16, 1, 0.3, 1] as const

function firstImage(project: Project): Media | null {
  const images = (project.images ?? []).filter((img): img is Media => typeof img !== 'number')
  return images[0] ?? null
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m
}

function Tile({ project, onClick }: { project: Project; onClick: () => void }) {
  const thumb = firstImage(project)
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className="cursor-pointer text-left w-full block"
    >
      {/* p-0.5 gives the outline (drawn outside the box) room to render before
          the column's overflow clip — without it the ring is cut at the edges. */}
      <div className="p-0.5 flex flex-col w-full">
        {thumb?.url ? (
          <div className="outline-1 border-b-3 border-[rgb(30,30,30)] overflow-hidden aspect-[16/9] w-full">
            <img
              src={thumb.url}
              alt={thumb.alt ?? project.title}
              draggable={false}
              className="w-full h-full object-cover select-none"
            />
          </div>
        ) : (
          <div className="outline-1 border-b-3 border-[rgb(30,30,30)] bg-[#b3a488] aspect-[16/9] w-full" />
        )}
      </div>
    </motion.button>
  )
}

function PathTile({
  project,
  index,
  colIdx,
  scroll,
  introProgress,
  segLen,
  totalLen,
  itemSpacing,
  offPad,
  onSelect,
  innerRef,
}: {
  project: Project
  index: number
  colIdx: number
  scroll: MotionValue<number>
  introProgress: MotionValue<number>
  segLen: number
  totalLen: number
  itemSpacing: number
  offPad: number
  onSelect: (id: number, side: 'left' | 'right') => void
  innerRef?: (el: HTMLDivElement | null) => void
}) {
  // Vertical analog of the desktop serpentine: virtual position v walks a
  // closed loop split into COLUMN_COUNT segments of segLen each. Left column
  // (colIdx 0) moves downward as v advances; right column (colIdx 1) moves
  // upward. Crossing a segment boundary teleports the tile to the next
  // column's off-screen edge — invisible because offPad >= tileHeight.
  const y = useTransform([scroll, introProgress], ([s, p]: number[]) => {
    if (segLen <= 0 || totalLen <= 0 || itemSpacing <= 0) return OFFSCREEN_Y
    let v = index * itemSpacing + s + (p - 1) * totalLen
    if (p >= 0.9999) v = mod(v, totalLen)
    const itemCol = Math.floor(v / segLen)
    if (itemCol !== colIdx) return OFFSCREEN_Y
    const localV = v - itemCol * segLen
    const isDown = colIdx % 2 === 0
    return isDown ? localV - offPad : segLen - localV - offPad
  })

  return (
    <motion.div
      ref={innerRef}
      style={{
        y,
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
      }}
    >
      <Tile
        project={project}
        onClick={() => onSelect(project.id, colIdx === 0 ? 'left' : 'right')}
      />
    </motion.div>
  )
}

interface MobileGridProps {
  projects: Project[]
  onSelect: (id: number, side: 'left' | 'right') => void
}

export function MobileGrid({ projects, onSelect }: MobileGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)

  // Has the intro already played this session? Persisted above PageTransition
  // so returning to `/` from another page doesn't replay the file-in.
  const { introPlayed, markIntroPlayed } = useRoom()

  const scrollTarget = useMotionValue(0)
  const scroll = useSpring(scrollTarget, SPRING)
  const introProgress = useMotionValue(0)
  const introStartedRef = useRef(false)
  const introControlsRef = useRef<AnimationPlaybackControls | null>(null)

  // First user interaction fast-forwards the intro: the loop-around (mod) only
  // engages at introProgress 1, so scrolling mid-intro would show a gap where
  // tiles haven't wrapped yet.
  const skipIntro = useCallback(() => {
    if (introProgress.get() >= 1) return
    introControlsRef.current?.stop()
    animate(introProgress, 1, { duration: 0.35, ease: 'easeOut' })
  }, [introProgress])

  const [colEl, setColEl] = useState<HTMLDivElement | null>(null)
  const [tileEl, setTileEl] = useState<HTMLDivElement | null>(null)
  const [columnHeight, setColumnHeight] = useState(0)
  const [tileHeight, setTileHeight] = useState(0)

  useEffect(() => {
    if (!colEl) return
    const update = () => setColumnHeight(colEl.clientHeight)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(colEl)
    return () => ro.disconnect()
  }, [colEl])

  useEffect(() => {
    if (!tileEl) return
    const update = () => setTileHeight(tileEl.getBoundingClientRect().height)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(tileEl)
    return () => ro.disconnect()
  }, [tileEl])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let lastTouchY: number | null = null

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return
      lastTouchY = e.touches[0].clientY
      skipIntro()
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0 || lastTouchY == null) return
      e.preventDefault()
      const currentY = e.touches[0].clientY
      // Finger up → dy > 0 → advance loop (left col down, right col up).
      const dy = lastTouchY - currentY
      lastTouchY = currentY
      scrollTarget.set(scrollTarget.get() + dy * TOUCH_STEP)
    }

    const onTouchEnd = () => {
      lastTouchY = null
      // Fling: project the release velocity ahead and let the scroll spring
      // supply the deceleration glide. getVelocity() reads ~0 when the finger
      // paused before lifting, so a stationary release doesn't drift.
      const velocity = scrollTarget.getVelocity()
      if (Math.abs(velocity) > 50) {
        scrollTarget.set(scrollTarget.get() + velocity * FLING_PROJECTION)
      }
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      skipIntro()
      scrollTarget.set(scrollTarget.get() + (e.deltaY + e.deltaX) * WHEEL_STEP)
    }

    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('touchcancel', onTouchEnd)
    el.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
      el.removeEventListener('wheel', onWheel)
    }
  }, [scrollTarget, skipIntro])

  useEffect(() => {
    if (introStartedRef.current) return
    if (columnHeight <= 0 || tileHeight <= 0) return
    introStartedRef.current = true
    // Already played this session (e.g. returning from /about): snap the tiles
    // straight to their resting positions with no animation.
    if (introPlayed) {
      introProgress.set(1)
      return
    }
    // Mark on start so navigating away mid-intro and back doesn't restart it.
    markIntroPlayed()
    const controls = animate(introProgress, 1, {
      duration: INTRO_DURATION,
      ease: INTRO_EASE,
    })
    introControlsRef.current = controls
    return () => controls.stop()
    // introPlayed/markIntroPlayed are read once here, guarded by introStartedRef.
    // Excluded from deps so flipping introPlayed doesn't re-run this effect and
    // stop the in-flight intro via its cleanup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columnHeight, tileHeight, introProgress])

  if (projects.length === 0) return null

  const N = projects.length
  const tilePitch = tileHeight + TILE_GAP
  const baseSegLen = (N * tilePitch) / COLUMN_COUNT
  const minSegLen = columnHeight + 2 * tileHeight * PAD_FACTOR
  const segLen = Math.max(baseSegLen, minSegLen)
  const totalLen = COLUMN_COUNT * segLen
  const itemSpacing = totalLen / N
  const offPad = (segLen - columnHeight) / 2

  return (
    <div ref={containerRef} className="h-full overflow-hidden px-2" style={{ touchAction: 'none' }}>
      <div className="grid grid-cols-2 gap-2 h-full">
        {[0, 1].map((colIdx) => (
          <div
            key={colIdx}
            ref={colIdx === 0 ? setColEl : undefined}
            className="overflow-hidden relative h-full"
          >
            {projects.map((project, i) => (
              <PathTile
                key={project.id}
                project={project}
                index={i}
                colIdx={colIdx}
                scroll={scroll}
                introProgress={introProgress}
                segLen={segLen}
                totalLen={totalLen}
                itemSpacing={itemSpacing}
                offPad={offPad}
                onSelect={onSelect}
                innerRef={colIdx === 0 && i === 0 ? setTileEl : undefined}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
