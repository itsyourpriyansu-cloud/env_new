import { gsap, CustomEase, ScrollTrigger, $, $$ } from '../lib/gsap.js'

// PageTransition, adapted for a multi-page site: the "leave" half plays before navigating,
// the "enter" half plays on the next page load (handed over via sessionStorage).
if (!CustomEase.get('osmo')) CustomEase.create('osmo', '0.625, 0.05, 0, 1')
const DEFAULTS = { ease: 'osmo', duration: 0.6 }
const SPEED = 2.25 / 1.45
const KEY = 'evz-transition'
const LABELS = {
  '': 'Home.', work: 'Work.', approach: 'Approach.', company: 'Company.', careers: 'Careers.', ideas: 'Ideas.',
  contact: 'Contact.', solutions: 'Solutions.', 'case-study': 'Case study.', leader: 'Leadership.', profile: 'Profile.',
}
const labelFor = (path) => LABELS[path.split('/').filter(Boolean)[0] ?? ''] ?? 'Hi there'
const page = () => $$('[data-transition-page]').find((el) => el.getClientRects().length > 0) ?? null
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function parts() {
  const wrap = $('[data-transition-wrap]')
  const p = {
    panel: $('[data-transition-panel]', wrap || document),
    panelTop: $('[data-transition-panel-top]', wrap || document),
    panelBottom: $('[data-transition-panel-bottom]', wrap || document),
    label: $('[data-transition-label]', wrap || document),
    labelText: $('[data-transition-label-text]', wrap || document),
  }
  return wrap && Object.values(p).every(Boolean) ? p : null
}

function setLabel(el, text) {
  el.replaceChildren()
  const letters = []
  for (const ch of text) {
    if (ch === ' ') { el.append(' '); continue }
    const outer = document.createElement('span')
    outer.className = 'transition__label-letter'
    const inner = document.createElement('span')
    inner.className = 'transition__label-letter-inner'
    inner.textContent = ch
    outer.append(inner)
    el.append(outer)
    letters.push(inner)
  }
  return letters
}

function leave(content, text) {
  const p = parts()
  if (!p) return Promise.resolve()
  const letters = setLabel(p.labelText, text)
  return new Promise((done) => {
    const tl = gsap.timeline({ defaults: DEFAULTS, onComplete: done })
    tl.timeScale(SPEED)
    tl.set(p.panel, { autoAlpha: 1 }, 0)
    tl.set(p.label, { autoAlpha: 1 }, 0)
    tl.set(p.panelTop, { scaleY: 0, height: '15vw' }, 0)
    tl.set(p.panelBottom, { scaleY: 1, height: '20vw' }, 0)
    tl.fromTo(p.panel, { yPercent: 0 }, { yPercent: -100, duration: 0.8 }, 0)
    tl.fromTo(p.panelTop, { scaleY: 0 }, { scaleY: 1, duration: 0.8 }, '<')
    tl.fromTo(letters, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: { amount: 0.06 } }, '<+=0.4')
    tl.fromTo(content, { y: '0vh' }, { y: '-15vh', duration: 0.8 }, 0)
  })
}

function enter(content, text) {
  const p = parts()
  if (!p) return
  const letters = setLabel(p.labelText, text)
  // Start from the exact end state of leave().
  gsap.set(p.panel, { autoAlpha: 1, yPercent: -100 })
  gsap.set(p.label, { autoAlpha: 1 })
  gsap.set(p.panelTop, { scaleY: 1, height: '15vw' })
  gsap.set(p.panelBottom, { scaleY: 1, height: '20vw' })
  gsap.set(letters, { yPercent: 0 })
  const tl = gsap.timeline({ defaults: DEFAULTS, onComplete: () => ScrollTrigger.refresh() })
  tl.timeScale(SPEED)
  tl.add('startEnter', 0.45)
  tl.fromTo(p.panel, { yPercent: -100 }, { yPercent: -200, duration: 1, overwrite: 'auto', immediateRender: false }, 'startEnter')
  tl.fromTo(p.panelBottom, { scaleY: 1 }, { scaleY: 0, duration: 1, immediateRender: false }, '<')
  tl.set(p.panel, { autoAlpha: 0 }, '>')
  tl.to(letters, { yPercent: -100, duration: 1.2, ease: 'expo.inOut', overwrite: 'auto', stagger: { amount: -0.06 } }, 'startEnter-=0.4')
  tl.fromTo(content, { y: '15vh' }, { y: '0vh', duration: 1, clearProps: 'transform' }, 'startEnter')
  tl.add('pageReady')
  tl.set(p.label, { autoAlpha: 0 }, 'pageReady')
}

export function initPageTransition() {
  const incoming = sessionStorage.getItem(KEY)
  sessionStorage.removeItem(KEY)
  if (incoming && !reduced() && page()) {
    window.scrollTo(0, 0)
    enter(page(), incoming)
  }

  let busy = false
  document.addEventListener('click', async (e) => {
    if (reduced() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target instanceof Element && e.target.closest('a[href]')
    if (!(a instanceof HTMLAnchorElement) || a.target || a.hasAttribute('download') || a.hasAttribute('data-no-transition')) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin) return
    const samePath = url.pathname === location.pathname
    if (samePath && (url.hash || url.search !== location.search)) return
    e.preventDefault()
    if (busy) return
    busy = true
    const text = labelFor(samePath ? location.pathname : url.pathname)
    const content = page()
    if (content) await leave(content, text)
    sessionStorage.setItem(KEY, text)
    location.href = url.pathname + url.search
  })
  // Back/forward cache restores the covered page; reset it.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return
    busy = false
    const p = parts()
    if (!p) return
    gsap.set(p.panel, { autoAlpha: 0, clearProps: 'transform' })
    gsap.set([p.panelTop, p.panelBottom], { clearProps: 'transform,height' })
    gsap.set(p.label, { clearProps: 'opacity,visibility' })
    if (page()) gsap.set(page(), { clearProps: 'transform' })
  })
}
