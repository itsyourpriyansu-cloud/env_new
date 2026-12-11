import { lenis } from '../lib/gsap.js'
import { gfpPose, gfpTurn, gfpLength, GFP_ENDS, GFP_REST, GFP_MAX } from './preloader-timeline.js'

// Intro reel shown on every full page load (refresh, first visit, typed URL). Internal
// navigation skips it: the page transition covers that case. The decision is made by the
// inline <head> script (vite.config.js), which also paints a cover so nothing flashes first,
// and adds html.pl-short when the reel already played in this tab session.
//
// Envizon cut of the GuidelineFanPreloader: scene 1 only (guides, wordmark, card fan, sweep,
// closing pan), in Envizon paper / ink / yellow with Bricolage display type.

const SCENES = 1
const DURATION = 3.8 // seconds, closing pan included (reference pace for scene 1: 3.32)
const SHORT = 2.6 // repeat refreshes in the same tab session
// Paper tints drawn from the cards as they take the stage (reference second, r, g, b): glove red as the
// lead card pops, then android green, fries yellow and kettlebell lilac through the fan, paper for the exit.
const BG = [[0, 239, 236, 231], [1.25, 239, 236, 231], [1.6, 246, 196, 186], [2.0, 205, 232, 196], [2.4, 255, 222, 140], [2.75, 222, 208, 245], [3.1, 239, 236, 231]]

const CDN = 'https://images.contentstack.io/v3/assets/blt92018a2de1445ae9/'
const SQUARE = '?width=640&height=640&fit=crop&auto=webp&quality=78'
// The seven work images from the home page's image trail. Index 3 leads the fan and backs the print.
const IMAGES = [
  'blta3c6210ffd1d1246/6a6752b40dd9bde966c20e98/nbcu.webp',
  'bltb695fdc4a6a46e7b/6a6752b48cde660918c49033/google.webp',
  'blt38c9e7909cf81e36/6a6752b45f29189a85139cab/android.webp',
  'bltf3b23f7ffeb198ab/6a6752ae17e9ee7038e38af1/the-ring.webp',
  'bltbc86c67d58bee2e4/6a6752b43e6ce03ce94ee7bb/cointracker.webp',
  'blt2fbf32e2b3430e4d/6a6752b40b170722f5b735ef/mcdonalds.webp',
  'blt03bd1bfe07c8d94e/6a6752b4b08d72d2a0bb7aee/planet-fitness.webp',
].map((p) => CDN + p + SQUARE)

const COPY = {
  mark: ['Hello.', "We're", 'Envizon.'], // scene 1 wordmark
  title: ['Living', 'ideas.'], // scene 3, beside the light cell
  headline: ['Living', 'with', 'ideas.'], // scene 4, three words
  top: ['Hyderabad, IN', 'Envizon Studio', 'Reel 01'],
  bottom: ['Living with', 'ideas'],
  cube: ['Shipped.', 'Seven clients', 'Reel 02'],
  cubeNote: ['Built in 3D'],
  cubeSide: ['Work', 'Case studies', 'Take 02'],
  ring: ['Full circle', 'Reel 03', 'Ring series'],
  ringNote: ['Slow turn', 'Take 03'],
  ringSide: ['Strategy', 'Design / Tech'],
  print: ['Both sides', 'Reel 04', 'One idea'],
  printNote: ['Front / Back', 'Envizon'],
  counter: 'Loading',
  place: 'HYD',
  region: 'IN',
}

// #region styles
const U = 'var(--gfp-u)'
const u = (n) => `calc(${n} * ${U})`
const q = (n) => `calc(${n} * var(--q))`
const FROM_RIGHT_0 = 'calc(100cqw - var(--x0) + '
const FROM_RIGHT_1 = 'calc(100cqw - var(--x1) + '
const FROM_BOTTOM_0 = 'calc(100cqh - var(--y0) + '
const FROM_BOTTOM_1 = 'calc(100cqh - var(--y1) + '
// Left edge for a label in the right-hand column, pulled back just enough to stay on screen.
const right = (n) => `min(calc(var(--x1) + ${q(n)}),calc(100cqw - 4px - var(--w,0px)))`
const FONT = "Montserrat,'Montserrat Fallback',Arial,sans-serif"
const DISPLAY = "'Bricolage Grotesque','Montserrat Fallback',Arial,sans-serif"

const CSS =
  // Envizon tokens: paper, ink, yellow and its 700 step (public/brand/envizon.css).
  '.gfp-root{position:fixed;inset:0;z-index:2147483647;overflow:hidden;container-type:size;-webkit-font-smoothing:antialiased;' +
  '--gfp-paper:#efece7;--gfp-ink:#20201e;--gfp-accent:#fec032;--gfp-dot:#20201e}' +
  '.gfp-ov{position:absolute;inset:0;overflow:hidden;background:var(--gfp-paper);color:var(--gfp-ink);cursor:pointer;' +
  '--gfp-u:min(calc(100cqh / 540),calc(100cqw / 720));--gfp-w:max(0px,calc(50cqw - 360 * var(--gfp-u)));--gfp-t:max(0px,calc(50cqh - 270 * var(--gfp-u)));' +
  '--gfp-deep:#c48a0e;--gfp-flood:var(--gfp-accent);--gfp-line:color-mix(in srgb,var(--gfp-accent) 55%,var(--gfp-paper));will-change:transform}' +
  '.gfp-ov.gfp-s3{background:var(--gfp-flood);color:var(--gfp-ink);--gfp-line:rgba(32,32,30,.45);--gfp-dot:var(--gfp-ink)}' +
  '.gfp-ov.gfp-s4{--gfp-dot:var(--gfp-accent)}' +
  '.gfp-stage{position:absolute;inset:0;opacity:0;--v0:0;--v1:0;--h0:0;--h1:0;--z:1;--lx:0;--bk:0;--bo:0;' +
  '--x0:round(nearest,calc(var(--v0) * 1cqw),1px);--x1:round(nearest,calc(var(--v1) * 1cqw),1px);' +
  '--y0:round(nearest,calc(var(--h0) * 1cqh),1px);--y1:round(nearest,calc(var(--h1) * 1cqh),1px);' +
  `--q:calc(var(--z) * var(--gfp-u));--lw:max(1px,round(nearest,var(--q),1px));--dot:max(4px,round(nearest,${q(5)},2px))}` +
  '.gfp-on .gfp-stage{opacity:1}' +
  `.gfp-s3 .gfp-stage{--q:var(--gfp-u);--lw:max(1px,round(nearest,${u(1)},1px));--dot:max(2px,round(nearest,${u(3)},2px))}` +
  `.gfp-s4 .gfp-stage{--dot:max(6px,round(nearest,${q(11)},2px))}` +
  '.gfp-v,.gfp-h,.gfp-dot,.gfp-cell,.gfp-ph,.gfp-block,.gfp-label,.gfp-wm,.gfp-badge,.gfp-title,.gfp-big,.gfp-small{position:absolute}' +
  '.gfp-v{top:-100cqh;height:300cqh;width:var(--lw);margin-left:calc(round(down,var(--lw) / 2,1px) * -1);' +
  `background:repeating-linear-gradient(to bottom,var(--gfp-line) 0,var(--gfp-line) ${q(4)},transparent ${q(4)},transparent ${q(8)})}` +
  '.gfp-h{left:-100cqw;width:300cqw;height:var(--lw);margin-top:calc(round(down,var(--lw) / 2,1px) * -1);' +
  `background:repeating-linear-gradient(to right,var(--gfp-line) 0,var(--gfp-line) ${q(4)},transparent ${q(4)},transparent ${q(8)})}` +
  '.gfp-s3 .gfp-v,.gfp-s3 .gfp-h{background:var(--gfp-line)}' +
  '.gfp-v0{left:var(--x0)}.gfp-v1{left:var(--x1)}.gfp-h0{top:var(--y0)}.gfp-h1{top:var(--y1)}' +
  '.gfp-dot{width:var(--dot);height:var(--dot);margin:calc(var(--dot) / -2) 0 0 calc(var(--dot) / -2);border-radius:50%;background:var(--gfp-dot)}' +
  '.gfp-d00{left:var(--x0);top:var(--y0)}.gfp-d01{left:var(--x0);top:var(--y1)}.gfp-d10{left:var(--x1);top:var(--y0)}.gfp-d11{left:var(--x1);top:var(--y1)}' +
  '.gfp-cell{display:none;overflow:hidden}' +
  '.gfp-tl{left:0;top:0;width:var(--x0);height:var(--y0)}.gfp-br{left:var(--x1);top:var(--y1);right:0;bottom:0}' +
  '.gfp-tr{left:var(--x1);top:0;right:0;height:var(--y0)}.gfp-bl{left:0;top:var(--y1);width:var(--x0);bottom:0}' +
  '.gfp-s2 .gfp-tl,.gfp-s2 .gfp-br,.gfp-s4 .gfp-tl,.gfp-s4 .gfp-br,.gfp-s3 .gfp-tr,.gfp-s3 .gfp-bl{display:block}' +
  '.gfp-ph{inset:0;overflow:hidden;isolation:isolate}' +
  '.gfp-ph img,.gfp-card img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}' +
  '.gfp-mono img{filter:grayscale(1) contrast(1.08)}' +
  ".gfp-cream::after,.gfp-duo::after{content:'';position:absolute;inset:0;mix-blend-mode:multiply}" +
  '.gfp-cream::after{background:#fff3d1}' +
  '.gfp-duo{background:#3f2b03}.gfp-duo img{filter:grayscale(1) contrast(1.75) brightness(.82);mix-blend-mode:screen}.gfp-duo::after{background:#fec944}' +
  '.gfp-red img{filter:brightness(.74) contrast(1.3) saturate(1.1)}' +
  '.gfp-late .gfp-a,.gfp-b{display:none}.gfp-late .gfp-b{display:block}' +
  '.gfp-block{display:none;left:calc(var(--x0) + (var(--x1) - var(--x0)) * (1 - var(--bk)) / 2);top:calc(var(--y0) + (var(--y1) - var(--y0)) * (1 - var(--bk)) / 2);' +
  'width:calc((var(--x1) - var(--x0)) * var(--bk));height:calc((var(--y1) - var(--y0)) * var(--bk));background:var(--gfp-deep);opacity:var(--bo)}' +
  '.gfp-s2 .gfp-block,.gfp-s3 .gfp-block,.gfp-s4 .gfp-block{display:block}' +
  '.gfp-s3 .gfp-block{background:var(--gfp-paper)}.gfp-s4 .gfp-block{background:var(--gfp-accent)}' +
  '.gfp-solid{position:absolute;display:none;width:0;height:0;left:calc(var(--ox) * 1cqw + var(--odx) * var(--gfp-u));top:calc(var(--oy) * 1cqh + var(--ody) * var(--gfp-u));' +
  '--ox:50;--oy:50;--odx:0;--ody:0;--os:100;--oo:1;--e:calc(var(--os) * var(--gfp-u));perspective:calc(var(--e) * 5.5);opacity:var(--oo);pointer-events:none}' +
  '.gfp-as1,.gfp-as2,.gfp-as3{display:block}' +
  '.gfp-form,.gfp-shape{position:absolute;left:0;top:0;transform-style:preserve-3d}' +
  '.gfp-shape{display:none}.gfp-as1 .gfp-cube,.gfp-as2 .gfp-ring,.gfp-as3 .gfp-plate{display:block}' +
  '.gfp-face,.gfp-edge{position:absolute;left:0;top:0;width:var(--e);height:var(--e);margin:calc(var(--e) / -2) 0 0 calc(var(--e) / -2);box-sizing:border-box;overflow:hidden;' +
  'backface-visibility:hidden;background:var(--gfp-deep)}' +
  '.gfp-face img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}' +
  '.gfp-x0{transform:translateZ(calc(var(--e) / 2))}.gfp-x1{transform:rotateY(90deg) translateZ(calc(var(--e) / 2))}' +
  '.gfp-x2{transform:rotateY(180deg) translateZ(calc(var(--e) / 2))}.gfp-x3{transform:rotateY(-90deg) translateZ(calc(var(--e) / 2))}' +
  '.gfp-x4{transform:rotateX(90deg) translateZ(calc(var(--e) / 2))}.gfp-x5{transform:rotateX(-90deg) translateZ(calc(var(--e) / 2))}' +
  '.gfp-ring .gfp-face{height:calc(var(--e) * 1.6);margin-top:calc(var(--e) * -.8);backface-visibility:visible}' +
  '.gfp-r0{transform:translateZ(calc(var(--e) * .9))}.gfp-r1{transform:rotateY(72deg) translateZ(calc(var(--e) * .9))}' +
  '.gfp-r2{transform:rotateY(144deg) translateZ(calc(var(--e) * .9))}.gfp-r3{transform:rotateY(216deg) translateZ(calc(var(--e) * .9))}' +
  '.gfp-r4{transform:rotateY(288deg) translateZ(calc(var(--e) * .9))}' +
  '.gfp-plate .gfp-face{width:calc(var(--e) * 1.5);margin-left:calc(var(--e) * -.75);border:calc(var(--e) * .035) solid var(--gfp-paper)}' +
  '.gfp-plate .gfp-face img{object-position:50% 28%}' +
  '.gfp-p0{transform:translateZ(calc(var(--e) * .02))}.gfp-p1{transform:rotateY(180deg) translateZ(calc(var(--e) * .02))}' +
  '.gfp-edge{background:#e1ddd7;backface-visibility:visible}' +
  '.gfp-e0,.gfp-e1{width:calc(var(--e) * .04);margin-left:calc(var(--e) * -.02)}' +
  '.gfp-e2,.gfp-e3{width:calc(var(--e) * 1.5);margin-left:calc(var(--e) * -.75);height:calc(var(--e) * .04);margin-top:calc(var(--e) * -.02)}' +
  '.gfp-e0{transform:rotateY(90deg) translateZ(calc(var(--e) * .75))}.gfp-e1{transform:rotateY(-90deg) translateZ(calc(var(--e) * .75))}' +
  '.gfp-e2{transform:rotateX(90deg) translateZ(calc(var(--e) / 2))}.gfp-e3{transform:rotateX(-90deg) translateZ(calc(var(--e) / 2))}' +
  '.gfp-g{display:none}.gfp-s1 .gfp-g1,.gfp-s2 .gfp-g2,.gfp-s3 .gfp-g3,.gfp-s4.gfp-late .gfp-g4{display:block}' +
  `.gfp-label{margin:0;white-space:nowrap;text-transform:uppercase;font-family:${FONT};font-weight:500;font-size:max(8px,${q(12)});` +
  'line-height:1.15;letter-spacing:.03em;font-variant-numeric:tabular-nums}' +
  '.gfp-label span,.gfp-wm span,.gfp-title span,.gfp-big span,.gfp-small span{display:block}' +
  '.gfp-label .gfp-n{display:inline}' +
  '.gfp-g2 .gfp-label{line-height:1.2}' +
  `.gfp-g3 .gfp-label{font-size:max(8px,${q(11.5)});line-height:1.18}` +
  `.gfp-g4 .gfp-label{font-size:max(7px,${q(9.5)});line-height:1.45}` +
  '.gfp-r{text-align:right}' +
  `.gfp-top{left:calc(var(--lx) * 1cqw);bottom:${FROM_BOTTOM_0}${u(9)})}` +
  `.gfp-bot{right:${FROM_RIGHT_1}${u(10)});top:calc(var(--y1) + ${u(8)})}` +
  `.gfp-badge{left:calc(var(--x0) + ${u(5)});top:calc(var(--y1) + ${u(16)});display:flex;align-items:baseline;white-space:nowrap;text-transform:uppercase;` +
  `font-family:${FONT};font-weight:500;line-height:1}` +
  `.gfp-pin{flex:none;align-self:center;width:max(11px,${u(20)});height:max(14px,${u(26)});margin-right:${u(6)};fill:var(--gfp-accent)}` +
  `.gfp-place{font-size:max(17px,${u(31)});font-weight:600;letter-spacing:-.05em;margin-right:.2em}` +
  `.gfp-region{font-size:max(8px,${u(15)});letter-spacing:-.01em}` +
  `.gfp-wm,.gfp-title,.gfp-big,.gfp-small{margin:0;white-space:nowrap;font-family:${DISPLAY};font-weight:800;letter-spacing:-.04em;color:var(--gfp-ink)}` +
  `.gfp-wm{left:calc(var(--x1) + ${u(6)});top:calc(var(--y0) - var(--gfp-fit) * ${u(66)});font-size:calc(var(--gfp-fit) * ${u(55)});line-height:calc(var(--gfp-fit) * ${u(50)})}` +
  `.gfp-c1{left:${right(10)};bottom:${FROM_BOTTOM_0}${q(8)})}` +
  `.gfp-c2{left:${right(11)};top:calc(var(--y0) + ${q(35)})}` +
  `.gfp-c3{right:${FROM_RIGHT_0}${q(12)});top:calc(var(--y1) - ${q(70)})}` +
  `.gfp-c4{right:${FROM_RIGHT_0}${q(14)});top:calc(var(--y1) + ${q(11)})}` +
  `.gfp-title{right:${FROM_RIGHT_0}${q(8)});bottom:${FROM_BOTTOM_1}${q(45)});text-align:right;color:var(--gfp-ink);` +
  `font-size:calc(var(--gfp-fit3) * ${q(30)});line-height:calc(var(--gfp-fit3) * ${q(29)})}` +
  `.gfp-k1{right:${FROM_RIGHT_0}${q(9)});bottom:${FROM_BOTTOM_0}${q(5)})}` +
  `.gfp-k2{left:${right(6)};top:calc(var(--y1) - ${q(124)})}` +
  `.gfp-k3{right:${FROM_RIGHT_1}${q(8)});top:calc(var(--y1) + ${q(65)})}` +
  `.gfp-big{display:none;left:calc(var(--x0) + ${q(10)});top:calc(var(--y0) + ${q(6)});font-size:calc(var(--gfp-fit4) * ${q(64)});line-height:calc(var(--gfp-fit4) * ${q(58)})}` +
  '.gfp-s4 .gfp-big{display:block}.gfp-s4.gfp-late .gfp-big{display:none}' +
  `.gfp-small{right:${FROM_RIGHT_0}${q(9)});bottom:${FROM_BOTTOM_1}${q(6)});text-align:right;font-size:max(12px,${q(22)});line-height:1.05;letter-spacing:-.035em}` +
  `.gfp-b1{left:${right(6)};bottom:${FROM_BOTTOM_0}${q(6)})}` +
  `.gfp-b2{left:calc(var(--x0) + ${q(10)});top:calc(var(--y1) + ${q(28)})}` +
  `.gfp-card{position:absolute;left:50%;top:50%;width:${u(GFP_MAX)};height:${u(GFP_MAX)};margin:${u(GFP_MAX / -2)} 0 0 ${u(GFP_MAX / -2)};` +
  // Rounded in card units so the corners scale with the card (about 8% of its edge).
  `overflow:hidden;opacity:0;border-radius:${u(18)};background:color-mix(in srgb,var(--gfp-ink) 14%,var(--gfp-paper))}` +
  `.gfp-skip{position:absolute;right:max(12px,${u(14)});bottom:max(10px,${u(12)});z-index:100;padding:6px 0;border:0;background:none;color:inherit;opacity:.55;` +
  `font:500 max(9px,${u(10)})/1 ${FONT};letter-spacing:.06em;text-transform:uppercase;cursor:pointer;transition:opacity .2s}` +
  '.gfp-skip:hover,.gfp-skip:focus-visible{opacity:1}.gfp-skip:focus-visible{outline:1px solid currentColor;outline-offset:4px}' +
  '.gfp-out{transition:opacity .4s linear;opacity:0}' +
  '@media (prefers-reduced-motion:reduce){.gfp-ov{will-change:auto}.gfp-skip{display:none}}'
// #endregion

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const spans = (list) => list.map((l) => `<span>${esc(l)}</span>`).join('')
// Matter semibold averages ~0.56 em a glyph at this tracking; a column holds `room` glyphs at
// full size, so longer words step the size down.
const fit = (lines, room) => Math.min(1, room / lines.reduce((m, l) => Math.max(m, l.length), 1))

function markup() {
  const counter = COPY.counter ? `<span>${esc(COPY.counter)} <span class="gfp-n">000</span></span>` : ''
  // Capitals average 0.7 em at label tracking: used to keep right-column labels on screen.
  const wide = (list, counted) => {
    let longest = counted && COPY.counter ? COPY.counter.length + 4 : 0
    for (const l of list) longest = Math.max(longest, l.length)
    return `style="--w:${(longest * 0.7).toFixed(2)}em"`
  }
  const img = (i, extra = '') => `<img src="${IMAGES[i]}" alt="" width="480" height="480" draggable="false" ${extra}>`
  const face = (name, normal, i) => `<div class="gfp-face ${name}" data-n="${normal}">${i < 0 ? '' : img(i, 'decoding="async"')}</div>`
  const photo = (i, grade) => `<div class="gfp-ph ${grade}">${img(i, 'decoding="async"')}</div>`

  return `
<div class="gfp-ov gfp-s1">
  <div class="gfp-stage" aria-hidden="true">
    <div class="gfp-cell gfp-tl">${photo(3, 'gfp-a gfp-mono gfp-cream')}${photo(4, 'gfp-b gfp-red')}</div>
    <div class="gfp-cell gfp-br">${photo(1, 'gfp-a gfp-red')}${photo(0, 'gfp-b gfp-duo')}</div>
    <div class="gfp-cell gfp-tr">${photo(5, 'gfp-mono')}</div>
    <div class="gfp-cell gfp-bl">${photo(4, 'gfp-mono')}</div>
    <div class="gfp-block"></div>
    <div class="gfp-v gfp-v0"></div><div class="gfp-v gfp-v1"></div>
    <div class="gfp-h gfp-h0"></div><div class="gfp-h gfp-h1"></div>
    <div class="gfp-solid">
      <div class="gfp-form">
        <div class="gfp-shape gfp-cube">
          ${face('gfp-x0', '0,0,1', 0)}${face('gfp-x1', '1,0,0', 2)}${face('gfp-x2', '0,0,-1', 5)}
          ${face('gfp-x3', '-1,0,0', 4)}${face('gfp-x4', '0,1,0', 6)}${face('gfp-x5', '0,-1,0', -1)}
        </div>
        <div class="gfp-shape gfp-ring">
          ${face('gfp-r0', '0,0,1', 0)}${face('gfp-r1', '0.951,0,0.309', 1)}${face('gfp-r2', '0.588,0,-0.809', 2)}
          ${face('gfp-r3', '-0.588,0,-0.809', 3)}${face('gfp-r4', '-0.951,0,0.309', 6)}
        </div>
        <div class="gfp-shape gfp-plate">
          ${face('gfp-p0', '0,0,1', 2)}${face('gfp-p1', '0,0,-1', 3)}
          <i class="gfp-edge gfp-e0"></i><i class="gfp-edge gfp-e1"></i><i class="gfp-edge gfp-e2"></i><i class="gfp-edge gfp-e3"></i>
        </div>
      </div>
    </div>
    <i class="gfp-dot gfp-d00"></i><i class="gfp-dot gfp-d01"></i><i class="gfp-dot gfp-d10"></i><i class="gfp-dot gfp-d11"></i>

    <div class="gfp-g gfp-g1">
      <p class="gfp-label gfp-r gfp-top">${spans(COPY.top)}</p>
      <p class="gfp-label gfp-r gfp-bot">${spans(COPY.bottom)}${counter}</p>
      <div class="gfp-badge">
        <svg class="gfp-pin" viewBox="0 0 20 26"><path fill-rule="evenodd" d="M10 0C4.5 0 0 4.4 0 9.8 0 17 10 26 10 26s10-9 10-16.2C20 4.4 15.5 0 10 0zm0 13.7a3.9 3.9 0 110-7.8 3.9 3.9 0 010 7.8z"/></svg>
        <span class="gfp-where"><span class="gfp-place">${esc(COPY.place)}</span><span class="gfp-region">${esc(COPY.region)}</span></span>
      </div>
      <p class="gfp-wm">${spans(COPY.mark)}</p>
    </div>

    <div class="gfp-g gfp-g2">
      <p class="gfp-label gfp-c1" ${wide(COPY.cube)}>${spans(COPY.cube)}</p>
      <p class="gfp-label gfp-c2" ${wide(COPY.cubeNote)}>${spans(COPY.cubeNote)}</p>
      ${counter ? `<p class="gfp-label gfp-r gfp-c3">${counter}</p>` : ''}
      <p class="gfp-label gfp-r gfp-c4">${spans(COPY.cubeSide)}</p>
    </div>

    <div class="gfp-g gfp-g3">
      <p class="gfp-label gfp-r gfp-k1">${spans(COPY.ring)}</p>
      <p class="gfp-title">${spans(COPY.title)}</p>
      <p class="gfp-label gfp-k2" ${wide(COPY.ringNote, true)}>${spans(COPY.ringNote)}${counter}</p>
      <p class="gfp-label gfp-r gfp-k3">${spans(COPY.ringSide)}</p>
    </div>

    <p class="gfp-big">${COPY.headline.slice(0, 3).map((l) => `<span class="gfp-word">${esc(l)}</span>`).join('')}</p>
    <div class="gfp-g gfp-g4">
      <p class="gfp-small">${spans(COPY.headline.slice(0, 3))}</p>
      <p class="gfp-label gfp-b1" ${wide(COPY.print)}>${spans(COPY.print)}</p>
      <p class="gfp-label gfp-b2">${spans(COPY.printNote)}${counter}</p>
    </div>

    ${IMAGES.map((_, i) => `<div class="gfp-card">${img(i, 'decoding="sync"')}</div>`).join('')}
  </div>
  <button type="button" class="gfp-skip">Skip intro</button>
</div>`
}

export function initPreloader() {
  const html = document.documentElement
  if (!html.classList.contains('is-preloading')) return Promise.resolve()
  window.__evzPreloader = true

  const root = document.createElement('div')
  root.className = 'gfp-root'
  root.setAttribute('role', 'status')
  root.setAttribute('aria-label', 'Loading')
  root.style.setProperty('--gfp-fit', fit(COPY.mark, 4.9))
  root.style.setProperty('--gfp-fit3', fit(COPY.title, 7.4))
  root.style.setProperty('--gfp-fit4', fit(COPY.headline.slice(0, 3), 4.6))
  root.innerHTML = `<style>${CSS}</style>${markup()}`

  // Nothing underneath is reachable while the reel covers it.
  const covered = Array.from(document.body.children).filter((el) => !el.inert)
  covered.forEach((el) => { el.inert = true })
  document.body.append(root)
  html.classList.remove('pl-cover')
  window.scrollTo(0, 0)
  lenis?.scrollTo(0, { immediate: true, force: true })
  lenis?.stop()

  const ov = root.querySelector('.gfp-ov')
  const stage = root.querySelector('.gfp-stage')
  const solid = root.querySelector('.gfp-solid')
  const form = root.querySelector('.gfp-form')
  const pin = root.querySelector('.gfp-pin')
  const where = root.querySelector('.gfp-where')
  const cardEls = Array.from(root.querySelectorAll('.gfp-card'))
  const wordEls = Array.from(root.querySelectorAll('.gfp-word'))
  const counters = Array.from(root.querySelectorAll('.gfp-n'))
  const skipBtn = root.querySelector('.gfp-skip')

  const count = SCENES
  const end = GFP_ENDS[count - 1]
  const total = gfpLength(count)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Design review: ?intro-at=2.2 freezes the reel on that reference second (linked from /design-system).
  const at = parseFloat(new URLSearchParams(location.search).get('intro-at'))
  const short = html.classList.contains('pl-short') && isNaN(at)
  const speed = total / (short ? SHORT : DURATION)
  try { sessionStorage.setItem('evz-intro', '1') } catch {}

  // Each face carries its outward normal, so it is lit from the same matrix that turns it.
  let kind = -1
  const faces = [[], [], [], []]
  solid.querySelectorAll('.gfp-shape').forEach((shape, k) => {
    shape.querySelectorAll('.gfp-face').forEach((el) => {
      faces[k + 1].push({ el, n: el.dataset.n.split(',').map(Number), base: k === 1 ? 0.56 : 0.66 })
    })
  })
  const turn = (o) => {
    const show = o.kind > 0 && o.o > 0 ? o.kind : 0
    if (show !== kind) {
      kind = show
      solid.className = 'gfp-solid' + (show ? ' gfp-as' + show : '')
    }
    if (!show) return
    const css = solid.style
    css.setProperty('--ox', o.cx.toFixed(3))
    css.setProperty('--oy', o.cy.toFixed(3))
    css.setProperty('--odx', o.dx.toFixed(2))
    css.setProperty('--ody', o.dy.toFixed(2))
    css.setProperty('--os', o.s.toFixed(2))
    css.setProperty('--oo', o.o.toFixed(3))
    // gfpTurn works with y up; CSS has y down, so flip it on the way in and out.
    const m = gfpTurn(o.pitch, o.roll, o.yaw, o.spin)
    form.style.transform = `matrix3d(${[m[0], -m[3], m[6], 0, -m[1], m[4], -m[7], 0, m[2], -m[5], m[8], 0, 0, 0, 0, 1].map((v) => v.toFixed(5)).join(',')})`
    for (const face of faces[show]) {
      const n = face.n
      const lit =
        (m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) * -0.35 +
        (m[3] * n[0] + m[4] * n[1] + m[5] * n[2]) * 0.62 +
        (m[6] * n[0] + m[7] * n[1] + m[8] * n[2]) * 0.7
      face.el.style.filter = `brightness(${(face.base + (1 - face.base) * Math.max(0, lit)).toFixed(3)})`
    }
  }

  let cls = ''
  let on = false
  const apply = (t) => {
    const p = gfpPose(t, count)
    const next = 'gfp-ov gfp-s' + p.scene + (p.late ? ' gfp-late' : '') + (on ? ' gfp-on' : '')
    if (next !== cls) ov.className = cls = next
    const s = stage.style
    s.setProperty('--v0', p.v0.toFixed(3))
    s.setProperty('--v1', p.v1.toFixed(3))
    s.setProperty('--h0', p.h0.toFixed(3))
    s.setProperty('--h1', p.h1.toFixed(3))
    s.setProperty('--z', p.zoom.toFixed(4))
    s.setProperty('--lx', p.label.toFixed(3))
    s.setProperty('--bk', p.block.k.toFixed(4))
    s.setProperty('--bo', p.block.o.toFixed(3))
    const x = p.ox / 7.2
    s.transform = x || p.oy ? `translate3d(${x.toFixed(3)}cqw,${(p.oy / 5.4).toFixed(3)}cqh,0)` : ''
    pin.style.opacity = String(p.pin)
    where.style.opacity = String(p.place)
    wordEls.forEach((w, i) => { w.style.opacity = String(p.words[i]) })
    cardEls.forEach((el, i) => {
      const c = p.cards[i]
      el.style.opacity = String(c.o)
      el.style.zIndex = String(c.z)
      el.style.transform =
        `translate3d(calc(${c.x.toFixed(2)} * var(--gfp-u) + ${c.px.toFixed(3)} * var(--gfp-w)),` +
        `calc(${c.y.toFixed(2)} * var(--gfp-u) + ${c.py.toFixed(3)} * var(--gfp-t)),0) scale(${c.k.toFixed(4)})`
    })
    let b = 0
    while (b < BG.length - 2 && t >= BG[b + 1][0]) b++
    const k0 = Math.min(1, Math.max(0, (t - BG[b][0]) / (BG[b + 1][0] - BG[b][0])))
    const e = k0 * k0 * (3 - 2 * k0) // smoothstep, so tints melt rather than switch
    ov.style.backgroundColor = `rgb(${[1, 2, 3].map((j) => Math.round(BG[b][j] + (BG[b + 1][j] - BG[b][j]) * e)).join(',')})`
    const pct = ('00' + p.percent).slice(-3)
    counters.forEach((el) => { if (el.textContent !== pct) el.textContent = pct })
    // Played once: the closing whip pan carries the whole overlay off and reveals the page.
    ov.style.transform = p.pan > 0 ? `translate3d(${(p.dir * 100 * p.pan).toFixed(3)}%,0,0)` : ''
    turn(p.obj)
  }

  return new Promise((resolve) => {
    let raf = 0
    let timer = 0
    let started = false
    let skipping = false
    let finished = false

    const finish = () => {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      removeEventListener('keydown', onKey, true)
      root.remove()
      covered.forEach((el) => { el.inert = false })
      html.classList.remove('is-preloading', 'pl-short')
      lenis?.start()
      resolve()
    }
    const fade = () => {
      ov.classList.add('gfp-out')
      timer = setTimeout(finish, 420)
    }
    const begin = () => {
      if (started) return
      started = true
      on = true
      if (reduce) {
        // No choreography: hold the open frame, then fade.
        apply(GFP_REST)
        timer = setTimeout(fade, skipping ? 0 : 600)
        return
      }
      if (!isNaN(at)) return apply(Math.min(at, total))
      let t0 = performance.now()
      const tick = (now) => {
        let t = ((now - t0) / 1000) * speed
        // Skip jumps straight to the closing pan, so the exit still plays.
        if (skipping && t < end) {
          t0 = now - (end * 1000) / speed
          t = end
        }
        if (t >= total) {
          apply(total)
          finish()
          return
        }
        apply(t)
        raf = requestAnimationFrame(tick)
      }
      apply(0)
      raf = requestAnimationFrame(tick)
    }
    const skip = () => {
      if (skipping || finished) return
      skipping = true
      if (!started) begin()
      else if (reduce) { clearTimeout(timer); fade() }
    }
    // Any plain key skips; shortcuts (reload, devtools) and lone modifiers pass through.
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|F\d+)$/.test(e.key)) return
      skip()
    }
    ov.addEventListener('click', skip)
    skipBtn.addEventListener('click', skip)
    addEventListener('keydown', onKey, true)

    // Start on real type and decoded pictures, or after 1 s without them.
    apply(reduce ? GFP_REST : 0)
    const waits = []
    if (document.fonts?.load) waits.push(Promise.all([document.fonts.load("800 40px 'Bricolage Grotesque'"), document.fonts.load('500 12px Montserrat')]).catch(() => {}))
    // decode(), not the load event: a loaded but undecoded picture pops in as an empty card.
    cardEls.forEach((el) => { const pic = el.querySelector('img'); if (pic.decode) waits.push(pic.decode().catch(() => {})) })
    Promise.race([Promise.all(waits), new Promise((res) => { timer = setTimeout(res, 1000) })]).then(() => {
      clearTimeout(timer)
      begin()
    })
  })
}
