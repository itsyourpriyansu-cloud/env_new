import { initSmoothScroll, ScrollTrigger } from './lib/gsap.js'
import { initPageTransition } from './modules/page-transition.js'
import { initButtons } from './modules/buttons.js'
import { initHero } from './modules/hero.js'
import { initFitText } from './modules/fit-text.js'
import { initReveal } from './modules/reveal.js'
import { initThemeScroll } from './modules/theme-scroll.js'
import { initMobileNav } from './modules/mobile-nav.js'
import { initCursorMarquee } from './modules/cursor-marquee.js'
import { initShowreel } from './modules/showreel.js'
import { initLogoWall } from './modules/logo-wall.js'
import { initRotatingWords } from './modules/rotating-words.js'
import { initImageTrail } from './modules/image-trail.js'
import { initHorizontalScroll } from './modules/horizontal-scroll.js'
import { initProjectsStacking } from './modules/projects-stacking.js'
import { initStackingCards } from './modules/stacking-cards.js'
import { initRadialCards } from './modules/radial-cards.js'
import { initFollower } from './modules/follower.js'
import { initCarousel } from './modules/carousel.js'
import { initFilter } from './modules/filter.js'
import { initContactForm } from './modules/contact-form.js'
import { initFooterParallax } from './modules/footer-parallax.js'
import { initFeaturePills } from './modules/feature-pills.js'
import { initDirectionalHover } from './modules/directional-hover.js'
import { initCssMarquee } from './modules/css-marquee.js'
import { initTextSweep } from './modules/text-sweep.js'
import { initPreloader } from './modules/preloader.js'

// Order matters where pins change layout: pinned sections first, theme triggers last.
const modules = [
  initSmoothScroll, initPageTransition, initButtons, initHero, initFitText, initMobileNav, initCursorMarquee,
  initShowreel, initLogoWall, initRotatingWords, initImageTrail, initHorizontalScroll, initProjectsStacking,
  initStackingCards, initRadialCards, initFollower, initCarousel, initFilter, initContactForm, initFeaturePills, initDirectionalHover, initCssMarquee, initTextSweep, initFooterParallax,
  initThemeScroll,
]

// One broken component must not take the rest of the page down.
for (const init of modules) {
  try { init() } catch (err) { console.error(`[${init.name}]`, err) }
}

// Reveals wait for the intro reel, so the first view animates in as it is uncovered.
const intro = (() => {
  try { return initPreloader() } catch (err) {
    console.error('[initPreloader]', err)
    document.documentElement.classList.remove('is-preloading', 'pl-cover')
    return Promise.resolve()
  }
})()
intro.then(() => {
  try { initReveal() } catch (err) { console.error('[initReveal]', err) }
  ScrollTrigger.refresh()
})

document.fonts.ready.then(() => ScrollTrigger.refresh())
window.addEventListener('load', () => ScrollTrigger.refresh())
