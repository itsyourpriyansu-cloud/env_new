import { gsap, $, $$ } from '../lib/gsap.js'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

// NavMobile: full-screen menu; links get a magenta sweep across their text as it opens.
export function initMobileNav() {
  const dialog = $('[role="dialog"][aria-label="Navigation menu"]')
  const opener = dialog?.parentElement?.querySelector(':scope > button')
  if (!dialog || !opener) return
  const closeBtn = $('button[aria-label="Close menu"]', dialog)
  const magenta = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-magenta').trim() || '#ff0090'
  const burger = $('[data-mobile-nav-icon-burger]', dialog)
  const close = $('[data-mobile-nav-icon-close]', dialog)

  const tl = gsap.timeline({ paused: true })
  tl.fromTo(dialog, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0)
  if (burger && close) {
    tl.fromTo(burger, { autoAlpha: 1, rotation: 0 }, { autoAlpha: 0, rotation: 90, duration: 0.4, ease: 'power2.inOut' }, 0.05)
    tl.fromTo(close, { autoAlpha: 0, rotation: -90 }, { autoAlpha: 1, rotation: 0, duration: 0.4, ease: 'power2.inOut' }, 0.05)
  }
  // Split lazily: the dialog is display-hidden on desktop and SplitText needs layout.
  let lines = null
  const buildLines = () => {
    lines = $$('[data-mobile-nav-link]', dialog).flatMap((link) => {
      const color = getComputedStyle(link).color
      const split = SplitText.create(link, { type: 'lines', tag: 'span', aria: 'auto' })
      gsap.set(split.lines, {
        backgroundImage: `linear-gradient(90deg, ${color} 0%, ${color} 40%, ${magenta} 50%, transparent 60%, transparent 100%)`,
        backgroundSize: '300% 100%', backgroundRepeat: 'no-repeat', backgroundPosition: '100% 0%',
        backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent',
        paddingBottom: '0.25em', marginBottom: '-0.25em',
      })
      return split.lines
    })
    if (lines.length) tl.fromTo(lines, { backgroundPosition: '100% 0%' }, { backgroundPosition: '0% 0%', duration: 0.9, ease: 'power2.out', stagger: 0.06 }, 0.15)
    const fades = $$('[data-mobile-nav-fade]', dialog)
    if (fades.length) tl.fromTo(fades, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0.25)
  }

  let isOpen = false, closing = null, prevOverflow = ''
  const onKey = (e) => e.key === 'Escape' && setOpen(false)
  function setOpen(open) {
    if (open === isOpen) return
    isOpen = open
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    opener.setAttribute('aria-expanded', String(open))
    if (open) {
      dialog.removeAttribute('inert')
      if (!lines) buildLines()
      closing?.kill()
      reduced ? tl.progress(1).pause() : tl.restart()
      prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKey)
      closeBtn?.focus()
      return
    }
    dialog.setAttribute('inert', '')
    tl.pause()
    if (reduced) tl.progress(0).pause()
    else closing = gsap.to(dialog, { autoAlpha: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => tl.progress(0).pause() })
    document.body.style.overflow = prevOverflow
    document.removeEventListener('keydown', onKey)
    opener.focus()
  }
  opener.addEventListener('click', () => setOpen(true))
  closeBtn?.addEventListener('click', () => setOpen(false))
  $$('a', dialog).forEach((a) => a.addEventListener('click', () => setOpen(false)))
}
