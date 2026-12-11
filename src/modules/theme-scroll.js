import { gsap, ScrollTrigger, $ } from '../lib/gsap.js'

const THEMES = ['white', 'subtle', 'normal', 'deep', 'dark']
const NAV_LINE = 'top+=96'

// ThemeScroll: body[data-theme] follows [data-theme-trigger] sections; the nav follows [data-nav-theme] sections.
export function initThemeScroll() {
  const body = document.body
  const nav = $('[data-site-nav]')
  const visible = (el) => el.getClientRects().length > 0
  const triggers = gsap.utils.toArray('[data-theme-trigger]').filter(visible)
  const navTriggers = gsap.utils.toArray('[data-nav-theme]').filter(visible)
  const themeOf = (el) => (THEMES.includes(el?.dataset.themeTrigger) ? el.dataset.themeTrigger : undefined)
  const navThemeOf = (el) => (THEMES.includes(el?.dataset.navTheme) ? el.dataset.navTheme : undefined)

  let t
  const swap = (fn) => {
    body.classList.add('theme-swap')
    clearTimeout(t)
    t = setTimeout(() => body.classList.remove('theme-swap'), 500)
    fn()
  }
  const setBody = (theme) => swap(() => (theme ? (body.dataset.theme = theme) : delete body.dataset.theme))
  const setNav = (theme) => swap(() => nav && (theme ? (nav.dataset.theme = theme) : delete nav.dataset.theme))

  const sts = triggers.map((el, i) =>
    ScrollTrigger.create({
      trigger: el,
      start: `${gsap.utils.clamp(0, 100, Number(el.dataset.themeAt) || 0)}% center`,
      onEnter: () => setBody(themeOf(el)),
      onLeaveBack: () => setBody(themeOf(triggers[i - 1])),
    }),
  )
  const navSts = navTriggers.map((el) => {
    const theme = navThemeOf(el)
    return ScrollTrigger.create({
      trigger: el,
      start: `top ${NAV_LINE}`,
      end: `bottom ${NAV_LINE}`,
      onToggle: (self) => setNav(self.isActive ? theme : undefined),
    })
  })

  // Hide the nav while scrolling down past the first screenful; any upward scroll or keyboard focus brings it back.
  if (nav) {
    // The top progressive-blur strip is a separate layer under the nav, so it is hidden through <html>.
    const hide = (on) => {
      nav.toggleAttribute('data-nav-hidden', on)
      document.documentElement.classList.toggle('nav-hidden', on)
    }
    let lastY = window.scrollY
    addEventListener('scroll', () => {
      const y = window.scrollY
      if (Math.abs(y - lastY) < 4) return // ignore jitter
      hide(y > lastY && y > nav.offsetHeight * 2 && !nav.contains(document.activeElement))
      lastY = y
    }, { passive: true })
    nav.addEventListener('focusin', () => hide(false))
  }

  // Sync state once layout has settled (e.g. reload mid-page).
  const sync = () => {
    let current
    sts.forEach((st, i) => st.start <= window.scrollY && (current = triggers[i]))
    setBody(themeOf(current))
    setNav(navThemeOf(navTriggers[navSts.findIndex((st) => st.isActive)]))
  }
  ScrollTrigger.addEventListener('refresh', sync)
}
