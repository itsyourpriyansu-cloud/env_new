import { $, $$, ScrollTrigger } from '../lib/gsap.js'

const setStatus = (el, active) => {
  el.setAttribute('data-filter-status', active ? 'active' : 'not-active')
  el.setAttribute('aria-hidden', active ? 'false' : 'true')
}

// Fade new items in over two frames, as the original's layout effect does.
const enterItems = (items) => {
  items.forEach((el) => { el.setAttribute('data-filter-status', 'transition-out'); el.setAttribute('aria-hidden', 'true') })
  requestAnimationFrame(() => requestAnimationFrame(() => items.forEach((el) => setStatus(el, true))))
}

// Filter buttons (Ideas). The live list re-renders per category from data; the snapshot stored each
// category's rendered list as <template data-filter-state>, which is swapped in here.
function setup(group) {
  const container = group.closest('section') || group.parentElement
  const region = $('[data-filter-region]', container.parentElement)
  const templates = Object.fromEntries($$('template[data-filter-state]', region?.parentElement || container).map((t) => [t.dataset.filterState, t]))
  const targets = $$('[data-filter-target]', group)

  targets.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (btn.getAttribute('data-filter-status') === 'active') return
      const key = btn.dataset.filterTarget
      targets.forEach((t) => {
        const on = t === btn
        t.setAttribute('data-filter-status', on ? 'active' : 'not-active')
        t.setAttribute('aria-pressed', String(on))
      })
      const tpl = templates[key]
      if (!region || !tpl) return
      $$('[data-filter-name]', region).forEach((el) => el.getAttribute('data-filter-status') === 'active' && el.setAttribute('data-filter-status', 'transition-out'))
      setTimeout(() => {
        region.innerHTML = tpl.innerHTML
        enterItems($$('[data-filter-name]', region))
        ScrollTrigger.refresh()
      }, 300)
    }),
  )
}

export function initFilter() {
  $$('[data-filter-group]').forEach(setup)
}
