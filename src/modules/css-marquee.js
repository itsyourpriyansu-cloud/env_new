import { $$ } from '../lib/gsap.js'

// CSS marquee (Careers values): list is duplicated for a seamless loop; speed scales with width; paused off-screen.
export function initCssMarquee() {
  $$('[data-css-marquee]').forEach((root) => {
    $$('[data-css-marquee-list]', root).forEach((list) => root.appendChild(list.cloneNode(true)))
    const lists = $$('[data-css-marquee-list]', root)
    lists.forEach((list) => {
      list.style.animationDuration = list.offsetWidth / 75 + 's'
      list.style.animationPlayState = 'paused'
    })
    new IntersectionObserver(
      (entries) => entries.forEach((en) => lists.forEach((l) => (l.style.animationPlayState = en.isIntersecting ? 'running' : 'paused'))),
      { threshold: 0 },
    ).observe(root)
  })
}
