import { gsap, ScrollTrigger, $, $$, lenis } from '../lib/gsap.js'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(Flip)

const EASE = 'power3.inOut'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GLASS =
  'inline-flex items-center justify-center rounded-full size-[60px] outline-none transition-colors duration-200 cursor-pointer disabled:pointer-events-none disabled:opacity-50 backdrop-blur-md bg-neutral-500/50 text-neutral-0 hover:bg-neutral-500/60 active:bg-neutral-500/80 focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,0.8)]'
const ICON_PLAY = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="media-lightbox__icon-play" aria-hidden="true"><polygon points="5,3 19,12 5,21"></polygon></svg>'
const ICON_PAUSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="media-lightbox__icon-pause" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>'
const ICON_MUTED = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" class="media-lightbox__icon-muted" aria-hidden="true"><path d="M9 11.9998H6.75C6.5375 11.9998 6.35938 11.9279 6.21563 11.7841C6.07188 11.6404 6 11.4623 6 11.2498V8.74977C6 8.53727 6.07188 8.35914 6.21563 8.21539C6.35938 8.07164 6.5375 7.99977 6.75 7.99977H9L11.7292 5.2706C11.9653 5.03449 12.2361 4.98206 12.5417 5.11331C12.8472 5.24456 13 5.479 13 5.81664V14.1808C13 14.5184 12.8472 14.7532 12.5417 14.8852C12.2361 15.0171 11.9653 14.965 11.7292 14.7289L9 11.9998ZM7.5 10.4998H9.625L11.5 12.3748V7.62477L9.625 9.49977H7.5V10.4998Z" fill="currentColor"/></svg>'
const ICON_UNMUTED = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" class="media-lightbox__icon-unmuted" aria-hidden="true"><path d="M15.5 9.98532C15.5 8.89727 15.2014 7.90532 14.6042 7.00949C14.0069 6.11365 13.2233 5.44115 12.2533 4.99199C12.0567 4.89949 11.9097 4.75949 11.8125 4.57199C11.7153 4.38449 11.7083 4.19352 11.7917 3.99907C11.875 3.79074 12.0243 3.6449 12.2396 3.56157C12.4549 3.47824 12.6667 3.48227 12.8752 3.57366C14.139 4.13504 15.1424 4.9956 15.8854 6.15532C16.6285 7.31504 17 8.5972 17 10.0018C17 11.4064 16.6285 12.6841 15.8854 13.8351C15.1424 14.9861 14.139 15.8423 12.8752 16.4037C12.6667 16.495 12.4549 16.4991 12.2396 16.4157C12.0243 16.3324 11.875 16.1866 11.7917 15.9782C11.7083 15.7838 11.7153 15.5928 11.8125 15.4053C11.9097 15.2178 12.0567 15.0778 12.2533 14.9853C13.2233 14.5362 14.0069 13.8625 14.6042 12.9645C15.2014 12.0666 15.5 11.0735 15.5 9.98532ZM6 11.9991H3.75C3.5375 11.9991 3.35938 11.9272 3.21563 11.7834C3.07188 11.6397 3 11.4616 3 11.2491V8.74907C3 8.53657 3.07188 8.35845 3.21563 8.2147C3.35938 8.07095 3.5375 7.99907 3.75 7.99907H6L8.72917 5.2699C8.96528 5.03379 9.23611 4.98136 9.54167 5.11261C9.84722 5.24386 10 5.47831 10 5.81595V14.1801C10 14.5178 9.84722 14.7525 9.54167 14.8845C9.23611 15.0164 8.96528 14.9643 8.72917 14.7282L6 11.9991ZM13.5 9.99907C13.5 10.513 13.375 11.0407 13.125 11.5824C12.875 12.1241 12.5208 12.5338 12.0625 12.8116C11.9375 12.881 11.8125 12.8845 11.6875 12.822C11.5625 12.7595 11.5 12.6486 11.5 12.4893V7.50886C11.5 7.34956 11.5625 7.23865 11.6875 7.17615C11.8125 7.11365 11.9375 7.11713 12.0625 7.18657C12.5208 7.45046 12.875 7.85671 13.125 8.40532C13.375 8.95393 13.5 9.48518 13.5 9.99907ZM8.5 7.62407L6.625 9.49907H4.5V10.4991H6.625L8.5 12.3741V7.62407Z" fill="currentColor"/></svg>'
const ICON_CLOSE = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10.0001 11.0618L6.58346 14.4785C6.43068 14.6313 6.25707 14.7042 6.06263 14.6973C5.86818 14.6903 5.69457 14.6105 5.54179 14.4577C5.38902 14.3049 5.31263 14.1278 5.31263 13.9264C5.31263 13.725 5.38902 13.548 5.54179 13.3952L8.93763 9.99935L5.52096 6.58268C5.36818 6.4299 5.29527 6.25282 5.30221 6.05143C5.30916 5.85004 5.38902 5.67296 5.54179 5.52018C5.69457 5.3674 5.87166 5.29102 6.07304 5.29102C6.27443 5.29102 6.45152 5.3674 6.60429 5.52018L10.0001 8.93685L13.4168 5.52018C13.5696 5.3674 13.7467 5.29102 13.948 5.29102C14.1494 5.29102 14.3265 5.3674 14.4793 5.52018C14.6321 5.67296 14.7085 5.85004 14.7085 6.05143C14.7085 6.25282 14.6321 6.4299 14.4793 6.58268L11.0626 9.99935L14.4793 13.416C14.6321 13.5688 14.7085 13.7424 14.7085 13.9368C14.7085 14.1313 14.6321 14.3049 14.4793 14.4577C14.3265 14.6105 14.1494 14.6868 13.948 14.6868C13.7467 14.6868 13.5696 14.6105 13.4168 14.4577L10.0001 11.0618Z" fill="currentColor"/></svg>'

const chromeHTML = () => `
<div class="media-lightbox__chrome absolute inset-x-0 bottom-0 z-50 flex items-center gap-(--page-margin) p-(--page-margin)">
  <button class="${GLASS}" aria-label="Play" data-sr-toggle>${ICON_PLAY}${ICON_PAUSE}</button>
  <div role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0" data-sr-seek class="relative h-0.5 flex-1 cursor-pointer rounded-full bg-neutral-500/50 backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:ring-neutral-0/80"><div class="absolute inset-y-0 left-0 rounded-full bg-white" style="width:0%"></div></div>
  <button class="${GLASS}" aria-label="Mute" data-sr-mute>${ICON_MUTED}${ICON_UNMUTED}</button>
</div>
<button class="${GLASS} media-lightbox__chrome media-lightbox__mobile-close absolute top-(--page-margin) right-(--page-margin) z-50" aria-label="Close" data-sr-close>${ICON_CLOSE}</button>`

const FOLLOWER_CLS =
  'inline-flex items-center justify-center gap-sm font-semibold whitespace-nowrap rounded-full transition-colors outline-none cursor-pointer text-body relative isolate bg-neutral-500/50 backdrop-blur-md text-neutral-0 px-4 py-2'

// StickyShowreelVideo: a small card pinned bottom-right on desktop; click expands it (Flip) into a fullscreen player.
function setup(box) {
  const clip = $('.ssv-card__clip', box) || box.firstElementChild
  const blackout = $('.media-lightbox__blackout', box)
  const surface = $('[data-testid="media-lightbox-surface"]', box)
  const player = $('.media-lightbox__video', box)
  const bgVideo = $('.media-lightbox__video-bg', box)
  const label = 'Play showreel'
  if (!player) return

  // Fallback play button (mobile) + cursor follower, which the server markup omits.
  if (!$('.media-lightbox__fallback-button', box)) {
    box.insertAdjacentHTML('beforeend', `<button class="${GLASS} media-lightbox__fallback-button absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 lg:hidden" aria-label="${label}">${ICON_PLAY.replace(' class="media-lightbox__icon-play"', '')}</button>`)
  }
  if (!$('[data-media-follower]', box)) {
    box.insertAdjacentHTML('beforeend', `<div data-media-follower aria-hidden="true" class="pointer-events-none absolute top-0 left-0 z-60 hidden items-center"><span class="${FOLLOWER_CLS}" data-btn-hover data-btn-color="glass"><span aria-hidden="true" class="btn__circle-wrap"><span class="btn__circle"><span class="before__100"></span></span></span><span class="inline-flex items-center gap-sm font-medium cap-height" data-follower-label>${label}</span></span></div>`)
  }
  const followerLabel = $('[data-follower-label]', box)

  let phase = 'collapsed', mode = null, tl = null, clipRadius = '', lastFocus = null, savedScroll = 0
  const set = (k, v) => box.setAttribute(k, String(v))
  const setPhase = (p) => {
    phase = p
    set('data-phase', p)
    const open = p !== 'collapsed'
    set('data-expanded', open)
    box.tabIndex = open ? -1 : 0
    followerLabel.textContent = open ? 'Close' : label
  }

  // Player state -> data attributes the CSS reads.
  const status = (s) => set('data-player-status', s)
  player.addEventListener('playing', () => status('playing'))
  player.addEventListener('pause', () => status('paused'))
  player.addEventListener('waiting', () => status('loading'))
  player.addEventListener('ended', () => status('ended'))
  player.addEventListener('volumechange', () => set('data-video-muted', player.muted))
  if (bgVideo) {
    bgVideo.addEventListener('playing', () => set('data-video-status', 'playing'))
    bgVideo.addEventListener('pause', () => set('data-video-status', 'paused'))
  }
  box.addEventListener('pointerenter', () => player.preload !== 'auto' && (player.preload = 'auto'))

  const expandedClasses = 'fixed inset-0 z-60 rounded-none border-0'.split(' ')
  const collapsedClasses = box.className.split(' ').filter((c) => /^(relative|aspect-16\/10|w-full|rounded-20|border-heavy|border-neutral-0|lg:rounded-16|-mt-|lg:mt-0|lg:fixed|lg:right-|lg:bottom-|lg:z-40|lg:w-1\/4)/.test(c))

  const lockScroll = (on) => {
    if (on) {
      if (lenis) lenis.stop()
      else { savedScroll = window.scrollY; document.documentElement.style.overflow = 'hidden' }
    } else if (lenis) lenis.start()
    else { document.documentElement.style.overflow = ''; window.scrollTo(0, savedScroll) }
  }

  const onKey = (e) => {
    if (e.key === 'Escape') return collapse()
    if (e.key !== 'Tab') return
    const focusables = $$('button:not([disabled]), [role="slider"]', mode === 'mobile' ? surface : box)
    if (!focusables.length) return
    const [first, last] = [focusables[0], focusables[focusables.length - 1]]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  function mountChrome() {
    surface.insertAdjacentHTML('beforeend', chromeHTML())
    const toggle = $('[data-sr-toggle]', surface)
    const mute = $('[data-sr-mute]', surface)
    const seek = $('[data-sr-seek]', surface)
    const bar = seek.firstElementChild
    $('.media-lightbox__chrome', surface).addEventListener('click', (e) => e.stopPropagation())
    toggle.addEventListener('click', () => (player.paused ? player.play() : player.pause()))
    mute.addEventListener('click', () => (player.muted = !player.muted))
    $('[data-sr-close]', surface).addEventListener('click', (e) => { e.stopPropagation(); collapse() })
    const syncLabels = () => {
      toggle.setAttribute('aria-label', player.paused ? 'Play' : 'Pause')
      mute.setAttribute('aria-label', player.muted ? 'Unmute' : 'Mute')
    }
    ;['play', 'pause', 'volumechange'].forEach((ev) => player.addEventListener(ev, syncLabels))
    syncLabels()
    let raf = null
    const paint = () => {
      const r = player.duration ? player.currentTime / player.duration : 0
      bar.style.width = `${100 * r}%`
      seek.setAttribute('aria-valuenow', Math.round(100 * r))
    }
    const loop = () => { paint(); raf = requestAnimationFrame(loop) }
    player.addEventListener('playing', () => raf ?? (raf = requestAnimationFrame(loop)))
    player.addEventListener('pause', () => { cancelAnimationFrame(raf); raf = null })
    player.addEventListener('timeupdate', paint)
    const scrub = (x) => {
      if (!player.duration) return
      const r = seek.getBoundingClientRect()
      player.currentTime = Math.min(1, Math.max(0, (x - r.left) / r.width)) * player.duration
      paint()
    }
    seek.addEventListener('click', (e) => e.stopPropagation())
    seek.addEventListener('pointerdown', (e) => { e.stopPropagation(); seek.setPointerCapture(e.pointerId); scrub(e.clientX) })
    seek.addEventListener('pointermove', (e) => seek.hasPointerCapture(e.pointerId) && scrub(e.clientX))
    seek.addEventListener('keydown', (e) => {
      if (!player.duration) return
      const t = { ArrowRight: player.currentTime + 5, ArrowUp: player.currentTime + 5, ArrowLeft: player.currentTime - 5, ArrowDown: player.currentTime - 5, Home: 0, End: player.duration }[e.key]
      if (t === undefined) return
      e.preventDefault(); e.stopPropagation()
      player.currentTime = Math.min(player.duration, Math.max(0, t))
    })
  }
  const unmountChrome = () => $$('.media-lightbox__chrome', surface).forEach((el) => el.remove())

  function expand() {
    if (phase !== 'collapsed') return
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    mode = window.matchMedia('(hover: hover) and (min-width: 64rem)').matches ? 'desktop' : 'mobile'
    sticky.suspend()
    clipRadius = getComputedStyle(clip).borderRadius
    bgVideo?.pause()
    player.preload = 'auto'
    player.currentTime = 0
    const state = mode === 'desktop' ? Flip.getState(box, { props: 'borderRadius' }) : null
    setPhase('expanding')
    mountChrome()
    lockScroll(true)
    document.addEventListener('keydown', onKey)
    const startVideo = () => { player.muted = false; player.play().catch(() => {}); set('data-player-visible', true) }
    const done = () => { setPhase('expanded'); (mode === 'mobile' ? surface : box).focus() }
    const r = reduced()
    if (mode === 'desktop') {
      box.classList.remove(...collapsedClasses)
      box.classList.add(...expandedClasses)
      clip.classList.replace('ssv-card__clip', 'rounded-none')
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', label)
      tl = gsap.timeline({ onComplete: done })
      tl.add(Flip.from(state, r ? { duration: 0 } : { duration: 0.6, ease: EASE, scale: false }), 0)
      tl.to(clip, { borderRadius: 0, duration: r ? 0 : 0.6, ease: EASE }, 0)
      tl.to(blackout, { autoAlpha: 1, duration: r ? 0 : 0.45, ease: 'power2.out' }, 0)
      tl.call(startVideo, undefined, r ? 0 : 0.6)
    } else {
      surface.className = 'fixed inset-0 z-60 bg-neutral-1000 focus:outline-none'
      surface.setAttribute('role', 'dialog'); surface.setAttribute('aria-modal', 'true'); surface.setAttribute('aria-label', label)
      surface.tabIndex = -1
      tl = gsap.timeline({ onComplete: done })
      tl.fromTo(surface, { autoAlpha: 0 }, { autoAlpha: 1, duration: r ? 0 : 0.35, ease: 'power2.out' }, 0)
      tl.call(startVideo, undefined, r ? 0 : 0.5)
    }
  }

  function collapse() {
    if (phase !== 'expanded' && phase !== 'expanding') return
    tl?.kill()
    const r = reduced()
    player.pause()
    player.muted = true
    bgVideo?.play().catch(() => {})
    setPhase('collapsing')
    document.removeEventListener('keydown', onKey)
    const finish = () => {
      set('data-player-visible', false)
      unmountChrome()
      ;[surface, blackout, clip].forEach((el) => gsap.set(el, { clearProps: 'opacity,visibility,borderRadius' }))
      setPhase('collapsed')
      lockScroll(false)
      lastFocus?.focus({ preventScroll: true })
      requestAnimationFrame(() => sticky.resume())
    }
    if (mode === 'desktop') {
      const state = Flip.getState(box, { props: 'borderRadius' })
      gsap.set(box, { clearProps: 'transform,width,height,borderRadius' })
      set('data-player-visible', false)
      box.classList.remove(...expandedClasses)
      box.classList.add(...collapsedClasses)
      clip.classList.replace('rounded-none', 'ssv-card__clip')
      box.removeAttribute('role'); box.removeAttribute('aria-modal'); box.removeAttribute('aria-label')
      tl = gsap.timeline({ onComplete: finish })
      tl.add(Flip.from(state, r ? { duration: 0 } : { duration: 0.6, ease: EASE, scale: false }), 0)
      if (clipRadius) tl.to(clip, { borderRadius: clipRadius, duration: r ? 0 : 0.6, ease: EASE }, 0)
      tl.to(blackout, { autoAlpha: 0, duration: r ? 0 : 0.45, ease: 'power2.inOut' }, r ? 0 : 0.1)
    } else {
      tl = gsap.timeline({
        onComplete: () => {
          surface.className = 'contents'
          ;['role', 'aria-modal', 'aria-label', 'tabindex'].forEach((a) => surface.removeAttribute(a))
          finish()
        },
      })
      tl.to(surface, { autoAlpha: 0, duration: r ? 0 : 0.25, ease: 'power2.in' }, 0)
    }
  }

  box.addEventListener('click', (e) => (phase === 'collapsed' ? expand() : e.target.closest('[data-testid="media-lightbox-surface"]') && mode === 'mobile' ? collapse() : mode === 'desktop' && collapse()))
  box.addEventListener('keydown', (e) => {
    if (e.target === box && (e.key === 'Enter' || e.key === ' ') && phase === 'collapsed') { e.preventDefault(); expand() }
  })
  $('.media-lightbox__fallback-button', box).addEventListener('click', (e) => { e.stopPropagation(); expand() })

  // Background loop only plays while the card is on screen.
  if (bgVideo) {
    new IntersectionObserver(([en]) => phase === 'collapsed' && (en.isIntersecting ? bgVideo.play().catch(() => {}) : bgVideo.pause()), { threshold: 0.1 }).observe(box)
  }

  // Cursor follower pill.
  if (!reduced()) {
    const follower = $('[data-media-follower]', box)
    gsap.set(follower, { xPercent: -50, yPercent: -50 })
    const qx = gsap.quickTo(follower, 'x', { duration: 0.4, ease: 'power3' })
    const qy = gsap.quickTo(follower, 'y', { duration: 0.4, ease: 'power3' })
    let idle
    const move = (e) => {
      const r = box.getBoundingClientRect()
      qx(e.clientX - r.left); qy(e.clientY - r.top)
      box.setAttribute('data-follower-status', 'active')
      clearTimeout(idle)
      idle = setTimeout(() => box.setAttribute('data-follower-status', 'idle'), 1500)
    }
    box.addEventListener('pointerenter', move)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', () => { box.setAttribute('data-follower-status', 'idle'); clearTimeout(idle) })
  }

  const sticky = box.dataset.sticky === 'true' ? stickyBehaviour(box) : { suspend() {}, resume() {} }
  box.classList.remove('js-reveal-pending')
}

// Desktop: the card slides in once the hero above has scrolled away, and rides up above the footer.
function stickyBehaviour(box) {
  const noop = { suspend() {}, resume() {} }
  if (!window.matchMedia('(min-width: 64rem)').matches) return noop
  let prev = box.previousElementSibling
  while (prev) {
    const cs = getComputedStyle(prev)
    if (cs.position !== 'fixed' && cs.position !== 'absolute' && cs.display !== 'none') break
    prev = prev.previousElementSibling
  }
  if (!prev) return noop
  gsap.set(box, { yPercent: 150 })
  const slide = (y) => gsap.to(box, { yPercent: y, duration: 0.8, ease: 'power4.inOut', overwrite: true })
  const enter = ScrollTrigger.create({ trigger: prev, start: 'bottom top', onEnter: () => slide(0), onEnterBack: () => slide(0), onLeaveBack: () => slide(150) })
  const passed = () => prev.getBoundingClientRect().bottom <= window.innerHeight
  const footer = $('[data-footer-parallax]')
  const lift = () => (footer ? -Math.max(0, window.innerHeight - footer.getBoundingClientRect().top) : 0)
  const update = () => gsap.set(box, { y: passed() ? lift() : 0 })
  const foot = footer
    ? ScrollTrigger.create({ trigger: footer, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: update, onLeaveBack: () => gsap.set(box, { y: 0 }) })
    : null
  update()
  return {
    suspend() { enter.disable(false); foot?.disable(false); gsap.killTweensOf(box); gsap.set(box, { clearProps: 'transform' }) },
    resume() { enter.enable(false); foot?.enable(false); ScrollTrigger.refresh(); gsap.set(box, { yPercent: 150 * !passed(), y: lift() }) },
  }
}

export function initShowreel() {
  $$('.media-lightbox__box[data-testid="sticky-showreel-box"]').forEach(setup)
}
