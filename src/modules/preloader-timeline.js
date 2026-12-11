// Timeline and 3D turn for the intro reel, ported from the GuidelineFanPreloader component.
// Scene 1 pops are softened for Envizon (longer card pop, smaller overshoot, slower fan and guide open). Every number was read off a 720 x 540 reference at 30 fps: times are reference
// seconds, lengths are reference pixels (one "u").
//
//   scene 1   0 - 3.27     guides, wordmark, photo fan, sweep
//   scene 2   3.27 - 8.0   photo flurry, accent cell, a turning cube
//   scene 3   8.0 - 12.63  inverted: light cell, a ring of frames pops in, zoom
//   scene 4   12.63 - 18.4 three words, then a double-sided print slides in and spins

// GFP_ENDS[n - 1] is where the closing pan starts when n scenes are played.
export const GFP_ENDS = [3.167, 7.9, 12.55, 18.4]
export const GFP_EXIT = 0.15
// The pose the reduced-motion path holds: guides open, fan spread.
export const GFP_REST = 2.2
export const GFP_MAX = 234 // largest card edge reached (the lead card's overshoot)

export function gfpLength(scenes) {
  return GFP_ENDS[Math.min(4, Math.max(1, Math.round(scenes))) - 1] + GFP_EXIT
}

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const out = (v) => { const u = 1 - clamp(v); return 1 - u * u * u }
const inOut = (v) => { const u = clamp(v); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const mix = (a, b, p) => a + (b - a) * p
// Rows are [time, value, value, ...]; linear between rows, clamped outside.
function track(rows, t) {
  let r = 0
  while (r < rows.length - 2 && t >= rows[r + 1][0]) r++
  const a = rows[r]
  const b = rows[r + 1]
  const p = clamp((t - a[0]) / (b[0] - a[0]))
  const o = []
  for (let i = 1; i < a.length; i++) o.push(mix(a[i], b[i], p))
  return o
}

// Scene 1. Fan: x offset and edge of each card, left to right.
const FAN = [[-235, 120], [-157, 150], [-83, 180], [0, 210], [87, 180], [171, 150], [250, 120]]
// Staircase: how far each card rises (negative) or drops, then [start, length, eased-in?].
const STEP = [36, -43, -111, -53, 25, 70, 111]
const WAVE = [[2.54, 0.1, 1], [2.5, 0.14, 1], [2.495, 0.16, 0], [2.435, 0.12, 0], [2.493, 0.12, 0], [2.475, 0.12, 0], [2.45, 0.12, 0]]
// Sweep: time, then x, y, edge for each of the seven cards.
const SWEEP = [
  [2.833, -235, 36, 120, -157, -43, 150, -83, -111, 180, 0, -53, 210, 87, 25, 180, 171, 70, 150, 250, 111, 120],
  [2.9, -235, 36, 120, -157, -43, 150, -83, -110, 180, 7, -58, 210, 101, 6, 181, 203, 83, 154, 274, 143, 120],
  [2.967, -209, -21, 126, -134, -89, 153, -45, -139, 187, 67, -50, 207, 155, 27, 181, 245, 115, 157, 303, 192, 125],
  [3.0, -172, -82, 129, -91, -126, 155, 4, -120, 192, 106, -18, 204, 185, 57, 179, 272, 134, 157, 325, 211, 118],
  [3.033, -112, -150, 131, -21, -120, 154, 50, -72, 193, 146, 23, 195, 217, 88, 172, 303, 150, 150, 360, 210, 115],
  [3.067, -13, -170, 128, 46, -69, 148, 98, -8, 188, 190, 69, 182, 254, 120, 163, 330, 170, 140, 390, 215, 105],
  [3.1, 82, -112, 118, 111, -5, 134, 150, 59, 172, 239, 113, 162, 300, 140, 145, 365, 180, 125, 420, 215, 95],
  [3.133, 161, -29, 101, 178, 58, 114, 211, 121, 148, 296, 147, 138, 350, 165, 120, 405, 185, 105, 455, 215, 80],
  [3.167, 234, 58, 81, 250, 112, 91, 285, 161, 118, 360, 157, 110, 405, 175, 95, 450, 190, 82, 495, 215, 65],
  [3.2, 339, 130, 58, 355, 150, 64, 380, 165, 90, 430, 165, 80, 465, 180, 70, 505, 195, 60, 540, 215, 48],
  [3.233, 440, 160, 30, 450, 170, 34, 465, 175, 50, 500, 175, 45, 530, 185, 40, 560, 200, 35, 590, 215, 28],
]

// Scenes 2 to 4. Guide tracks: time, left, right, top, bottom guide.
const G2 = [
  [3.267, 237, 482, 179, 361], [4.6, 237, 482, 179, 361], [4.667, 235, 484, 177, 363], [4.767, 227, 492, 171, 369],
  [4.867, 223, 496, 168, 372], [4.967, 221, 498, 167, 373], [5.167, 220, 499, 166, 375], [5.5, 219, 500, 165, 375],
  [6.5, 217, 502, 164, 376], [7.9, 214, 505, 162, 379], [8, 214, 505, 162, 379],
]
const G3 = [
  [8, 244, 475, 193, 366], [8.7, 244, 475, 193, 366], [8.767, 238, 480, 185, 370], [8.9, 215, 497, 161, 389],
  [9.033, 208, 503, 153, 395], [9.167, 204, 505, 149, 398], [9.433, 202, 506, 146, 398], [10, 201, 507, 143, 397],
  [11.033, 200, 509, 140, 396], [11.167, 213, 496, 156, 383], [11.3, 222, 487, 167, 373], [11.433, 225, 484, 171, 369],
  [11.7, 225, 483, 172, 369], [11.833, 196, 537, 146, 391], [11.967, 177, 572, 129, 406], [12.1, 169, 586, 123, 412],
  [12.233, 166, 592, 119, 414], [12.5, 165, 593, 119, 415], [12.633, 168, 589, 121, 413],
]
const G4 = [
  [12.633, 44, 676, 34, 507], [12.7, 133, 585, 101, 439], [12.767, 154, 564, 117, 423], [12.833, 164, 555, 125, 415],
  [12.9, 171, 548, 130, 411], [13.033, 175, 543, 133, 407], [13.167, 179, 540, 135, 405], [13.233, 186, 533, 140, 400],
  [13.3, 197, 522, 148, 392], [13.367, 216, 503, 162, 377], [13.433, 221, 497, 167, 373], [13.567, 234, 485, 177, 363],
  [13.7, 237, 482, 179, 361], [14.233, 237, 482, 179, 361], [14.367, 237, 531, 167, 361], [14.5, 237, 608, 150, 361],
  [14.633, 237, 623, 147, 361], [14.9, 237, 623, 147, 361], [15.033, 190, 623, 131, 388], [15.167, 118, 623, 108, 430],
  [15.3, 105, 621, 104, 437], [15.433, 113, 609, 107, 435], [15.567, 127, 587, 112, 432], [15.7, 143, 561, 118, 427],
  [15.833, 161, 534, 125, 423], [15.967, 176, 510, 131, 419], [16.1, 187, 493, 135, 416], [16.233, 192, 486, 136, 415],
  [16.367, 176, 502, 124, 428], [16.5, 157, 530, 109, 446], [16.633, 142, 559, 97, 459], [16.767, 130, 590, 88, 471],
  [16.9, 121, 618, 80, 481], [17.033, 113, 641, 74, 488], [17.167, 109, 655, 71, 492], [17.3, 113, 651, 74, 488],
  [17.433, 133, 627, 92, 465], [17.567, 143, 614, 105, 446], [17.7, 150, 605, 115, 428], [17.833, 155, 597, 124, 411],
  [17.967, 159, 592, 132, 397], [18.1, 161, 588, 137, 387], [18.233, 162, 586, 139, 384], [19, 162, 586, 139, 384],
]
// Flurry: one photo's flight from the bottom-left corner to the centre of the cell.
const FLY = [
  [0, -390, 290, 60], [0.067, -300, 250, 110], [0.133, -246, 228, 130], [0.167, -195, 210, 180],
  [0.2, -110, 204, 170], [0.233, -88, 177, 174], [0.267, -63, 141, 150], [0.3, -36, 105, 120],
  [0.333, -18, 72, 90], [0.367, -3, 42, 45], [0.4, 4, 15, 20], [0.433, 0, 0, 0],
]
// Which card flies when (seconds after 3.433), and how it stacks.
const FLOCK = [[6, 0, 60], [5, 0.2, 50], [4, 0.3, 40], [3, 0.42, 30], [2, 0.55, 70], [0, 0.68, 80]]
// Scene 4 object: time, x, y of its centre on the canvas.
const RIDE = [
  [13.7, 436, 259], [14.9, 436, 259], [15, 428, 259], [15.1, 406, 259], [15.2, 368, 259], [15.3, 352, 259],
  [15.6, 342, 262], [16.6, 338, 264], [17, 353, 266], [17.2, 385, 264], [17.4, 372, 252], [17.6, 373, 258],
  [18, 374, 262], [19, 374, 262],
]
// Scene 4 object: time, yaw, pitch, roll in degrees, scale.
const SPIN = [
  [15.4, 0, 0, 0, 1], [15.5, -61, 9, 4, 1], [15.6, -88, 11, 8, 1], [15.7, -108, 11, 10, 1], [15.8, -116, 11, 11, 1],
  [15.9, -121, 11, 11, 1], [16, -125, 11, 11, 1], [16.3, -128, 11, 11, 1], [16.4, -126, 12, 11, 1.12],
  [16.6, -121.5, 13, 11, 1.3], [16.8, -113, 14, 10, 1.44], [16.9, -106, 15, 8, 1.52], [17, -92, 17, 5, 1.6],
  [17.1, -75, 20, 2, 1.66], [17.2, -58, 23, -2, 1.58], [17.25, 0, 24, -4, 1.46], [17.3, 66, 22, -4, 1.45],
  [17.4, 74, 16, -3, 1.3], [17.44, 90, 13, -3, 1.24], [17.5, 131, 9, -2, 1.16], [17.6, 148, 5, -1, 1.12],
  [17.7, 162, 2, 0, 1.12], [17.8, 168, 1, 0, 1.12], [18, 180, 0, 0, 1.12], [19, 180, 0, 0, 1.12],
]

export function gfpPose(t, scenes = 4) {
  const n = Math.min(4, Math.max(1, Math.round(scenes)))
  const end = GFP_ENDS[n - 1]
  // Cuts fall on reference frames 99, 241 and 380 (30 fps).
  const scene = t < 3.2666 || n === 1 ? 1 : t < 7.9999 || n === 2 ? 2 : t < 12.633 || n === 3 ? 3 : 4

  let v0 = 0, v1 = 0, h0 = 0, h1 = 0, ox = 0, oy = 0, zoom = 1, label = 0, late = false
  const cards = []
  for (let i = 0; i < 7; i++) cards.push({ x: 0, y: 0, k: 0, o: 0, z: 0, px: 0, py: 0 })
  const block = { k: 0, o: 0 }
  const obj = { kind: 0, o: 0, yaw: 0, pitch: 0, roll: 0, spin: 0, s: 0, cx: 50, cy: 50, dx: 0, dy: 0 }
  const words = [0, 0, 0]

  if (scene === 1) {
    // Guides. The right guide slides in and settles, then the frame opens.
    const open = inOut((t - 0.5) / 0.5)
    const slide = 61.3 - 28.5 * Math.exp(-Math.max(0, t) / 0.085)
    v1 = mix(slide, 76.5, open)
    v0 = 11.5 - (1 - open) * 16
    h0 = mix(33.5, 13, open)
    h1 = mix(67.2, 85.7, open)
    label = mix(15.3, 12.2, open)
    for (let i = 0; i < 7; i++) {
      const ring = Math.abs(i - 3)
      const c = cards[i]
      let s = FAN[i][1]
      if (i === 3) {
        // Lead card: pops in at half size, overshoots, settles.
        c.o = t >= 1.3 ? 1 : 0
        let k = out((t - 1.3) / 0.3) * 1.05
        if (t > 1.6) k = mix(1.05, 1, inOut((t - 1.6) / 0.25))
        s = 210 * k
        c.y = -2
      } else {
        // Side cards wait behind the lead card, then fan out ring by ring.
        c.o = t >= 1.6 ? 1 : 0
        c.x = FAN[i][0] * inOut((t - (1.62 + 0.06 * (ring - 1))) / 0.5)
      }
      if (t >= 2.833) {
        const row = track(SWEEP, t)
        c.x = row[i * 3]
        c.y = row[i * 3 + 1]
        s = row[i * 3 + 2]
      } else if (t > 2.4) {
        const w = WAVE[i]
        const p = (t - w[0]) / w[1]
        c.y = mix(c.y, STEP[i], w[2] ? inOut(p) : out(p))
      }
      // Stacking order flips twice on the way.
      c.z = 70 - ring * 10
      if (i === 6 && t >= 2.5) c.z = 55
      if (i === 0 && t >= 2.55 && t < 2.95) c.z = 55
      if (t >= 2.88) {
        if (i === 5) c.z = 62
        if (i === 6) c.z = 64
      }
      c.k = s / GFP_MAX
    }
    // Wide screens: share of the extra half-width added to every card's x, so the stack
    // still clears the right edge on the same frame.
    const push = Math.min(1.5, Math.max(0, cards[3].x / 360))
    for (let i = 0; i < 7; i++) cards[i].px = push
    // Hand-off to scene 2: a whip pan to the left, then a cut.
    if (n > 1 && t > 3.167) ox = -720 * Math.pow(clamp((t - 3.167) / 0.15), 2.3)
  } else {
    const g = track(scene === 2 ? G2 : scene === 3 ? G3 : G4, t)
    v0 = g[0] / 7.2
    v1 = g[1] / 7.2
    h0 = g[2] / 5.4
    h1 = g[3] / 5.4
    const cx = (v0 + v1) / 2
    const cy = (h0 + h1) / 2
    if (scene === 2) {
      zoom = (g[1] - g[0]) / 245
      // Arrives on the tail of the whip pan; leaves on a pan downwards.
      ox = 73 * Math.exp(-(t - 3.267) / 0.037)
      if (n > 2 && t > 7.9) oy = 163 * Math.pow((t - 7.9) / 0.15, 2)
      for (let f = 0; f < FLOCK.length; f++) {
        const local = t - 3.433 - FLOCK[f][1]
        if (local < 0 || local >= 0.433) continue
        const row = track(FLY, local)
        const c = cards[FLOCK[f][0]]
        c.x = row[0]
        c.y = row[1]
        c.k = row[2] / GFP_MAX
        c.o = 1
        c.z = FLOCK[f][2]
        c.px = Math.max(-1.2, Math.min(0, row[0] / 360))
        c.py = Math.max(0, Math.min(1.2, row[1] / 270))
      }
      // The last photo shrinks to a dot; the dot grows into the accent cell.
      block.k = Math.pow(clamp((t - 4.55) / 0.19), 1.4)
      block.o = t >= 4.55 ? 1 : 0
      obj.kind = 1
      obj.o = clamp((t - 4.79) / 0.07)
      obj.yaw = -75 + 17 * (t - 4.8)
      obj.pitch = 20
      obj.s = 150 * zoom
      obj.cx = cx
      obj.cy = cy
      obj.dy = 6 * zoom
    } else if (scene === 3) {
      zoom = (g[1] - g[0]) / 231
      // Drops in from above and settles.
      oy = -177 * Math.exp(-(t - 8) / 0.07)
      block.k = 1
      block.o = 1
      // The ring pops in oversized, holds, then settles into the cell.
      let k = mix(0.5, 1.32, out((t - 9.13) / 0.07))
      if (t > 9.2) k = mix(1.32, 1.25, clamp((t - 9.2) / 0.2))
      if (t > 9.4) k = mix(1.25, 1, inOut((t - 9.4) / 0.22))
      obj.kind = 2
      obj.o = t >= 9.13 ? 1 : 0
      const late3 = inOut((t - 10.9) / 1.4)
      obj.roll = mix(mix(-16, -8, out((t - 9.13) / 0.5)), -5, late3)
      obj.yaw = -30 + 38 * (t - 9.13)
      obj.pitch = 18
      obj.s = 72 * zoom * k * mix(1, 0.92, late3)
      obj.dx = mix(4, -8, late3)
      obj.cx = cx
      obj.cy = cy
      obj.dy = 3 * zoom
    } else {
      late = t >= 13.3999
      zoom = t < 14.233 ? (g[1] - g[0]) / 245 : 1
      for (let i = 0; i < 3; i++) words[i] = late ? 1 : clamp((t - 12.633 - 0.055 * i) / 0.05)
      // A bright block strobes in the cell after the cut: three flashes, the most
      // WCAG 2.3.1 allows inside one second.
      const flash = Math.floor((t - 13.4333) * 30 + 0.001)
      block.k = 1
      block.o = flash >= 0 && flash <= 4 && flash % 2 === 0 ? 1 : 0
      const spin = track(SPIN, t)
      const ride = track(RIDE, t)
      if (t >= 16.3) zoom = 1 + (spin[3] - 1) * 0.7
      obj.kind = 3
      obj.o = t >= 13.7 ? 1 : 0
      obj.yaw = spin[0]
      obj.pitch = spin[1]
      obj.roll = spin[2]
      obj.s = 170 * spin[3]
      // Slides in from the right and settles (time constant 0.1 s).
      obj.cx = (ride[0] + 117 * Math.exp(-(t - 13.9) / 0.1)) / 7.2
      obj.cy = ride[1] / 5.4
    }
  }

  return {
    scene, late, v0, v1, h0, h1, ox, oy, zoom, label,
    pin: clamp((t - 0.9) / 0.07),
    place: clamp((t - 0.95) / 0.08),
    cards, block, obj, words,
    // Closing whip pan: goes left, except after the last scene, where it pans right.
    pan: Math.pow(clamp((t - end) / GFP_EXIT), 2.3),
    dir: n === 4 ? 1 : -1,
    percent: Math.floor(clamp(t / end) * 100),
  }
}

// The one rotation all solids share, so the turn and the light on each face come from the
// same matrix. Row-major 3 x 3: pitch about x, roll about z, yaw about y, then a spin about
// the model's own x axis. Degrees in.
export function gfpTurn(pitch, roll, yaw, spin) {
  const r = Math.PI / 180
  const mul = (a, b) => {
    const o = []
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j])
    return o
  }
  const rx = (d) => { const c = Math.cos(d * r), s = Math.sin(d * r); return [1, 0, 0, 0, c, -s, 0, s, c] }
  const cy = Math.cos(yaw * r), sy = Math.sin(yaw * r)
  const cz = Math.cos(roll * r), sz = Math.sin(roll * r)
  return mul(mul(mul(rx(pitch), [cz, -sz, 0, sz, cz, 0, 0, 0, 1]), [cy, 0, sy, 0, 1, 0, -sy, 0, cy]), rx(spin))
}
