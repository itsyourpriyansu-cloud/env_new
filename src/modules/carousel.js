import Swiper from 'swiper'
import { Navigation, Keyboard, Mousewheel } from 'swiper/modules'
import { $, $$ } from '../lib/gsap.js'

// PeopleSlider: Swiper with prev/next buttons; a drag of more than 8px swallows the click on a card link.
function setup(group) {
  const el = $('.swiper', group)
  if (!el) return
  const section = group.closest('section') || group.parentElement
  let start = null
  let dragged = false
  group.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY }; dragged = false })
  group.addEventListener('pointerup', (e) => {
    if (!start) return
    dragged = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8
    start = null
  })
  group.addEventListener('click', (e) => {
    if (!dragged) return
    dragged = false
    e.preventDefault()
    e.stopPropagation()
  }, true)

  new Swiper(el, {
    modules: [Navigation, Keyboard, Mousewheel],
    slidesPerView: 'auto',
    speed: 600,
    grabCursor: true,
    navigation: { nextEl: $('[data-swiper-next]', section), prevEl: $('[data-swiper-prev]', section) },
    keyboard: { enabled: true, onlyInViewport: false },
  })
}

export function initCarousel() {
  $$('[data-swiper-group]').forEach(setup)
}
