import { gsap, ScrollTrigger, $, $$ } from '../lib/gsap.js'

const shuffle = (arr) => {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const isShown = (el) => getComputedStyle(el).display !== 'none'

// ClientLogos: visible slots cycle through the full logo pool, one slot every 1.5s.
function setup(section) {
  const list = $('[data-logo-wall-list]', section)
  if (!list) return
  const items = $$('[data-logo-wall-item]', list)
  const doShuffle = section.dataset.logoWallShuffle !== 'false'
  const originals = items.map((i) => $('[data-logo-wall-target]', i)).filter(Boolean)
  let tl, visible = [], count = 0, pool = [], order = [], step = 0

  const reset = () => {
    tl?.kill()
    visible = items.filter(isShown)
    count = visible.length
    order = shuffle(Array.from({ length: count }, (_, i) => i))
    step = 0
    items.forEach((i) => $$('[data-logo-wall-target]', i).forEach((t) => t.remove()))
    pool = originals.map((o) => o.cloneNode(true))
    const src = doShuffle ? shuffle(pool) : pool
    pool = src.slice(0, count).concat(shuffle(src.slice(count)))
    for (let i = 0; i < count; i++) ($('[data-logo-wall-target-parent]', visible[i]) ?? visible[i]).appendChild(pool.shift())
    tl = gsap.timeline({ repeat: -1, repeatDelay: 1.5 })
    tl.call(next)
    tl.play()
  }

  function next() {
    if (items.filter(isShown).length !== count) return reset()
    if (!pool.length) return
    const slot = visible[order[step++ % count] ?? 0]
    if (!slot) return
    const parent = $('[data-logo-wall-target-parent]', slot) ?? slot.querySelector('*:has(> [data-logo-wall-target])') ?? slot
    if ($$('[data-logo-wall-target]', parent).length > 1) return
    const current = $('[data-logo-wall-target]', parent)
    const incoming = pool.shift()
    gsap.set(incoming, { yPercent: 50, autoAlpha: 0 })
    parent.appendChild(incoming)
    if (current) {
      gsap.to(current, {
        yPercent: -50, autoAlpha: 0, duration: 0.9, ease: 'expo.inOut',
        onComplete: () => { current.remove(); pool.push(current) },
      })
    }
    gsap.to(incoming, { yPercent: 0, autoAlpha: 1, duration: 0.9, delay: 0.1, ease: 'expo.inOut' })
  }

  reset()
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onEnter: () => tl?.play(), onLeave: () => tl?.pause(),
    onEnterBack: () => tl?.play(), onLeaveBack: () => tl?.pause(),
  })
  document.addEventListener('visibilitychange', () => (document.hidden ? tl?.pause() : tl?.play()))
}

export function initLogoWall() {
  $$('[data-logo-wall-cycle-init]').forEach(setup)
}
