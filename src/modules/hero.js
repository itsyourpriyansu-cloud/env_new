import { $ } from '../lib/gsap.js'

// HeroMedia "contextual" variant: the line under "Hello." depends on the visitor's local time.
// Envizon's own lines (env.in hero slides and positioning line), spread across the time slots.
const MESSAGES = {
  beforeWork: 'Creative campaigns with explosive imagination.',
  afterWork: 'Brand experiences with unending awesomeness.',
  lateNight: 'Communication design with impressive clarity.',
  weekend: 'Brand experiences with unending awesomeness.',
  friday: 'Creative campaigns with explosive imagination.',
  monday: 'Communication design with impressive clarity.',
  midweek: 'We communicate ideas, touch lives, weave through emotions and build businesses.',
}

export function messageFor(date) {
  const h = date.getHours()
  const d = date.getDay()
  if (h >= 5 && h < 9) return MESSAGES.beforeWork
  if (h >= 18) return MESSAGES.afterWork
  if (h < 5) return MESSAGES.lateNight
  if (d === 6 || d === 0) return MESSAGES.weekend
  if (d === 5) return MESSAGES.friday
  if (d === 1) return MESSAGES.monday
  return MESSAGES.midweek
}

export function initHero() {
  // Reduced motion: hold the hero video on its first frame.
  const video = $('[data-evz-hero-video]')
  if (video && matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause() }
  const reveal = $('.hero-media__reveal')
  const h1 = reveal && $('h1.optical-left', reveal)
  // Only the homepage hero uses the contextual variant (its h1 has the giant "Hello." classes).
  if (!h1 || !h1.className.includes('min(28.5vw')) return
  if (h1.nextElementSibling) return
  const p = document.createElement('p')
  p.className = 'font-body text-h4 text-(--theme-text-primary) cap-height leading-display-tight font-semibold'
  p.textContent = messageFor(new Date())
  h1.after(p)
}
