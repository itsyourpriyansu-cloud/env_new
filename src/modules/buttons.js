// ButtonCharStagger + ButtonDirectionalHover: lazily split button text into chars on first hover,
// and move the fill circle to where the pointer entered/left.
export function initButtons() {
  document.addEventListener(
    'mouseenter',
    (e) => {
      const el = e.target
      if (!(el instanceof HTMLElement) || !el.hasAttribute('data-btn-chars') || el.hasAttribute('data-btn-chars-split')) return
      el.setAttribute('data-btn-chars-split', '')
      const texts = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim())
      if (!texts.length) return
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim())
      for (const node of texts) {
        const wrap = document.createElement('span')
        wrap.setAttribute('data-button-animate-chars', '')
        ;[...node.textContent.trim()].forEach((ch, i) => {
          const s = document.createElement('span')
          s.textContent = ch
          s.style.transitionDelay = `${0.01 * i}s`
          if (ch === ' ') s.style.whiteSpace = 'pre'
          wrap.appendChild(s)
        })
        node.replaceWith(wrap)
      }
      void el.offsetWidth
      el.setAttribute('data-btn-chars-ready', '')
    },
    true,
  )

  const directional = (e) => {
    const el = e.target
    if (!(el instanceof HTMLElement) || !el.hasAttribute('data-btn-hover')) return
    const r = el.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    const d = Math.abs(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 50)
    const circle = el.querySelector('.btn__circle')
    if (!circle) return
    circle.style.left = `${x.toFixed(1)}%`
    circle.style.top = `${y.toFixed(1)}%`
    circle.style.width = `${115 + 2 * parseFloat(d.toFixed(1))}%`
  }
  document.addEventListener('mouseenter', directional, true)
  document.addEventListener('mouseleave', directional, true)
}
