import { $, $$ } from '../lib/gsap.js'

const OFFSETS = { top: 'translateY(-100%)', bottom: 'translateY(100%)', left: 'translateX(-100%)', right: 'translateX(100%)' }

// Edge the pointer crossed: "y" = top/bottom only, "x" = left/right only, "all" = nearest edge.
function edge(e, el, type) {
  const r = el.getBoundingClientRect()
  const x = e.clientX - r.left
  const y = e.clientY - r.top
  if (type === 'y') return y < r.height / 2 ? 'top' : 'bottom'
  if (type === 'x') return x < r.width / 2 ? 'left' : 'right'
  return Object.entries({ top: y, right: r.width - x, bottom: r.height - y, left: x }).reduce((a, b) => (a[1] < b[1] ? a : b))[0]
}

// DirectionalHover: a fill tile slides in from the edge the cursor entered and out through the edge it left.
export function initDirectionalHover() {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
  $$('[data-directional-hover]').forEach((root) => {
    const type = root.getAttribute('data-type') || 'all'
    $$('[data-directional-hover-item]', root).forEach((item) => {
      const tile = $('[data-directional-hover-tile]', item)
      if (!tile) return
      item.addEventListener('mouseenter', (e) => {
        const d = edge(e, item, type)
        tile.style.transition = 'none'
        tile.style.transform = OFFSETS[d] || 'translate(0, 0)'
        void tile.offsetHeight
        tile.style.transition = ''
        tile.style.transform = 'translate(0%, 0%)'
        item.setAttribute('data-status', `enter-${d}`)
      })
      item.addEventListener('mouseleave', (e) => {
        const d = edge(e, item, type)
        item.setAttribute('data-status', `leave-${d}`)
        tile.style.transform = OFFSETS[d] || 'translate(0, 0)'
      })
    })
  })
}
