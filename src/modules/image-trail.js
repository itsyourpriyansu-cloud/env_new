import { gsap, ScrollTrigger, $$ } from '../lib/gsap.js'

const OPTS = { minWidth: 1024, moveDistance: 20, stopDuration: 420 }

// ImageTrail: images spawn under the cursor (desktop only) and spin out after a pause.
function setup(wrapper) {
  wrapper.addEventListener('mousemove', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-trail-disable]')) e.stopImmediatePropagation()
  })
  const images = $$('[data-trail="item"]', wrapper)
  if (!images.length) return
  const trailLength = Math.min(16, Math.max(1, images.length - 1))
  const state = { interval: null, index: 0, last: { x: 0, y: 0 }, stamps: new Map(), active: false }

  const hide = (img) =>
    img &&
    gsap.to(img, { opacity: 0, scale: 0, rotation: 240, duration: 0.7, ease: 'power2.in', onComplete: () => gsap.set(img, { autoAlpha: 0 }) })

  const show = (img, x, y) => {
    const r = img.getBoundingClientRect()
    Object.assign(img.style, { left: `${x - r.width / 2}px`, top: `${y - r.height / 2}px`, zIndex: String(state.index), display: 'block' })
    state.stamps.set(img, Date.now())
    const i = images.indexOf(img)
    gsap.fromTo(img, { autoAlpha: 0, scale: 0, rotation: -60 }, { scale: 1, rotation: [-12, 0, 12, 0][i % 4], autoAlpha: 1, duration: 0.3, overwrite: true })
    state.last = { x, y }
  }

  const onMove = (e) => {
    const r = wrapper.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    if (Math.hypot(state.last.x - x, state.last.y - y) <= window.innerWidth / OPTS.moveDistance) return
    show(images[state.index % images.length], x, y)
    hide(images[(state.index - trailLength) % images.length])
    state.index++
  }
  const sweep = () => {
    const now = Date.now()
    for (const [img, t] of state.stamps) if (now - t > OPTS.stopDuration) { hide(img); state.stamps.delete(img) }
  }
  const start = () => {
    if (state.active || window.innerWidth < OPTS.minWidth) return
    state.active = true
    wrapper.addEventListener('mousemove', onMove)
    state.interval = setInterval(sweep, 100)
  }
  const stop = () => {
    if (!state.active) return
    state.active = false
    wrapper.removeEventListener('mousemove', onMove)
    clearInterval(state.interval)
    images.forEach(hide)
    state.stamps.clear()
  }
  ScrollTrigger.create({ trigger: wrapper, start: 'top bottom', end: 'bottom top', onEnter: start, onEnterBack: start, onLeave: stop, onLeaveBack: stop })
  window.addEventListener('resize', () => (window.innerWidth < OPTS.minWidth ? stop() : start()))
}

export function initImageTrail() {
  if (!window.matchMedia('(min-width: 992px)').matches) return
  $$('[data-trail="wrapper"]').forEach(setup)
}
