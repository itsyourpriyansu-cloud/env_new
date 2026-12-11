import { gsap, $, $$ } from '../lib/gsap.js'

// RadialCardsMarquee: a pinned fan of cards rotating around a far-below origin as you scroll.
function setup(section) {
  const pin = $('[data-radial-cards-marquee-pin]', section)
  const list = $('[data-radial-cards-marquee-list]', section)
  if (!pin || !list) return
  const count = list.children.length
  if (count < 2) return
  const step = () => parseFloat(getComputedStyle(list).getPropertyValue('--step')) || 14
  const setOrigin = () => {
    const cs = getComputedStyle(list)
    const radius = parseFloat(cs.getPropertyValue('--radius')) || 90
    gsap.set(list, { transformOrigin: `50% ${radius * (parseFloat(cs.fontSize) || 16)}px` })
  }
  setOrigin()
  gsap.fromTo(
    list,
    { rotate: 0 },
    {
      rotate: () => -step() * (count - 1),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        pin,
        start: 'bottom bottom',
        end: () => '+=' + window.innerHeight * (count - 1) * 0.6,
        scrub: true,
        invalidateOnRefresh: true,
        onRefresh: setOrigin,
      },
    },
  )
}

export function initRadialCards() {
  $$('[data-radial-cards-marquee]').forEach(setup)
}
