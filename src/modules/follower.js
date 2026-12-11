import { gsap, $, $$ } from '../lib/gsap.js'

const EASE = 'power2.inOut'

// ProjectsGrid follower: a cursor-following window shows each card's visual, rolling up/down as you move between cards.
function setup(wrap) {
  const collection = $('[data-follower-collection]', wrap)
  const items = $$('[data-follower-item]', wrap)
  const cursor = $('[data-follower-cursor]', wrap)
  const inner = $('[data-follower-cursor-inner]', wrap)
  if (!collection || !cursor || !inner) return
  let current = null
  let first = true
  gsap.set(cursor, { xPercent: -50, yPercent: -50 })
  const qx = gsap.quickTo(cursor, 'x', { duration: 0.6, ease: 'power3' })
  const qy = gsap.quickTo(cursor, 'y', { duration: 0.6, ease: 'power3' })
  window.addEventListener('mousemove', (e) => { qx(e.clientX); qy(e.clientY) })

  const out = (el, down) => {
    gsap.killTweensOf(el)
    gsap.to(el, { yPercent: down ? -100 : 100, duration: 0.5, ease: EASE, overwrite: 'auto', onComplete: () => el.remove() })
  }
  items.forEach((item, i) => {
    item.addEventListener('mouseenter', () => {
      const forward = current === null || i > current
      current = i
      $$('[data-follower-visual]', cursor).forEach((v) => out(v, forward))
      const visual = $('[data-follower-visual]', item)
      if (!visual) return
      const clone = visual.cloneNode(true)
      inner.appendChild(clone)
      if (first) first = false
      else gsap.fromTo(clone, { yPercent: forward ? 100 : -100 }, { yPercent: 0, duration: 0.5, ease: EASE, overwrite: 'auto' })
    })
    item.addEventListener('mouseleave', () => {
      const v = $('[data-follower-visual]', cursor)
      if (v) out(v, true)
    })
  })
  collection.addEventListener('mouseleave', () => {
    $$('[data-follower-visual]', cursor).forEach((v) => { gsap.killTweensOf(v); gsap.delayedCall(0.5, () => v.remove()) })
    first = true
    current = null
  })
}

export function initFollower() {
  $$('[data-follower-wrap]').forEach(setup)
}
