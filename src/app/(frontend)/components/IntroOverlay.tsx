'use client'

import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const SEEN_KEY = 'room608-intro-seen'
const HOLD_MS = 2000

/* Full-viewport logo splash shown the first time the home page loads in a
   session. Dismisses on click or after HOLD_MS, fading out to reveal the
   gallery underneath. Server-rendered visible so first-time visitors see it
   before hydration; the inline script hides it pre-paint on repeat visits. */
export function IntroOverlay() {
  const [phase, setPhase] = useState<'showing' | 'leaving' | 'done'>('showing')

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {}
    setPhase((p) => (p === 'showing' ? 'leaving' : p))
  }, [])

  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {}
    if (seen) {
      setPhase('done')
      return
    }
    const t = setTimeout(dismiss, HOLD_MS)
    return () => clearTimeout(t)
  }, [dismiss])

  if (phase === 'done') return null

  return (
    <>
      <AnimatePresence onExitComplete={() => setPhase('done')}>
        {phase === 'showing' && (
          <motion.div
            key="intro"
            id="intro-overlay"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            onClick={dismiss}
            className="dot-grid-bg fixed inset-0 z-50 flex cursor-pointer items-center justify-center"
            aria-label="Room 608 — click to enter"
          >
            {/* Plain img (not next/image) so the splash frame needs no extra
                round-trip through the optimizer on first paint. */}
            <img
              src="/logo hd.png"
              alt="room608 logo"
              draggable={false}
              className="w-[min(40vw,240px)] select-none border border-[var(--card-border)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
      {/* Runs during initial HTML parse, before hydration: hides the overlay
          pre-paint when the intro has already played this session. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem('${SEEN_KEY}')==='1'){var e=document.getElementById('intro-overlay');if(e)e.style.display='none'}}catch(e){}`,
        }}
      />
    </>
  )
}
