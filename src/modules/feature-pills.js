import { gsap, $, $$, debounce } from '../lib/gsap.js'

const expandedWidth = (root) => getComputedStyle(root).getPropertyValue('--content-item-expanded').trim() || ''
const activeIndex = (items) => {
  const el = items.find((i) => i.getAttribute('data-active') === 'true')
  return el ? Number(el.getAttribute('data-feature-pills-index')) : null
}
const buttonHeight = (item) => {
  const b = $('[data-feature-pills-button]', item)
  return b ? Math.ceil(b.getBoundingClientRect().height) : 0
}
// Height of an item when open, measured with the mask un-clipped at the expanded width.
const heights = (item, width) => {
  const buttonH = buttonHeight(item)
  const inner = $('[data-feature-pills-inner]', item)
  let openH = 0
  if (inner) {
    const mask = $('.feature-pills__item-mask', item)
    const prevOverflow = mask?.style.overflow
    if (mask) mask.style.overflow = 'visible'
    const prevMax = inner.style.maxWidth
    if (width) inner.style.maxWidth = width
    openH = Math.ceil(inner.getBoundingClientRect().height)
    if (width) inner.style.maxWidth = prevMax || ''
    if (mask) mask.style.overflow = prevOverflow || ''
  }
  return { buttonH, openH: Math.max(buttonH, openH) }
}
const setExpanded = (item, open) => {
  const b = $('[data-feature-pills-button]', item)
  const c = $('[data-feature-pills-content]', item)
  if (!b || !c) return
  b.setAttribute('aria-expanded', String(open))
  c.setAttribute('aria-hidden', String(!open))
}
const syncVisuals = (visuals, index) =>
  visuals.forEach((v) => {
    const on = index !== null && Number(v.getAttribute('data-feature-pills-index')) === index
    v.setAttribute('data-active', String(on))
    v.setAttribute('aria-hidden', String(!on))
  })
const setRootActive = (root, close, cover, on) => {
  root.setAttribute('data-feature-pills-active', String(on))
  close?.setAttribute('aria-hidden', String(!on))
  if (cover) {
    cover.setAttribute('data-active', String(!on))
    cover.setAttribute('aria-hidden', String(on))
  }
}
const size = (el, props, instant) => {
  gsap.killTweensOf(el)
  if (instant) {
    if (props.height != null) el.style.height = `${props.height}px`
    if (props.width != null) el.style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
    return
  }
  gsap.to(el, { ...props, duration: 0.5, ease: 'back.out(2)', overwrite: true })
}

// ExpandingFeaturePills: pill buttons that grow into cards; one open at a time, synced with a visual.
function setup(root, moduleIndex) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const items = $$('[data-feature-pills-item]', root)
  const visuals = $$('[data-feature-pills-visual]', root)
  const cover = $('[data-feature-pills-cover]', root)
  const close = $('[data-feature-pills-close]', root)
  if (!items.length) return
  const prefix = `feature-pills-${moduleIndex}`
  const widths = new Map()
  const cache = new Map()
  const measureWidths = () => items.forEach((i) => {
    const w = i.style.width
    i.style.width = ''
    widths.set(i, Math.ceil(i.getBoundingClientRect().width))
    i.style.width = w
  })
  const measureHeights = () => { const w = expandedWidth(root); items.forEach((i) => cache.set(i, heights(i, w))) }
  const get = (i) => cache.get(i) ?? (cache.set(i, heights(i, expandedWidth(root))), cache.get(i))

  const collapse = (item) => {
    item.setAttribute('data-active', 'false')
    setExpanded(item, false)
    size(item, { height: get(item).buttonH, width: widths.get(item) || Math.ceil(item.getBoundingClientRect().width) }, reduced)
  }
  const open = (index) => {
    const current = activeIndex(items)
    if (current === index || !items[index]) return
    if (current !== null) collapse(items[current])
    const item = items[index]
    item.setAttribute('data-active', 'true')
    setExpanded(item, true)
    setRootActive(root, close, cover, true)
    size(item, { height: get(item).openH, width: '100%' }, reduced)
    syncVisuals(visuals, index)
  }
  const closeAll = () => {
    const current = activeIndex(items)
    if (current === null) return
    const item = items[current]
    const hadFocus = close && document.activeElement === close
    collapse(item)
    syncVisuals(visuals, null)
    setRootActive(root, close, cover, false)
    if (hadFocus) $('[data-feature-pills-button]', item)?.focus()
  }

  items.forEach((item, i) => {
    item.setAttribute('data-feature-pills-index', String(i))
    if (!item.hasAttribute('data-active')) item.setAttribute('data-active', 'false')
    const b = $('[data-feature-pills-button]', item)
    const c = $('[data-feature-pills-content]', item)
    if (b) {
      b.setAttribute('data-feature-pills-index', String(i))
      b.type = 'button'
      if (!b.id) b.id = `${prefix}-trigger-${i}`
    }
    if (b && c) {
      c.setAttribute('data-feature-pills-index', String(i))
      if (!c.id) c.id = `${prefix}-panel-${i}`
      b.setAttribute('aria-controls', c.id)
      c.setAttribute('role', 'region')
      c.setAttribute('aria-labelledby', b.id)
      if (!c.hasAttribute('aria-hidden')) c.setAttribute('aria-hidden', 'true')
      if (!b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', 'false')
    }
  })
  visuals.forEach((v, i) => v.setAttribute('data-feature-pills-index', String(i)))
  if (close) {
    close.type = 'button'
    if (!close.hasAttribute('aria-hidden')) close.setAttribute('aria-hidden', 'true')
    close.addEventListener('click', closeAll)
  }
  items.forEach((i) => (i.style.height = `${buttonHeight(i)}px`))
  setRootActive(root, close, cover, false)
  syncVisuals(visuals, null)
  measureHeights()
  items.forEach((item, i) => $('[data-feature-pills-button]', item)?.addEventListener('click', () => open(i)))
  root.addEventListener('keydown', (e) => e.key === 'Escape' && closeAll())

  window.addEventListener('resize', debounce(() => {
    const current = activeIndex(items)
    items.forEach((i) => i.getAttribute('data-active') !== 'true' && (i.style.width = ''))
    measureWidths()
    measureHeights()
    if (current === null) return items.forEach((i) => (i.style.height = `${buttonHeight(i)}px`))
    const item = items[current]
    const w = expandedWidth(root)
    const { openH } = get(item)
    if (reduced) { item.style.height = `${openH}px`; if (w) item.style.width = w; return }
    gsap.set(item, { height: openH, width: w || `${Math.ceil(item.getBoundingClientRect().width)}px` })
    if (w) item.style.width = w
  }, 200), { passive: true })

  measureWidths()
  open(0)
}

export function initFeaturePills() {
  $$('[data-feature-pills-init]').forEach((root) => setup(root, 0))
}
