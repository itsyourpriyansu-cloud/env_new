import { gsap } from '../lib/gsap.js'

// MarqueeCursor: over any [data-cursor-marquee-text] element, a pill follows the cursor with that text scrolling inside.
// The original registers each wrapped component as a root; one body-level root behaves the same.
export function initCursorMarquee() {
  if (!document.querySelector('[data-cursor-marquee-text]')) return
  const bp = getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-lg').trim() || '64rem'
  const mq = window.matchMedia(`(min-width: ${bp}) and (pointer: fine)`)
  const root = document.body
  let el, spans, qx, qy, current = null, lastTarget = null, x = 0, y = 0, pauseT, scrollT, inside = false

  const build = () => {
    if (el) return
    el = document.createElement('div')
    el.className = 'cursor-marquee'
    el.setAttribute('data-cursor-marquee-status', '')
    const card = document.createElement('div')
    card.className = 'cursor-marquee__card'
    spans = [false, true].map((dup) => {
      const s = document.createElement('span')
      s.className = dup ? 'cursor-marquee__text-span is--duplicate' : 'cursor-marquee__text-span'
      s.setAttribute('data-cursor-marquee-text-target', '')
      s.textContent = 'Learn more'
      card.appendChild(s)
      return s
    })
    el.appendChild(card)
    document.body.appendChild(el)
    gsap.set(el, { xPercent: -50, yPercent: -50 })
    qx = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' })
    qy = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' })
  }

  const pauseSoon = () => {
    clearTimeout(pauseT)
    pauseT = setTimeout(() => spans.forEach((s) => (s.style.animationPlayState = 'paused')), 400)
  }
  const evaluate = (target) => {
    el.dataset.theme = target.closest('[data-theme]')?.getAttribute('data-theme') ?? ''
    const hit = target.closest('[data-cursor-marquee-text], [data-cursor-marquee-ignore]')
    const next = hit && !hit.hasAttribute('data-cursor-marquee-ignore') ? hit : null
    if (next === current) return
    if (next) {
      clearTimeout(pauseT)
      const text = next.getAttribute('data-cursor-marquee-text') || ''
      spans.forEach((s) => {
        s.textContent = text
        s.style.animationPlayState = 'running'
        s.style.animationDuration = (text.length || 1) / 5 + 's'
      })
      el.setAttribute('data-cursor-marquee-status', 'active')
    } else {
      el.setAttribute('data-cursor-marquee-status', '')
      pauseSoon()
    }
    current = next
  }
  const reset = () => {
    inside = false
    current = lastTarget = null
    window.removeEventListener('scrollend', recheck)
    window.removeEventListener('scroll', onScroll)
    el?.setAttribute('data-cursor-marquee-status', '')
    if (el) pauseSoon()
  }
  // Content moves under a still cursor while scrolling: re-test what's under it once scrolling stops.
  function recheck() {
    if (!inside) return
    const under = document.elementFromPoint(x, y)
    under && root.contains(under) ? ((lastTarget = under), evaluate(under)) : reset()
  }
  function onScroll() { clearTimeout(scrollT); scrollT = setTimeout(recheck, 150) }

  const onMove = (e) => {
    x = e.clientX
    y = e.clientY
    if (!inside) {
      gsap.set(el, { x, y })
      inside = true
      'onscrollend' in window ? window.addEventListener('scrollend', recheck, { passive: true }) : window.addEventListener('scroll', onScroll, { passive: true })
    }
    qx(x)
    qy(y)
    if (e.target !== lastTarget && e.target instanceof Element) { lastTarget = e.target; evaluate(e.target) }
  }
  const sync = () => {
    if (mq.matches) {
      build()
      root.addEventListener('pointermove', onMove, { passive: true })
      root.addEventListener('pointerleave', reset)
    } else {
      reset()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', reset)
    }
  }
  mq.addEventListener('change', sync)
  sync()
}
