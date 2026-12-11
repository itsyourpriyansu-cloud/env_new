import { initButtons } from '../src/modules/buttons.js'

// Envizon design-system reference. Reads every value live from the cascade (captured CSS + brand layer),
// so nothing here is a copy that can drift. Loaded only by design-system/index.html.

const INK = '#20201e'
const PAPER = '#efece7'
const main = document.querySelector('[data-ds-main]')
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const val = (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue(name).trim()
const copy = (text) => `<button type="button" class="ds-copy" data-copy="${esc(text)}" aria-label="Copy ${esc(text)}">Copy</button>`

// ---- contrast (WCAG 2.x) ----
const probe = document.createElement('i')
probe.hidden = true
document.body.append(probe)
function rgb(color) {
  probe.style.color = ''
  probe.style.color = color
  const c = getComputedStyle(probe).color
  const n = c.match(/-?[\d.]+/g)?.map(Number)
  if (!n || n.length < 3) return null
  return c.startsWith('color(srgb') ? n.slice(0, 3).map((x) => x * 255) : n.slice(0, 3)
}
const lum = ([r, g, b]) => {
  const f = (x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
function ratio(a, b) {
  const x = rgb(a), y = rgb(b)
  if (!x || !y) return null
  const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p)
  return (hi + 0.05) / (lo + 0.05)
}
const grade = (r, need = 4.5) =>
  r == null ? '—' : `<span class="${r >= need ? 'ds-pass' : 'ds-fail'}">${r.toFixed(2)}:1 ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'fail'}</span>`
console.assert(Math.abs(ratio('#000', '#fff') - 21) < 0.01 && Math.abs(ratio('#fff', '#fff') - 1) < 0.01, 'contrast self-check')

const section = (id, title, lede, body) =>
  main.insertAdjacentHTML('beforeend', `<section class="ds-sec" id="${id}" data-ds-sec><h2>${title}</h2><p class="ds-lede">${lede}</p>${body}</section>`)

// ---- 1. Colour ----
const STEPS = ['25', '50', '75', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
function swatches(names) {
  return `<div class="ds-grid">${names
    .map((n) => {
      const v = val(n)
      return `<div class="ds-sw" data-ds-item><i style="background:var(${n})"></i><div><code>${n}</code>${copy(`var(${n})`)}<br>
        <code>${esc(v)}</code><br>ink text ${grade(ratio(INK, v))}<br>paper text ${grade(ratio(PAPER, v))}</div></div>`
    })
    .join('')}</div>`
}
section(
  'colour',
  'Colour',
  'Envizon yellow replaces the old magenta. The token <em>names</em> stay <code>magenta</code>/<code>pink</code> so the captured utilities keep working; only the values change. Yellow is a fill and marker colour: never set body text in yellow on a light surface (it measures about 1.6:1). For accent text use <code>--evz-accent-text</code> (ink on light, yellow on dark), which the brand layer already applies to <code>text-(--theme-cta)</code>, <code>text-brand-magenta</code> and the logo.',
  `<h3>Brand and surfaces</h3>${swatches(['--color-brand-magenta', '--color-surface-cream', '--color-base-dark', '--evz-accent-text'])}
   <h3>Yellow scale <small>(<code>--color-magenta-*</code>)</small></h3>${swatches(STEPS.map((s) => `--color-magenta-${s}`))}
   <h3>Warm neutral scale <small>(<code>--color-neutral-*</code>)</small></h3>${swatches(['0', ...STEPS].map((s) => `--color-neutral-${s}`))}`,
)

// ---- 2. Themes ----
const THEMES = ['white', 'subtle', 'normal', 'deep', 'dark']
section(
  'themes',
  'Section themes',
  'Every section sets <code>data-theme</code>; components read <code>--theme-*</code> and never hard-code colours. <code>theme-scroll.js</code> switches the nav theme as sections pass under it.',
  `<div class="ds-themes">${THEMES.map((t) => `<div class="ds-theme" data-theme="${t}" data-ds-item data-ds-theme><strong>${t}</strong>${copy(`data-theme="${t}"`)}</div>`).join('')}</div>`,
)
document.querySelectorAll('[data-ds-theme]').forEach((el) => {
  const bg = val('--theme-bg', el), text = val('--theme-text-primary', el), sec = val('--theme-text-secondary', el)
  const rows = [['--theme-bg', bg], ['--theme-text-primary', text], ['--theme-text-secondary', sec], ['--theme-cta', val('--theme-cta', el)], ['--theme-link', val('--theme-link', el)], ['--theme-btn-hover', val('--theme-btn-hover', el)]]
  el.insertAdjacentHTML('beforeend', `<p style="margin-top:12px">${rows.map(([n, v]) => `<span class="ds-chip" style="background:${esc(v)}"></span><code>${n}</code> ${esc(v)}`).join('<br>')}</p>
    <p>text on bg ${grade(ratio(text, bg))}<br>secondary on bg ${grade(ratio(sec, bg))}<br>cta on bg ${grade(ratio(val('--theme-cta', el), bg), 3)} <small>(graphic, 3:1)</small></p>`)
})

// ---- 3. Typography ----
const ROLES = [
  ['text-display-2xl', 'Display 2XL', 'Living with ideas.'],
  ['text-display-xl', 'Display XL', 'Living with ideas.'],
  ['text-display-l', 'Display L', 'Living with ideas.'],
  ['text-h1', 'Heading 1', 'Living with ideas.'],
  ['text-h2', 'Heading 2', 'Living with ideas.'],
  ['text-h3', 'Heading 3', 'Living with ideas.'],
  ['text-h4', 'Heading 4', 'Living with ideas.'],
  ['text-h5', 'Heading 5', 'Living with ideas.'],
  ['text-h6', 'Heading 6', 'Living with ideas.'],
  ['text-body-xl', 'Body XL', 'Body copy sets in Montserrat for long reading.'],
  ['text-body-large', 'Body large', 'Body copy sets in Montserrat for long reading.'],
  ['text-body', 'Body', 'Body copy sets in Montserrat for long reading.'],
  ['text-body-small', 'Body small', 'Body copy sets in Montserrat for long reading.'],
  ['text-body-tiny', 'Body tiny', 'Body copy sets in Montserrat for long reading.'],
  
]
section(
  'type',
  'Typography',
  'Two families. <b>Bricolage Grotesque</b> (variable, opsz + wght) for display, headings, nav and buttons through <code>--font-display</code>; <b>Montserrat</b> for body, labels and form fields through <code>--font-body</code> / <code>--font-matter</code>. Both are self-hosted in <code>public/brand/fonts/</code> (OFL). Sizes below are computed at your current viewport width; resize to see the fluid values.',
  `<h3>Families</h3><table class="ds-tbl"><thead><tr><th>Token</th><th>Stack</th></tr></thead><tbody>
    ${['--font-display', '--font-body', '--font-matter'].map((n) => `<tr data-ds-item><td><code>${n}</code>${copy(`var(${n})`)}</td><td><code>${esc(val(n))}</code></td></tr>`).join('')}</tbody></table>
   <h3>Roles</h3><table class="ds-tbl"><thead><tr><th>Class</th><th>Sample</th><th>Family</th><th class="ds-hide-sm">Size / line</th><th class="ds-hide-sm">Weight</th><th class="ds-hide-sm">Tracking</th></tr></thead><tbody>
    ${ROLES.map(([c, label, s]) => `<tr data-ds-item data-ds-role="${c}"><td><code>.${c}</code>${copy(c)}<br><small>${label}</small></td><td><div class="ds-sample ${c}">${s}</div></td><td data-f></td><td class="ds-hide-sm" data-s></td><td class="ds-hide-sm" data-w></td><td class="ds-hide-sm" data-t></td></tr>`).join('')}
   </tbody></table>
   <h3>Which elements get Bricolage</h3><p class="ds-lede">The captured markup has no heading font variable, so <code>envizon.css</code> maps it by selector: <code>h1–h6</code>, <code>[class*="text-h1"]</code>…<code>[class*="text-h6"]</code>, <code>[class*="text-display"]</code>, the hero <code>[class*="28.5vw"]</code>, <code>.tracking-display</code>, <code>.transition__label</code>, and nav and buttons (<code>header a</code>, <code>header button</code>, <code>a.rounded-full</code>, <code>button.rounded-full</code>, <code>[data-btn-hover]</code>, <code>.contact-form__submit</code>). Body, labels and form fields inherit Montserrat.</p>
   <h3>Tracking tokens (env.in rhythm)</h3><table class="ds-tbl"><tbody>
    ${[['--evz-ls-display', 'Display'], ['--evz-ls-heading', 'Headings'], ['--evz-ls-label', 'Labels, small caps'], ['--evz-ls-eyebrow', 'Eyebrows']].map(([n, l]) => `<tr data-ds-item><td><code>${n}</code>${copy(`var(${n})`)}</td><td>${esc(val(n))}</td><td>${l}</td></tr>`).join('')}</tbody></table>`,
)
document.fonts.ready.then(() => {
  document.querySelectorAll('[data-ds-role]').forEach((tr) => {
    const cs = getComputedStyle(tr.querySelector('.ds-sample'))
    tr.querySelector('[data-f]').textContent = cs.fontFamily.split(',')[0].replace(/"/g, '')
    tr.querySelector('[data-s]').textContent = `${parseFloat(cs.fontSize).toFixed(1)}px / ${cs.lineHeight === 'normal' ? 'normal' : (parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)).toFixed(2)}`
    tr.querySelector('[data-w]').textContent = cs.fontWeight
    tr.querySelector('[data-t]').textContent = cs.letterSpacing
  })
})

// ---- 4. Space and shape ----
const SPACE = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl']
const RADII = ['sm', 'md', 'lg', 'xl', '2xl', '4xl', 'full']
section(
  'space',
  'Spacing and radius',
  'Use the semantic spacing names (<code>gap-sm</code>, <code>p-xl</code>…) rather than raw numbers. Pills and buttons are <code>rounded-full</code>; cards use <code>--radius-2xl</code>.',
  `<table class="ds-tbl"><thead><tr><th>Token</th><th>Value</th><th></th></tr></thead><tbody>
    ${SPACE.map((s) => `<tr data-ds-item><td><code>--spacing-${s}</code>${copy(`var(--spacing-${s})`)}</td><td>${esc(val(`--spacing-${s}`))}</td><td style="width:60%"><div class="ds-bar" style="width:var(--spacing-${s})"></div></td></tr>`).join('')}</tbody></table>
   <h3>Radius</h3><div class="ds-grid">${RADII.map((r) => `<div class="ds-sw" data-ds-item style="padding:14px"><div class="ds-rad" style="border-radius:var(--radius-${r})"></div><div style="padding:10px 0 0"><code>--radius-${r}</code>${copy(`var(--radius-${r})`)}<br>${esc(val(`--radius-${r}`))}</div></div>`).join('')}</div>`,
)

// ---- 5. Motion ----
const EASES = [
  ['osmo', 'cubic-bezier(.625,.05,0,1)', 'GSAP CustomEase "osmo". Page transition, intro lift, button fill.'],
  ['--evz-ease', 'cubic-bezier(.32,.72,0,1)', 'Envizon UI ease (env.in). Hover and colour transitions.'],
  ['expo.out', 'GSAP built-in', 'Card fans, masked text rises.'],
]
const BEATS = [
  [0, 'Paper, dashed guides and corner dots; the right guide slides in'],
  [0.55, 'Frame opens: labels, HYD pin and \u201cHello. We\u2019re Envizon.\u201d'],
  [1.3, 'Lead card grows in over the red tint, settles'],
  [1.65, 'Six cards fan out ring by ring'],
  [2.0, 'Paper melts to green, yellow, then lilac'],
  [2.45, 'Cards step into a staircase'],
  [2.85, 'The fan sweeps off to the right'],
  [3.17, 'Whip pan reveals the page'],
]
section(
  'motion',
  'Motion',
  'GSAP 3 (ScrollTrigger, SplitText, Flip, Observer, CustomEase) with Lenis smooth scroll. Smooth scroll is off under <code>prefers-reduced-motion</code>. Click a track to play its curve.',
  `<table class="ds-tbl"><thead><tr><th>Ease</th><th>Curve</th><th style="width:36%">Demo</th></tr></thead><tbody>
    ${EASES.map(([n, c, d]) => `<tr data-ds-item><td><code>${n}</code>${copy(n.startsWith('--') ? `var(${n})` : n)}<br><small>${d}</small></td><td><code>${c}</code></td><td>${c.startsWith('cubic') ? `<button type="button" class="ds-track" style="--ease:${c}" aria-label="Play ${n}"><span></span></button>` : '<small>GSAP only</small>'}</td></tr>`).join('')}</tbody></table>
   <h3>Intro: the card fan</h3>
   <p class="ds-lede">Scene 1 of the GuidelineFanPreloader reel in Envizon paper, ink and yellow. Plays on every full page load: 3.8 s, or 2.6 s after the first time in a tab session; the paper tints through colours taken from the cards; a static frame under reduced motion. Internal links use the page transition instead. Click, any key or \u201cSkip intro\u201d jumps to the closing pan. Source: <code>src/modules/preloader.js</code> (choreography in <code>preloader-timeline.js</code>, times in reference seconds). Each beat opens the home page frozen on that moment.</p>
   <table class="ds-tbl"><thead><tr><th>At</th><th>Beat</th><th></th></tr></thead><tbody>
    ${BEATS.map(([t, d]) => `<tr data-ds-item><td><code>${t.toFixed(2)} s</code></td><td>${d}</td><td><a href="/?intro-at=${t + 0.15}" target="_blank" rel="noopener">Freeze here</a></td></tr>`).join('')}</tbody></table>`,
)

// ---- 6. Components ----
const BTN = 'inline-flex items-center justify-center gap-sm font-semibold whitespace-nowrap rounded-full transition-colors outline-none focus-visible:ring-2 cursor-pointer relative isolate'
const CIRCLE = '<span aria-hidden="true" class="btn__circle-wrap"><span class="btn__circle"><span class="before__100"></span></span></span>'
const COMPONENTS = [
  ['Theme button', `<a href="#components" class="${BTN} px-8 py-3 h-11 text-nav-link bg-(--theme-text-primary) text-(--theme-text-inverse) active:bg-(--theme-btn-active) focus-visible:ring-(--theme-text-inverse)" data-btn-hover data-btn-color="theme">${CIRCLE}Let’s talk</a>`, 'Primary CTA. Fill circle follows the pointer (buttons.js). Hover fills with <code>--theme-btn-hover</code>: yellow on light, ink on dark.'],
  ['Solid yellow button', `<a href="#components" class="${BTN} px-8 py-5 text-body bg-brand-magenta text-neutral-0 active:bg-magenta-800 focus-visible:ring-magenta-400/70" data-btn-hover data-btn-color="magenta">${CIRCLE}Get in touch</a>`, '<code>data-btn-color="magenta"</code>. Ink label at rest, paper label over the ink hover fill.'],
  ['Cream button', `<a href="#components" class="${BTN} px-8 py-3 h-11 text-nav-link bg-surface-cream text-neutral-950" data-btn-hover data-btn-color="cream">${CIRCLE}See the work</a>`, 'For dark sections and media. Ink fill on hover.'],
  ['Accent text', '<span class="text-h4 text-(--theme-cta)">Make ideas live.</span>', 'Accent words become ink with a yellow marker underline on light themes, plain yellow on dark.'],
  ['Pill', '<span class="inline-flex items-center rounded-full bg-neutral-500/50 px-8 py-5 text-body-small font-semibold text-neutral-0 backdrop-blur-md">Play showreel</span>', 'Glass pill over media (<code>.ssv-pill</code> on the home page).'],
]
const FIELD = (state, value, err) => `<div class="contact-form__field ${state}" data-validate="true" style="min-width:240px;flex:1"><label class="contact-form__label" for="ds-${state || 'empty'}">Name</label><div class="contact-form__control"><input id="ds-${state || 'empty'}" class="contact-form__input" type="text" value="${value}"></div>${err ? `<p class="contact-form__error">${err}</p>` : ''}</div>`
section(
  'components',
  'Components',
  'Live samples built from the same classes as the pages. Copy the markup; behaviour comes from the module named in each note.',
  `${COMPONENTS.map(([n, html, note]) => `<div data-ds-item><h3>${n} ${copy(html)}</h3>
    <div class="ds-themes"><div class="ds-stage" data-theme="white">${html}</div><div class="ds-stage" data-theme="dark">${html}</div></div><p class="ds-note">${note}</p></div>`).join('')}
   <div data-ds-item><h3>Form field states ${copy(FIELD('', '', ''))}</h3>
    <div class="ds-stage" data-theme="white" style="align-items:flex-start">${FIELD('', '', '')}${FIELD('is--filled is--success', 'Asha Rao', '')}${FIELD('is--filled is--error', 'Asha', 'Please enter your first and last name.')}</div>
    <p class="ds-note"><code>contact-form.js</code> toggles <code>.is--filled</code>, <code>.is--success</code> and <code>.is--error</code> on <code>[data-validate]</code>. The form is local-only: it never posts anywhere.</p></div>`,
)

// ---- 7. Modules ----
const OWN_RM = new Set(['directional-hover', 'feature-pills', 'footer-parallax', 'horizontal-scroll', 'mobile-nav', 'page-transition', 'preloader', 'showreel', 'gsap'])
const MODULES = [
  ['initSmoothScroll', 'lib/gsap', 'html.lenis', 'Lenis smooth scroll synced to ScrollTrigger; registers GSAP plugins and the osmo ease.'],
  ['initPreloader', 'modules/preloader', 'html.is-preloading / .pl-short / .pl-cover, sessionStorage evz-intro, ?intro-at=', 'Envizon intro on full loads. Resolves a promise the reveal waits on.'],
  ['initPageTransition', 'modules/page-transition', '[data-transition-panel] [data-transition-label] [data-transition-page]', 'Panel wipe between internal pages; sets the flag that skips the intro.'],
  ['initButtons', 'modules/buttons', '[data-btn-hover][data-btn-color=theme|magenta|cream|black|glass], [data-btn-chars]', 'Directional fill circle and per-letter hover stagger.'],
  ['initHero', 'modules/hero', '.hero-media__reveal, h1.optical-left', 'Hero media reveal and headline entrance.'],
  ['initFitText', 'modules/fit-text', 'hero h1 (clamp width class)', 'Fits the mobile hero headline to the viewport.'],
  ['initReveal', 'modules/reveal', '[data-reveal-group], [data-reveal-group-nested]', 'Staggered scroll reveals. Starts only after the intro finishes.'],
  ['initThemeScroll', 'modules/theme-scroll', '[data-theme-trigger], [data-nav-theme], [data-site-nav]', 'Switches nav theme as sections pass. Runs last.'],
  ['initMobileNav', 'modules/mobile-nav', '[data-mobile-nav-link], [data-mobile-nav-icon-burger|close], [data-mobile-nav-fade]', 'Mobile menu dialog with focus handling.'],
  ['initCursorMarquee', 'modules/cursor-marquee', '[data-cursor-marquee-text], [data-cursor-marquee-ignore]', 'Text marquee that follows the cursor over themed sections.'],
  ['initShowreel', 'modules/showreel', '.media-lightbox__box[data-testid=sticky-showreel-box], .media-lightbox__video', 'Sticky showreel that expands into a lightbox.'],
  ['initLogoWall', 'modules/logo-wall', '[data-logo-wall-cycle-init], [data-logo-wall-list|item|target]', 'Cycles client logos through fixed slots.'],
  ['initRotatingWords', 'modules/rotating-words', '[data-rotating-title], [data-rotating-words]', 'Rotates one word inside a headline.'],
  ['initImageTrail', 'modules/image-trail', '[data-trail=wrapper], [data-trail=item], [data-trail-disable]', 'Images trail the pointer across the hero.'],
  ['initHorizontalScroll', 'modules/horizontal-scroll', '[data-horizontal-scroll-section|wrap|panel]', 'Pinned section that scrolls sideways.'],
  ['initProjectsStacking', 'modules/projects-stacking', '[data-projects-stacking-init|card|card-target|intro]', 'Work cards stack and scale while pinned.'],
  ['initStackingCards', 'modules/stacking-cards', '[data-stacking-cards-init], [data-stacking-card], [data-stacking-card-target]', 'Generic stacking card deck.'],
  ['initRadialCards', 'modules/radial-cards', '[data-radial-cards-marquee|list|pin]', 'Cards orbit on a pinned radial marquee.'],
  ['initFollower', 'modules/follower', '[data-follower-wrap|collection|item|visual|cursor|cursor-inner]', 'List hover shows a visual that follows the cursor.'],
  ['initCarousel', 'modules/carousel', '.swiper[data-swiper-group], [data-swiper-prev|next]', 'Swiper carousels with custom controls.'],
  ['initFilter', 'modules/filter', '[data-filter-group|target|name|region], template[data-filter-state]', 'Filters lists (careers, offices) with Flip.'],
  ['initContactForm', 'modules/contact-form', '[data-validate], .contact-form__toggle-btn, .is--filled/.is--error/.is--success', 'Client-side validation. Local only: never posts.'],
  ['initFeaturePills', 'modules/feature-pills', '[data-feature-pills-init|button|content|close|cover]', 'Pills that expand into feature panels.'],
  ['initDirectionalHover', 'modules/directional-hover', '[data-directional-hover], [data-directional-hover-item|tile]', 'Hover tile slides in from the entry edge.'],
  ['initCssMarquee', 'modules/css-marquee', '[data-css-marquee], [data-css-marquee-list]', 'CSS-driven marquee, duplicated to fill width.'],
  ['initTextSweep', 'modules/text-sweep', '[data-anim=statement-section|statement-line|paragraph-sweep]', 'Scroll-scrubbed colour sweep through statements.'],
  ['initFooterParallax', 'modules/footer-parallax', '[data-footer-parallax], [data-footer-parallax-inner|dark]', 'Footer revealed with parallax.'],
]
console.assert(MODULES.length === 27, 'module catalogue should list all 27 modules')
section(
  'modules',
  'Motion modules',
  'All 27 behaviours, wired in <code>src/main.js</code>. Each one finds its hooks in the markup and does nothing if they are absent, and one failing module never stops the rest. <span class="ds-tag yes">own check</span> means the module handles <code>prefers-reduced-motion</code> itself; the others rely on Lenis being off and on CSS media rules, so add a check before giving them heavy motion.',
  `<table class="ds-tbl"><thead><tr><th>Module</th><th>Hooks</th><th class="ds-hide-sm">Reduced motion</th></tr></thead><tbody>
    ${MODULES.map(([fn, file, hooks, note]) => `<tr data-ds-item><td><code>${fn}()</code><br><small><code>src/${file}.js</code></small>${copy(`src/${file}.js`)}</td><td><code>${esc(hooks)}</code><br><small>${note}</small></td><td class="ds-hide-sm">${OWN_RM.has(file.split('/')[1]) ? '<span class="ds-tag yes">own check</span>' : '<span class="ds-tag">global only</span>'}</td></tr>`).join('')}</tbody></table>`,
)

// ---- table of contents, search, copy, demos ----
const toc = document.querySelector('[data-ds-toc]')
const sections = [...document.querySelectorAll('[data-ds-sec]')]
toc.innerHTML = sections.map((s) => `<li><a href="#${s.id}">${s.querySelector('h2').textContent}</a></li>`).join('')
const links = new Map([...toc.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]))
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return
    links.forEach((a) => a.removeAttribute('aria-current'))
    links.get(e.target.id)?.setAttribute('aria-current', 'true')
  }),
  { rootMargin: '-30% 0px -60% 0px' },
)
sections.forEach((s) => io.observe(s))

document.querySelector('[data-ds-search]').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase()
  sections.forEach((s) => {
    const items = [...s.querySelectorAll('[data-ds-item]')]
    let any = false
    items.forEach((it) => {
      const hit = !q || it.textContent.toLowerCase().includes(q) || it.innerHTML.toLowerCase().includes(q)
      it.hidden = !hit
      any ||= hit
    })
    s.hidden = !any && !s.querySelector('h2').textContent.toLowerCase().includes(q)
    links.get(s.id).parentElement.hidden = s.hidden
  })
})

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.ds-copy')
  if (btn) {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy)
      btn.textContent = 'Copied'
    } catch {
      btn.textContent = 'Press Ctrl+C'
    }
    setTimeout(() => { btn.textContent = 'Copy' }, 1200)
    return
  }
  const track = e.target.closest('.ds-track')
  if (track) track.classList.toggle('go')
  if (e.target.closest('a[href="#components"]')) e.preventDefault()
})

initButtons()
