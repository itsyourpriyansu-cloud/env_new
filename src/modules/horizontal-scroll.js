import { gsap, $$ } from '../lib/gsap.js'

// HorizontalCardsScroll: the section pins and its panels slide left as you scroll down.
export function initHorizontalScroll() {
  gsap.matchMedia().add(
    { isMobile: '(max-width:479px)', isMobileLandscape: '(max-width:767px)', isTablet: '(max-width:991px)', motion: '(prefers-reduced-motion: no-preference)' },
    ({ conditions: { isMobile, isMobileLandscape, isTablet, motion } }) => {
      if (!motion) return
      $$('[data-horizontal-scroll-wrap]').forEach((wrap) => {
        const disable = wrap.getAttribute('data-horizontal-scroll-disable')
        if ((disable === 'mobile' && isMobile) || (disable === 'mobileLandscape' && isMobileLandscape) || (disable === 'tablet' && isTablet)) return
        const panels = gsap.utils.toArray('[data-horizontal-scroll-panel]', wrap)
        if (panels.length < 2) return
        const section = wrap.closest('[data-horizontal-scroll-section]') ?? wrap
        gsap.to(panels, {
          x: () => -(wrap.scrollWidth - wrap.clientWidth),
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + (wrap.scrollWidth - wrap.clientWidth), scrub: true, pin: section, invalidateOnRefresh: true },
        })
      })
    },
  )
}
