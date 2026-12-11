import { gsap, ScrollTrigger, $, $$ } from '../lib/gsap.js'

// Keeps a CSS var in sync with an element's height (the original's ResizeObserver hook).
function measure(root, selector, cssVar) {
  const el = $(selector, root)
  if (!el) return
  const update = () => el.offsetHeight > 0 && root.style.setProperty(cssVar, `${el.offsetHeight}px`)
  update()
  new ResizeObserver(update).observe(el)
}

const pulse = (el) => {
  const w = el.offsetWidth
  const h = el.offsetHeight
  const amt = 1.5 * parseFloat(getComputedStyle(el).fontSize)
  gsap
    .timeline()
    .to(el, { scaleX: (w + amt) / w, scaleY: (h - 0.33 * amt) / h, duration: 0.1, ease: 'power1.out' })
    .to(el, { scaleX: 1, scaleY: 1, duration: 1, ease: 'elastic.out(1, 0.3)' })
}

// Home "Our work" stack: sticky project cards dim the one beneath and pulse when they land.
function setup(section) {
  measure(section, '[data-projects-stacking-intro]', '--projects-stack-intro-height')
  measure(section, '[data-projects-stacking-card]', '--projects-stack-measured-card-height')
  const cards = $$('[data-projects-stacking-card]', section)
  const targets = cards.map((c) => $('[data-projects-stacking-card-target]', c))
  cards.forEach((card, i) => {
    const target = targets[i]
    if (!target) return
    const top = () => parseFloat(getComputedStyle(card).top) || 0
    ScrollTrigger.create({ trigger: card, start: () => `top ${top()}px`, invalidateOnRefresh: true, onEnter: () => pulse(target) })
    const prev = targets[i - 1]
    if (prev) {
      gsap.fromTo(
        prev,
        { '--stack-dim': 0 },
        {
          '--stack-dim': Math.pow(0.75, i),
          ease: 'none',
          immediateRender: false,
          overwrite: 'auto',
          scrollTrigger: { trigger: card, start: 'top 75%', end: () => `top ${top()}px`, scrub: 0.5, invalidateOnRefresh: true },
        },
      )
    }
  })
  ScrollTrigger.addEventListener('refreshInit', () => section.setAttribute('data-projects-stacking-measuring', ''))
  ScrollTrigger.addEventListener('refresh', () => section.removeAttribute('data-projects-stacking-measuring'))
}

export function initProjectsStacking() {
  $$('[data-projects-stacking-init]').forEach(setup)
}
