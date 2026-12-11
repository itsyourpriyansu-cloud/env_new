import { gsap, ScrollTrigger, $, $$ } from '../lib/gsap.js'

// FooterParallax: the footer rises from -25% while a dark overlay fades out as it scrolls into view.
export function initFooterParallax() {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    $$('[data-footer-parallax]').forEach((wrap) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'clamp(top bottom)', end: 'clamp(top top)', scrub: true, refreshPriority: -1 } })
      const inner = $('[data-footer-parallax-inner]', wrap)
      const dark = $('[data-footer-parallax-dark]', wrap)
      if (inner) tl.from(inner, { yPercent: -25, ease: 'linear' })
      if (dark) tl.from(dark, { opacity: 0.5, ease: 'linear' }, '<')
    })
  })
  // Refresh triggers whenever the page height changes (images, fonts, pinned sections).
  let height = document.documentElement.scrollHeight
  let raf = 0
  const main = $('main')
  if (main) {
    new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight
      if (h === height) return
      height = h
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { height = document.documentElement.scrollHeight; ScrollTrigger.refresh() })
    }).observe(main)
  }
}
