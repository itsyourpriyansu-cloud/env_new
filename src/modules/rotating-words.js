import { gsap, $$ } from '../lib/gsap.js'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

// RotatingText: "We build ___" where the last word cycles, with the box width tweening to fit each word.
export function initRotatingWords() {
  $$('[data-rotating-title]').forEach((title) => {
    const step = parseFloat(title.dataset.stepDuration || '1.75')
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      linesClass: 'rotating-line',
      onSplit() {
        const holders = $$('[data-rotating-words]', title)
        const holder = holders.find((h) => h.textContent.trim()) ?? null
        if (!holder) return
        holders.forEach((h) => h !== holder && h.remove())
        const words = (holder.dataset.rotatingWords || '').split(',').map((w) => w.trim()).filter(Boolean)
        if (!words.length) return
        const inner = document.createElement('span')
        inner.className = 'rotating-text__inner'
        const els = words.map((w) => {
          const s = document.createElement('span')
          s.className = 'rotating-text__word'
          s.textContent = w
          inner.appendChild(s)
          return s
        })
        holder.textContent = ''
        holder.appendChild(inner)
        requestAnimationFrame(() => {
          gsap.set(els, { yPercent: 150, autoAlpha: 0 })
          let index = 0
          gsap.set(els[0], { yPercent: 0, autoAlpha: 1 })
          inner.style.width = els[0].getBoundingClientRect().width + 'px'
          if (els.length < 2) return
          gsap.delayedCall(step, function rotate() {
            const nextIndex = (index + 1) % els.length
            const cur = els[index]
            const nxt = els[nextIndex]
            gsap.to(inner, { width: nxt.getBoundingClientRect().width, duration: 0.75, ease: 'power4.inOut' })
            if (cur && cur !== nxt) gsap.to(cur, { yPercent: -150, autoAlpha: 0, duration: 0.6, ease: 'power4.inOut' })
            gsap.fromTo(nxt, { yPercent: 150, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.75, ease: 'power4.inOut' })
            index = nextIndex
            gsap.delayedCall(step, rotate)
          })
        })
      },
    })
  })
}
