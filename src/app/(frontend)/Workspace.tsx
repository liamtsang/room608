'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import type { Project } from '@/payload-types'
import { ProjectConveyor } from './components/ProjectConveyor'
import { usePageTransition } from './components/TransitionContext'
import { MobileGrid } from './components/MobileGrid'
import { MobileHamburger } from './components/MobileHamburger'
import { MobileDetail, type DetailMotion } from './components/MobileDetail'

function mod(n: number, m: number) {
  return ((n % m) + m) % m
}

export function Workspace({ projects }: { projects: Project[] }) {
  const { transitioning } = usePageTransition()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detailMotion, setDetailMotion] = useState<DetailMotion>({
    enter: 'right',
    exit: 'right',
  })

  const handleSelectProject = useCallback((id: number, side: 'left' | 'right' = 'right') => {
    setDetailMotion({ enter: side, exit: side })
    setSelectedId(id)
  }, [])

  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const handleCloseDetail = useCallback(() => {
    // Back button / Escape: leave the way the panel came in. Swipe navigation
    // may have left `exit` pointing elsewhere, so re-sync it to `enter`.
    setDetailMotion((m) => ({ ...m, exit: m.enter }))
    setSelectedId(null)
  }, [])

  // Committed horizontal swipe: step to the adjacent project, wrapping to
  // match the looping gallery. Old and new panels travel the same direction,
  // glued edge-to-edge via fromX (see DetailMotion).
  const handleNavigate = useCallback(
    (dir: 1 | -1, fromX: number) => {
      setDetailMotion(
        dir === 1
          ? { enter: 'right', exit: 'left', fromX }
          : { enter: 'left', exit: 'right', fromX },
      )
      setSelectedId((id) => {
        if (id == null) return id
        const idx = projects.findIndex((p) => p.id === id)
        if (idx === -1) return id
        return projects[mod(idx + dir, projects.length)].id
      })
    },
    [projects],
  )

  const handleSwipeClose = useCallback(() => {
    setDetailMotion((m) => ({ ...m, exit: 'down' }))
    setSelectedId(null)
  }, [])

  // Escape key closes detail view on desktop
  useEffect(() => {
    if (isMobile || selectedId == null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseDetail()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isMobile, selectedId, handleCloseDetail])

  const selected = projects.find((p) => p.id === selectedId) ?? null

  // Neighbors in gallery order, for the peek panels that track a horizontal
  // drag. With two projects both peeks show the same (only other) project.
  const selectedIdx = selected ? projects.indexOf(selected) : -1
  const hasNeighbors = selectedIdx !== -1 && projects.length > 1
  const prevProject = hasNeighbors ? projects[mod(selectedIdx - 1, projects.length)] : null
  const nextProject = hasNeighbors ? projects[mod(selectedIdx + 1, projects.length)] : null

  if (isMobile) {
    return (
      // h-dvh, not h-screen: 100vh on iOS is the toolbar-collapsed viewport,
      // and since nothing here scrolls the document the toolbar never
      // collapses — a 100vh panel keeps its bottom (and the end of scrolled
      // content) permanently behind the browser chrome.
      <div className="relative h-dvh overflow-hidden">
        <MobileHamburger />
        {/* Grid stays mounted while a detail is open so the intro animation and
            scroll position survive opening a project and coming back. The detail
            panel slides over it instead of swapping it out. */}
        <div className="absolute inset-0">
          {!transitioning && <MobileGrid projects={projects} onSelect={handleSelectProject} />}
        </div>
        <AnimatePresence custom={detailMotion}>
          {selected && (
            <MobileDetail
              key={`detail-${selected.id}`}
              project={selected}
              detailMotion={detailMotion}
              prevProject={prevProject}
              nextProject={nextProject}
              canNavigate={projects.length > 1}
              onNavigate={handleNavigate}
              onSwipeClose={handleSwipeClose}
            />
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div className="h-screen">
      <div className="relative h-full overflow-hidden">
        {/* Grid view — kept mounted across detail open/close so conveyor scroll state is preserved.
            Selection now slides a panel out from behind the clicked tile inside the conveyor. */}
        <AnimatePresence>
          {!transitioning && (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 100, damping: 30 }}
              className="absolute inset-0"
            >
              <ProjectConveyor
                projects={projects}
                onSelect={handleSelectProject}
                onClose={handleCloseDetail}
                selectedId={selectedId}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {projects.length === 0 && (
          <div className="flex h-full items-center justify-center opacity-40">
            <p>No projects to display.</p>
          </div>
        )}
      </div>
    </div>
  )
}
