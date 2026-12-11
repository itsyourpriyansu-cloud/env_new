import { gsap, $$ } from '../lib/gsap.js'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

const ON = 'currentColor'
const OFF = 'color-mix(in srgb, currentColor 20%, transparent)'
// Dim text that "fills in" left-to-right with a magenta leading edge, scrubbed by scroll.
const SWEEP = {
  backgroundImage: `linear-gradient(90deg, ${ON} 0%, ${ON} 40%, var(--color-brand-magenta, #ff0090) 50%, ${OFF} 60%, ${OFF} 100%)`,
  backgroundSize: '300% 100%',
  backgroundRepeat: 'no-repeat',
  backgroundPosition: '100% 0%',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
}

export function initTextSweep() {
  // ParagraphSweep: split into lines, each line sweeps in turn.
  $$('[data-anim="paragraph-sweep"]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      autoSplit: true,
      tag: 'span',
      aria: 'auto',
      onSplit: (self) => {
        gsap.set(self.lines, { ...SWEEP, paddingBottom: '0.25em', marginBottom: '-0.25em' })
        return gsap.to(self.lines, { backgroundPosition: '0% 0%', ease: 'none', stagger: { each: 0.25 }, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 60%', scrub: true } })
      },
    })
  })
  // Statement: pre-broken lines sweep across the whole section.
  $$('[data-anim="statement-section"]').forEach((section) => {
    const lines = gsap.utils.toArray(section.querySelectorAll('[data-anim="statement-line"]'))
    if (!lines.length) return
    gsap.set(lines, SWEEP)
    gsap.to(lines, { backgroundPosition: '0% 0%', ease: 'none', stagger: { each: 0.25 }, scrollTrigger: { trigger: section, start: 'top 50%', end: 'bottom 80%', scrub: true } })
  })
}
