import { gsap, ScrollTrigger, $$ } from '../lib/gsap.js'

const EASE = 'power4.inOut'
const DURATION = 0.8

// RevealOnScroll: [data-reveal-group] children fade/slide up in a stagger when the group scrolls in.
export function reveal(root = document, { immediate = false } = {}) {
  const groups = root.matches?.('[data-reveal-group]') ? [root] : $$('[data-reveal-group]', root)
  groups.forEach((group) => {
    if (group.dataset.revealInit) return
    group.dataset.revealInit = ''
    const stagger = (parseFloat(group.dataset.stagger) || 100) / 1000
    const distance = group.dataset.distance || '2em'
    const start = group.dataset.start || 'top 80%'
    const unpend = () => {
      group.classList.remove('js-reveal-pending')
      $$('.js-reveal-pending', group).forEach((el) => el.classList.remove('js-reveal-pending'))
    }
    const tweenIn = (el) => ({ y: 0, autoAlpha: 1, duration: DURATION, ease: EASE, onComplete: () => gsap.set(el, { clearProps: 'all' }) })
    const children = Array.from(group.children).filter((c) => c instanceof HTMLElement)

    if (!children.length) {
      gsap.set(group, { y: distance, autoAlpha: 0 })
      unpend()
      const play = () => gsap.to(group, tweenIn(group))
      immediate ? play() : ScrollTrigger.create({ trigger: group, start, once: true, onEnter: play })
      return
    }

    const items = []
    children.forEach((child) => {
      const nested = child.matches('[data-reveal-group-nested]') ? child : child.querySelector(':scope [data-reveal-group-nested]')
      if (nested) {
        const includeParent =
          child.dataset.ignore !== 'true' && (child.dataset.ignore === 'false' || nested.dataset.ignore === 'false')
        const nestedChildren = Array.from(nested.children).filter((c) => c instanceof HTMLElement && c.dataset.ignore !== 'true')
        items.push({ type: 'nested', parentEl: child, nestedEl: nested, includeParent, nestedChildren })
      } else if (child.dataset.ignore !== 'true') {
        items.push({ type: 'item', el: child })
      }
    })

    items.forEach((it) => {
      if (it.type === 'item') {
        const d = it.el.matches('[data-reveal-group-nested]') ? distance : it.el.dataset.distance || distance
        gsap.set(it.el, { y: d, autoAlpha: 0 })
      } else {
        if (it.includeParent) gsap.set(it.parentEl, { y: distance, autoAlpha: 0 })
        const d = it.nestedEl.dataset.distance || distance
        it.nestedChildren.forEach((c) => gsap.set(c, { y: d, autoAlpha: 0 }))
      }
    })
    unpend()

    const play = () => {
      const tl = gsap.timeline()
      items.forEach((it, i) => {
        const at = i * stagger
        if (it.type === 'item') return tl.to(it.el, tweenIn(it.el), at)
        if (it.includeParent) tl.to(it.parentEl, tweenIn(it.parentEl), at)
        const own = parseFloat(it.nestedEl.dataset.stagger)
        const s = isNaN(own) ? stagger : own / 1000
        it.nestedChildren.forEach((c, j) => tl.to(c, tweenIn(c), at + j * s))
      })
    }
    immediate ? play() : ScrollTrigger.create({ trigger: group, start, once: true, onEnter: play })
  })
}

export function initReveal() {
  reveal(document)
  // Anything still pending (no reveal group owns it) must not stay invisible.
  $$('.js-reveal-pending').forEach((el) => el.classList.remove('js-reveal-pending'))
}
