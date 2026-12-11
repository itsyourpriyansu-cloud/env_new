import { gsap, ScrollTrigger, $, $$, debounce } from '../lib/gsap.js'

const breakpoint = () => {
  const w = window.innerWidth
  return w <= 479 ? 'mobile-portrait' : w <= 767 ? 'mobile-landscape' : w <= 991 ? 'tablet' : 'desktop'
}
const stickyTop = (section) => {
  const card = $('[data-stacking-card]', section)
  return (card && parseFloat(getComputedStyle(card).top)) || 0
}
const list = (el, attr) => {
  const v = (el.getAttribute(attr) || '').split(',').map((s) => s.trim()).filter(Boolean)
  return v.length ? v : ['0em', '0em', '0em']
}
// "calc(-100% - 24px)" relative to the card width, as the original does.
const resolveCalc = (value, el) => {
  const m = value.match(/^calc\((-?\d+(?:\.\d+)?)%\s*([+-])\s*(\d+(?:\.\d+)?)px\)$/)
  if (!m) return value
  return (parseFloat(m[1]) / 100) * el.offsetWidth + (m[2] === '+' ? 1 : -1) * parseFloat(m[3])
}

// StickyCards: cards pinned via CSS sticky; scrubbed rotate/offset while stacking, then an elastic "pulse" on landing.
function setup(section) {
  // --cards-stack-card-height = tallest card, used by the CSS for the sticky offsets.
  const all = $$('[data-stacking-card]', section)
  const measure = () => {
    const h = all.reduce((m, c) => Math.max(m, c.offsetHeight), 0)
    if (h > 0) section.style.setProperty('--cards-stack-card-height', `${h}px`)
  }
  measure()
  const ro = new ResizeObserver(measure)
  all.forEach((c) => ro.observe(c))

  let cleanups = []
  const build = () => {
    const bp = breakpoint()
    const key = bp === 'desktop' ? 'desktop' : bp === 'tablet' ? 'tablet' : 'mobile'
    const enabledKey = { desktop: 'stackingCardsDesktop', tablet: 'stackingCardsTablet', mobile: 'stackingCardsMobile' }[key]
    if (section.dataset[enabledKey] !== 'true') return
    const cards = $$('[data-stacking-card]', section)
    if (!cards.length) return
    const top = stickyTop(section)
    let rotate = (section.getAttribute(`data-stacking-cards-${key}-rotate`) || '').split(/[\s,]+/).map(parseFloat)
    if (!rotate.length || rotate.some(isNaN)) rotate = [0, 4, -4]
    const xs = list(section, `data-stacking-cards-${key}-x`)
    const ys = list(section, `data-stacking-cards-${key}-y`)

    cards.forEach((card, i) => {
      const target = $('[data-stacking-card-target]', card)
      if (!target) return
      gsap.set(target, { rotate: 0, x: 0, y: 0, scale: 1, zIndex: cards.length - i })
      const tween = gsap.to(target, {
        rotate: rotate[i % rotate.length],
        x: resolveCalc(xs[i % xs.length], target),
        y: ys[i % ys.length],
        ease: 'power1.in',
        overwrite: 'auto',
        scrollTrigger: { trigger: card, start: 'top 75%', end: `top-=${top} top`, scrub: true },
      })
      const pulse = ScrollTrigger.create({
        trigger: card,
        start: `top-=${top} top`,
        onEnter: () => {
          const cs = getComputedStyle(target)
          const w = target.offsetWidth
          const h = target.offsetHeight
          const amt = (parseFloat(cs.getPropertyValue('--stacking-card-pulse')) || 1.5) * parseFloat(cs.fontSize)
          gsap
            .timeline()
            .to(target, { scaleX: (w + amt) / w, scaleY: (h - 0.33 * amt) / h, duration: 0.1, ease: 'power1.out' })
            .to(target, { scaleX: 1, scaleY: 1, duration: 1, ease: 'elastic.out(1, 0.3)' })
        },
      })
      cleanups.push(() => {
        tween.scrollTrigger?.kill()
        tween.kill()
        pulse.kill()
        gsap.killTweensOf(target)
        gsap.set(target, { clearProps: 'all' })
      })
    })
  }

  build()
  let lastBp = breakpoint()
  let lastTop = stickyTop(section)
  window.addEventListener(
    'resize',
    debounce(() => {
      const bp = breakpoint()
      const top = stickyTop(section)
      if (bp === lastBp && Math.abs(top - lastTop) < 1) return
      lastBp = bp
      lastTop = top
      cleanups.forEach((fn) => fn())
      cleanups = []
      build()
      ScrollTrigger.refresh()
    }),
  )
}

export function initStackingCards() {
  $$('[data-stacking-cards-init]').forEach(setup)
}
