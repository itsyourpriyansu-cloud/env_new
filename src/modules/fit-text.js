import { $$ } from '../lib/gsap.js'

// useFitText: on phones the HeroText h1 is sized so its longest line fills the width exactly.
function fit(el, { maxFontPx = 128, minFontPx = 24, referencePx = 100, mediaQuery } = {}) {
  const mq = mediaQuery ? window.matchMedia(mediaQuery) : null
  const apply = () => {
    if (mq && !mq.matches) {
      el.style.removeProperty('font-size')
      el.style.removeProperty('white-space')
      return
    }
    el.style.whiteSpace = 'nowrap'
    el.style.fontSize = `${referencePx}px`
    const w = el.clientWidth
    const sw = el.scrollWidth
    if (!w || !sw) return el.style.removeProperty('font-size')
    el.style.fontSize = `${Math.max(minFontPx, Math.min(maxFontPx, Math.floor((referencePx * w) / sw)))}px`
  }
  apply()
  let lastW = -1
  new ResizeObserver(([entry]) => {
    const w = Math.round(entry?.contentRect.width ?? el.clientWidth)
    if (w !== lastW) { lastW = w; apply() }
  }).observe(el)
  mq?.addEventListener('change', apply)
  document.fonts?.ready.then(apply)
}

export function initFitText() {
  $$('h1[class*="max-md:text-[clamp(2.5rem,13.5vw,6.25rem)]"]').forEach((h1) =>
    fit(h1, { maxFontPx: 172, referencePx: 172, mediaQuery: '(max-width: 47.999rem)' }),
  )
}
