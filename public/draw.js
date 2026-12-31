// Рисовалка: люди, фонарь, деревья, дом, сцены моментов. Всё на canvas 2D.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
export const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0, (s ^ (s >>> 13)) >>> 0) / 4294967296)
export const WARM = [255, 181, 107]

export function fit(cv, max = 2) {
  const r = cv.getBoundingClientRect(), d = Math.min(max, devicePixelRatio || 1), w = cv.clientWidth || r.width, h = cv.clientHeight || r.height
  const W = Math.round(w * d), H = Math.round(h * d)
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0)
  return [c, w, h]
}
export function glow(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, rgb(col, a)); g.addColorStop(.25, rgb(col, a * .45)); g.addColorStop(.6, rgb(col, a * .1)); g.addColorStop(1, rgb(col, 0))
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }

/* Человек ростом 100. who: him | her, dir: куда смотрит, back: спиной, lit: свет спереди 0..1 */
export function person(c, x, y, s, o) {
  const her = o.who === 'her', k = o.walk ?? 0, ph = o.ph ?? 0, lit = o.lit ?? .5, back = o.back
  c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s); c.rotate(o.tilt || 0)
  const bob = Math.abs(Math.cos(ph)) * 1.4 * k; c.translate(0, -bob)
  c.lineCap = c.lineJoin = 'round'
  const leg = (p, col) => {
    const a = Math.sin(p) * .5 * k, b = Math.max(0, Math.cos(p)) * .55 * k, hx = back ? (p === ph ? -4.2 : 4.2) : 0, hy = -40, L = her ? 18.5 : 19
    const kx = hx + (back ? 0 : Math.sin(a + b * .5) * L), ky = hy + Math.cos(a + b * .5) * L * (back ? 1 - b * .12 : 1)
    const fx = kx + (back ? 0 : Math.sin(a - b) * L), fy = ky + Math.cos(a - b) * L * (back ? 1 - b * .3 : 1)
    c.strokeStyle = col; c.lineWidth = her ? 5.4 : 6.8; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke()
    c.fillStyle = '#0b0d14'; c.beginPath(); c.ellipse(fx + (back ? 0 : 2.4), fy + 1.4, back ? 3.8 : 5.6, 3, 0, 0, 7); c.fill()
  }
  leg(ph + Math.PI, '#10141f'); leg(ph, '#171c2a')
  const sh = her ? [142, 108, 196] : [46, 62, 88], lo = her ? [66, 48, 104] : [18, 25, 40]
  const g = c.createLinearGradient(-13, 0, 13, 0), hi = mix(sh, her ? [226, 186, 226] : [168, 128, 96], lit)
  if (back) { g.addColorStop(0, rgb(mix(lo, sh, .55))); g.addColorStop(.5, rgb(mix(sh, hi, .35))); g.addColorStop(1, rgb(mix(lo, sh, .55))) }
  else { g.addColorStop(0, rgb(lo)); g.addColorStop(.55, rgb(mix(lo, sh, .8))); g.addColorStop(1, rgb(hi)) }
  c.fillStyle = g; c.beginPath()
  if (her) { c.moveTo(-6, -71); c.bezierCurveTo(-11, -69, -11, -58, -11.5, -48); c.lineTo(-13.5, -25); c.quadraticCurveTo(0, -21.5, 13.5, -25); c.lineTo(10.5, -48); c.bezierCurveTo(10, -60, 10, -69, 6, -71) }
  else { c.moveTo(-8, -80); c.bezierCurveTo(-14, -78, -14, -66, -13.5, -56); c.lineTo(-12.5, -37); c.quadraticCurveTo(0, -34, 12.5, -37); c.lineTo(12.5, -56); c.bezierCurveTo(13, -68, 13, -78, 8, -80) }
  c.closePath(); c.fill()
  if (!back) { // рука
    const a = -Math.sin(ph) * .42 * k + .05, y0 = her ? -66 : -74, L = her ? 25 : 28
    c.strokeStyle = rgb(mix(lo, sh, her ? .75 : 1)); c.lineWidth = her ? 6 : 7.4; c.beginPath(); c.moveTo(-1, y0); c.lineTo(-1 + Math.sin(a) * L, y0 + Math.cos(a) * L); c.stroke()
  } else { c.strokeStyle = rgb(lo, .5); c.lineWidth = 1; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * (her ? 7 : 8.5), her ? -60 : -68); c.lineTo(q * (her ? 8.5 : 8.8), her ? -38 : -44); c.stroke() } }
  const skin = rgb(mix([150, 122, 118], [255, 214, 178], lit))
  if (her) {
    const hy = -80
    if (!back) { c.fillStyle = skin; c.beginPath(); c.ellipse(2.2, hy + .6, 8.6, 9.2, 0, 0, 7); c.fill() }
    c.fillStyle = '#0c0b10'; c.beginPath()
    if (back) { c.moveTo(-10.5, hy + 11); c.bezierCurveTo(-13, hy - 6, -8, hy - 12.5, 0, hy - 12.5); c.bezierCurveTo(8, hy - 12.5, 13, hy - 6, 10.5, hy + 11); c.quadraticCurveTo(0, hy + 13.5, -10.5, hy + 11) }
    else { c.moveTo(9, hy - 5); c.bezierCurveTo(7, hy - 13.5, -8, hy - 15, -11, hy - 3); c.lineTo(-11.5, hy + 10); c.quadraticCurveTo(-6, hy + 12.5, 1.6, hy + 10); c.bezierCurveTo(.4, hy + 3, 2, hy - 2, 5, hy - 4.5) }
    c.closePath(); c.fill()
    c.strokeStyle = `rgba(255,214,170,${.16 + lit * .3})`; c.lineWidth = .9; c.beginPath(); c.arc(back ? 0 : -1.5, hy - .5, 10.2, -2.3, -.95); c.stroke()
    if (!back) { c.fillStyle = '#1a1114'; c.beginPath(); c.arc(7.4, hy + .6, 1.05, 0, 7); c.fill(); c.fillStyle = 'rgba(236,96,84,.5)'; c.beginPath(); c.ellipse(6, hy + 4, 2, 1.4, 0, 0, 7); c.fill() }
    if (o.scarf) { c.fillStyle = rgb(WARM); rr(c, -8, -72.5, 16, 6.4, 3.2); c.fill(); c.strokeStyle = 'rgba(150,70,20,.35)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-6, -68.6); c.quadraticCurveTo(0, -66.8, 6, -69); c.stroke(); c.fillStyle = '#f0a055'; rr(c, back ? 2 : -7, -68, 5, 17, 2); c.fill() }
  } else {
    const hy = -90
    c.fillStyle = rgb(lo); rr(c, -7, -84, 14, 7, 3); c.fill()
    if (!back) { c.fillStyle = skin; c.beginPath(); c.ellipse(1.6, hy + .4, 8, 9, 0, 0, 7); c.fill() }
    c.fillStyle = '#14100f'; c.beginPath()
    if (back) { c.ellipse(0, hy, 8.8, 9.6, 0, 0, 7) } else { c.moveTo(9.4, hy - 4); c.bezierCurveTo(9, hy - 13, -7, hy - 13.5, -8.6, hy - 2); c.lineTo(-7, hy + 6); c.quadraticCurveTo(-3.5, hy + 5, -2.4, hy - 1); c.bezierCurveTo(1, hy - 4.5, 5, hy - 3, 9.4, hy - 4) }
    c.fill()
    if (!back) { c.fillStyle = '#1a1114'; c.beginPath(); c.arc(6.8, hy + .2, .95, 0, 7); c.fill() }
  }
  c.restore()
}

export function tree(c, x, y, h, seed, col) {
  const R = rnd(seed); c.strokeStyle = col; c.lineCap = 'round'
  const go = (x, y, a, L, w, d) => {
    const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L
    c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + (R() - .5) * L * .2, (y + y2) / 2, x2, y2); c.stroke()
    if (d) { const n = 2 + (R() > .55); for (let i = 0; i < n; i++) go(x2, y2, a + (i - (n - 1) / 2) * .62 + (R() - .5) * .4, L * (.66 + R() * .16), w * .62, d - 1) }
  }
  go(x, y, -Math.PI / 2 + (R() - .5) * .1, h * .3, h * .028, 6)
}
export function lamp(c, x, g, h, k, cone = 1) {
  c.fillStyle = '#0c1018'; rr(c, x - 2, g - h, 4, h, 2); c.fill(); rr(c, x - 5, g - 14, 10, 14, 2); c.fill()
  c.strokeStyle = '#0c1018'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, g - h + 4); c.lineTo(x, g - h - 8); c.stroke()
  if (cone) {
    const q = c.createLinearGradient(0, g - h, 0, g + 10); q.addColorStop(0, rgb(WARM, .42 * k)); q.addColorStop(1, rgb(WARM, .03 * k))
    c.fillStyle = q; c.beginPath(); c.moveTo(x - 9, g - h - 6); c.lineTo(x + 9, g - h - 6); c.lineTo(x + h * .5, g + 8); c.lineTo(x - h * .5, g + 8); c.fill()
  }
  glow(c, x, g - h - 12, h * .95, WARM, .5 * k)
  c.fillStyle = rgb(mix([90, 92, 100], [255, 236, 206], k)); c.beginPath(); c.moveTo(x - 7, g - h - 5); c.lineTo(x - 10, g - h - 22); c.lineTo(x + 10, g - h - 22); c.lineTo(x + 7, g - h - 5); c.fill()
  c.fillStyle = '#0c1018'; c.beginPath(); c.moveTo(x - 13, g - h - 22); c.quadraticCurveTo(x, g - h - 36, x + 13, g - h - 22); c.fill()
}

/* ---------- 8 ноября ---------- */
let mt
function meetBack(w, h, d) {
  const cv = document.createElement('canvas'), M = 40; cv.width = (w + M * 2) * d; cv.height = h * d
  const c = cv.getContext('2d'); c.scale(d, d); c.translate(M, 0)
  const g = h * .8, R = rnd(8)
  // дальние дома
  for (let x = -M; x < w + M;) { const bw = 34 + R() * 46, bh = 90 + R() * 130; c.fillStyle = '#101a2b'; c.fillRect(x, g - bh - 40, bw, bh + 40); for (let i = 0; i < 26; i++) if (R() > .6) { c.fillStyle = rgb(R() > .3 ? [255, 190, 120] : [150, 180, 220], .12 + R() * .3); c.fillRect(x + 5 + (i % 4) * (bw - 10) / 4, g - bh - 32 + (i / 4 | 0) * 16, 4, 6) } x += bw + 3 }
  // торговый центр
  const X = w * .02, Wd = w * .96, Y = g - 178
  let q = c.createLinearGradient(0, Y, 0, g); q.addColorStop(0, '#1b2738'); q.addColorStop(1, '#121b2a'); c.fillStyle = q
  c.beginPath(); c.moveTo(X, g); c.lineTo(X, Y + 22); c.quadraticCurveTo(w / 2, Y - 20, X + Wd, Y + 22); c.lineTo(X + Wd, g); c.fill()
  const cols = 13, cw = (Wd - 20) / cols
  for (let r = 0; r < 3; r++) for (let i = 0; i < cols; i++) {
    const a = r === 2 ? .62 + R() * .3 : .12 + R() * .4, y = Y + 58 + r * 40
    q = c.createLinearGradient(0, y, 0, y + 36); const cl = R() > .25 ? [255, 196, 128] : [190, 208, 232]
    q.addColorStop(0, rgb(cl, a)); q.addColorStop(1, rgb(cl, a * .45)); c.fillStyle = q; c.fillRect(X + 10 + i * cw + 1, y, cw - 2, 37)
    if (r === 2 && R() > .5) { c.fillStyle = 'rgba(20,18,26,.55)'; const px = X + 14 + i * cw + R() * cw * .5; c.beginPath(); c.arc(px, y + 18, 2.6, 0, 7); c.fill(); rr(c, px - 3, y + 21, 6, 16, 3); c.fill() }
  }
  glow(c, w / 2, g - 60, w * .8, WARM, .16)
  // деревья и земля
  tree(c, w * .06, g + 4, 250, 5, '#0a0f1a'); tree(c, w * .95, g + 6, 286, 12, '#0a0f1a'); tree(c, w * .24, g, 118, 31, '#0d1422'); tree(c, w * .79, g, 112, 44, '#0d1422')
  c.save(); c.font = `600 ${Math.min(24, w * .058)}px Golos,sans-serif`; c.letterSpacing = '5px'; c.textAlign = 'center'; c.shadowColor = 'rgba(255,190,120,.9)'; c.shadowBlur = 16 * d; c.fillStyle = '#ffe6c6'; c.fillText('КОСМОПАРК', w / 2 - Math.min(24, w * .058) * .56, Y + 40); c.restore()
  q = c.createLinearGradient(0, g, 0, h); q.addColorStop(0, '#1a212e'); q.addColorStop(.35, '#111826'); q.addColorStop(1, '#080c15'); c.fillStyle = q; c.fillRect(-M, g - 1, w + M * 2, h - g + 1)
  // мокрый асфальт: отражения витрин
  for (let i = 0; i < 60; i++) { const x = R() * w, y = g + R() * R() * (h - g) * .8, L = 8 + R() * 34; c.fillStyle = rgb([255, 190, 120], .02 + R() * .055); rr(c, x - L / 2, y, L, 1.2 + R() * 1.6, 1); c.fill() }
  return cv
}
export function meet(cv, p, t) {
  const [c, w, h] = fit(cv), d = cv.width / w; c.clearRect(0, 0, w, h)
  if (!mt || mt.w !== w || mt.h !== h) mt = { w, h, cv: meetBack(w, h, d) }
  const g = h * .8, near = ss(.02, .34, p), talk = ss(.36, .95, p), z = 1 + .22 * near + .06 * talk, s = Math.min(1.42, h / 600)
  c.save(); c.translate(w / 2, g); c.scale(z, z); c.translate(-w / 2, -g)
  c.drawImage(mt.cv, -40 + (near - .5) * -14, 0, w + 80, h)
  const k = .5 + .5 * near + Math.sin(t * 7) * .012
  lamp(c, w / 2, g + 6, Math.min(236, h * .3 - 10), k)
  let q = c.createRadialGradient(w / 2, g + 26, 0, w / 2, g + 26, w * .46); q.addColorStop(0, rgb(WARM, .4 * k)); q.addColorStop(1, rgb(WARM, 0))
  c.save(); c.translate(0, g + 26); c.scale(1, .2); c.translate(0, -(g + 26)); c.fillStyle = q; c.fillRect(0, g - w, w, w * 2.1); c.restore()
  const gap = lerp(w * .62, 33 * s, near), hx = w / 2 - gap - 2, gx = w / 2 + gap + 2, wk = near > 0 && near < 1 ? ss(0, .06, near) * (1 - ss(.94, 1, near)) : 0, ph = near * 26
  const lit = .25 + .75 * ss(.3, 1, near), y = g + 32
  // тени и отражения
  for (const [x, dr] of [[hx, -1], [gx, 1]]) { c.fillStyle = 'rgba(4,6,12,.5)'; c.beginPath(); c.ellipse(x + dr * 16 * lit, y + 2, 30 * s, 4.5, 0, 0, 7); c.fill() }
  person(c, hx, y, s, { who: 'him', dir: 1, walk: wk, ph, lit }); person(c, gx, y, s * .9, { who: 'her', dir: -1, walk: wk, ph: ph + 1.3, lit })
  glow(c, w / 2, g - 60, 210, WARM, .22 * talk)
  c.restore()
  q = c.createLinearGradient(0, 0, 0, h * .5); q.addColorStop(0, 'rgba(9,14,25,.82)'); q.addColorStop(.6, 'rgba(9,14,25,.5)'); q.addColorStop(1, 'rgba(9,14,25,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h * .5)
}

/* ---------- дом: окно на каждый день ---------- */
export function house(cv, p, n, t) {
  const [c, w, h] = fit(cv); c.clearRect(0, 0, w, h)
  const cols = n > 90 ? 9 : n > 60 ? 7 : 6, rows = Math.ceil(n / cols), bw = Math.min(w * .86, 420), x0 = (w - bw) / 2, top = Math.max(330, h * .4), gh = h - top - 74, cw = bw / cols, chh = gh / rows
  const R = rnd(77)
  let q = c.createLinearGradient(0, top - 30, 0, h); q.addColorStop(0, '#1d2231'); q.addColorStop(1, '#12141f'); c.fillStyle = q
  c.fillRect(x0 - 12, top - 22, bw + 24, h); c.fillStyle = '#2a3042'; c.fillRect(x0 - 18, top - 28, bw + 36, 8)
  c.fillStyle = '#e8edf4'; c.beginPath(); c.moveTo(x0 - 18, top - 28); for (let i = 0; i <= 12; i++) c.lineTo(x0 - 18 + (bw + 36) * i / 12, top - 32 - R() * 4); c.lineTo(x0 + bw + 18, top - 28); c.fill()
  const lit = p * (n + 2)
  for (let i = 0; i < n; i++) {
    const r = i / cols | 0, k = i % cols, x = x0 + k * cw + cw * .17, y = top + r * chh + chh * .14, ww = cw * .66, hh = chh * .74, a = clamp(lit - i), last = i === n - 1
    const tone = R(), kind = R(), tw = .94 + .06 * Math.sin(t * (.6 + tone) + i)
    c.fillStyle = '#0b0e17'; c.fillRect(x, y, ww, hh)
    if (a > 0) {
      if (a > .3 && (i % 5 === 0 || last)) glow(c, x + ww / 2, y + hh / 2, cw * (last ? 1.9 : 1.1), WARM, (last ? .5 : .22) * a)
      q = c.createLinearGradient(0, y, 0, y + hh); const A = mix([255, 214, 150], [255, 168, 92], tone)
      q.addColorStop(0, rgb(mix(A, [255, 240, 210], .3), a * tw)); q.addColorStop(1, rgb(A, a * .82 * tw)); c.fillStyle = q; c.fillRect(x, y, ww, hh)
      c.save(); c.beginPath(); c.rect(x, y, ww, hh); c.clip(); c.globalAlpha = a
      if (last) { c.fillStyle = '#23130f'; const s = hh / 62; c.translate(x + ww / 2, y + hh + 26 * s); person(c, -8 * s, 0, s * .92, { who: 'him', back: 1, lit: .1 }); person(c, 9 * s, 0, s * .84, { who: 'her', back: 1, lit: .1, tilt: -.07, scarf: 1 }) }
      else if (kind < .3) { c.fillStyle = 'rgba(150,60,40,.38)'; c.fillRect(x, y, ww * .26, hh); c.fillRect(x + ww * .74, y, ww * .26, hh) }
      else if (kind < .42) { c.fillStyle = 'rgba(38,50,40,.75)'; c.beginPath(); c.moveTo(x + ww * .5, y + hh * .2); c.lineTo(x + ww * .8, y + hh); c.lineTo(x + ww * .2, y + hh); c.fill(); c.fillStyle = '#fff2c8'; for (let j = 0; j < 4; j++) c.fillRect(x + ww * (.36 + .09 * j), y + hh * (.5 + (j * 37 % 40) / 100), 1.6, 1.6) }
      else if (kind < .52) { c.fillStyle = 'rgba(40,20,18,.7)'; c.beginPath(); c.arc(x + ww * .5, y + hh * .56, ww * .13, 0, 7); c.fill(); rr(c, x + ww * .28, y + hh * .7, ww * .44, hh, 6); c.fill() }
      else if (kind < .62) { c.strokeStyle = 'rgba(60,34,22,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + ww * .5, y); c.lineTo(x + ww * .5, y + hh * .28); c.stroke(); c.fillStyle = 'rgba(120,52,30,.8)'; c.beginPath(); c.arc(x + ww * .5, y + hh * .38, ww * .15, Math.PI, 0); c.fill() }
      c.restore()
    }
    if (!last) { c.fillStyle = '#171b28'; c.fillRect(x + ww / 2 - .8, y, 1.6, hh) }
    c.fillStyle = 'rgba(226,234,244,.8)'; c.fillRect(x - 1.5, y + hh, ww + 3, 2)
  }
}

/* ---------- моменты ---------- */
const flakes = Array.from({ length: 70 }, (_, i) => { const R = rnd(i + 3); return [R(), R(), .5 + R() * 1.6, R() * 6] })
function snowfall(c, w, h, t, k = 1, n = 70) { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const f = flakes[i], y = ((f[1] + t * .035 * f[2] * k) % 1) * (h + 10) - 5, x = ((f[0] + Math.sin(t * .4 + f[3]) * .02 + 1) % 1) * w; c.globalAlpha = .3 + f[2] * .3; c.beginPath(); c.arc(x, y, f[2] * 1.05, 0, 7); c.fill() } c.globalAlpha = 1 }
const sky = (c, w, h, a, b) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, w, h) }
const cache = {}
const once = (id, w, h, f) => { const k = cache[id]; if (k && k.w === w && k.h === h) return k.cv; const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const c = cv.getContext('2d'); c.scale(2, 2); f(c); cache[id] = { w, h, cv }; return cv }

export const scenes = {
  park(c, w, h, t) {
    const g = h * .76
    c.drawImage(once('park', w, h, (c) => {
      sky(c, w, h, '#0c1526', '#33415a'); glow(c, w * .7, h * .3, w * .8, WARM, .18)
      for (let i = 0; i < 6; i++) tree(c, w * (.04 + i * .19), g + 2, 150 + (i * 53 % 60), i + 20, `rgba(${30 + i * 2},${42 + i * 2},${64},.85)`)
      tree(c, w * .1, g + 18, 330, 9, '#0b1220')
      const q = c.createLinearGradient(0, g, 0, h); q.addColorStop(0, '#8d9bb4'); q.addColorStop(1, '#3f4c66'); c.fillStyle = q; c.beginPath(); c.moveTo(0, g + 4); c.quadraticCurveTo(w * .4, g - 10, w, g + 6); c.lineTo(w, h); c.lineTo(0, h); c.fill()
    }), 0, 0, w, h)
    lamp(c, w * .78, g + 14, h * .5, .95 + Math.sin(t * 5) * .02); c.save(); c.translate(w * .62, g + 30); c.scale(1, .22); glow(c, 0, 0, w * .5, WARM, .55); c.restore()
    const X = w * .47, s = h / 330, y = g + 40
    person(c, X - 15 * s, y - 4, s, { who: 'him', back: 1, lit: .6 }); person(c, X + 11 * s, y - 4, s * .92, { who: 'her', back: 1, lit: .8, scarf: 1, tilt: -.13 + Math.sin(t * .9) * .008 })
    // спинка скамейки
    const bw = 96 * s, by = y - 56 * s; c.fillStyle = '#161009'; for (const q of [-1, 1]) c.fillRect(X - 2 + q * bw * .43 - 2, by - 2, 4, 62 * s)
    for (let i = 0; i < 3; i++) { c.fillStyle = ['#6b4a34', '#5b3e2b', '#4a3223'][i]; rr(c, X - 2 - bw / 2, by + i * 12 * s, bw, 9 * s, 2); c.fill() }
    c.fillStyle = '#54382a'; rr(c, X - 2 - bw / 2, by + 38 * s, bw, 6 * s, 2); c.fill(); c.fillStyle = '#eef2f8'; rr(c, X - 2 - bw / 2, by - 2.500, bw, 3.5, 2); c.fill()
    snowfall(c, w, h, t, .8)
  },
  bowl(c, w, h, t, st) {
    sky(c, w, h, '#1c1220', '#3a1d1c'); const vy = h * .26, B = h * 1.02, L = (u, k) => lerp(w / 2 + (u - .5) * w * .2, w / 2 + (u - .5) * w * 1.5, k), Y = (k) => lerp(vy, B, k)
    glow(c, w / 2, vy, w * .7, WARM, .6)
    const quad = (a, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(L(a, 0), vy); c.lineTo(L(b, 0), vy); c.lineTo(L(b, 1), B); c.lineTo(L(a, 1), B); c.fill() }
    quad(-.6, -.02, '#2a1719'); quad(1.02, 1.6, '#2a1719'); quad(-.02, .14, '#120b10'); quad(.86, 1.02, '#120b10')
    const q = c.createLinearGradient(0, vy, 0, B); q.addColorStop(0, '#ffd9a0'); q.addColorStop(.3, '#d9935a'); q.addColorStop(1, '#8a4a2c'); quad(.14, .86, q)
    c.strokeStyle = 'rgba(90,40,20,.28)'; c.lineWidth = 1; for (let i = 1; i < 9; i++) { const u = .14 + .72 * i / 9; c.beginPath(); c.moveTo(L(u, 0), vy); c.lineTo(L(u, 1), B); c.stroke() }
    c.fillStyle = 'rgba(110,40,20,.5)'; for (let i = -2; i <= 2; i++) { const k = .46 + Math.abs(i) * .05, x = L(.5 + i * .12, k), y = Y(k); c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 5, y); c.lineTo(x - 5, y); c.fill() }
    c.fillStyle = '#120b10'; c.fillRect(0, 0, w, vy * .52); c.fillStyle = '#26151a'; c.fillRect(0, vy * .5, w, 5)
    const e = st.t0 ? clamp((t - st.t0) / 2.1) : 0, hit = st.n === 3
    const pin = (x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(-3, 0); c.bezierCurveTo(-7, -9, -5, -15, -2.300, -19); c.bezierCurveTo(-4.500, -24, -3, -28, 0, -28); c.bezierCurveTo(3, -28, 4.500, -24, 2.300, -19); c.bezierCurveTo(5, -15, 7, -9, 3, 0); c.fill(); c.fillStyle = '#c8402f'; c.fillRect(-2.600, -20.500, 5.200, 1.900); c.restore() }
    for (let r = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++) { const u = .5 + (i - (3 - r) / 2) * .17, k = .015 + r * .022, f = hit && r === 0 && i === 3 ? ss(.8, .95, e) : 0; pin(L(u, k), Y(k) + 5, 1.02 + r * .06, f * 1.5) }
    let u = .5, k = 1
    if (st.t0) { k = 1 - Math.pow(e, .8) * .97; const dir = st.n % 2 ? 1 : -1; u = hit ? .5 + ss(.1, .85, e) * .3 : .5 + dir * .44 * ss(.12, .5, e) }
    else k = .84 + Math.sin(t * 1.6) * .004
    if (e < 1) { const x = L(u, k), y = Y(k), R = lerp(6, 40, k); c.fillStyle = 'rgba(40,10,6,.4)'; c.beginPath(); c.ellipse(x, y + 2, R * .95, R * .22, 0, 0, 7); c.fill(); const b = c.createRadialGradient(x - R * .35, y - R * 1.35, R * .1, x, y - R * .95, R * 1.1); b.addColorStop(0, '#ff9a7c'); b.addColorStop(.4, '#c0392b'); b.addColorStop(1, '#4e1013'); c.fillStyle = b; c.beginPath(); c.arc(x, y - R * .95, R, 0, 7); c.fill(); c.fillStyle = '#2c0a0c'; const a = e * 16; for (let i = 0; i < 3; i++) { const xx = Math.sin(a + i * .5 - .5) * R * .42, c2 = Math.cos(a + (i === 1 ? .35 : 0)); if (c2 > -.2) { c.beginPath(); c.ellipse(x + xx, y - R * 1.1 - c2 * R * .34, R * .09, R * .08, 0, 0, 7); c.fill() } } }
    if (st.say) { const a = clamp((t - st.t1) * 3); c.globalAlpha = a; c.fillStyle = '#ffe9cf'; c.textAlign = 'center'; c.font = `${Math.min(44, w * .13)}px Prata`; c.shadowColor = 'rgba(40,10,6,.9)'; c.shadowBlur = 24; c.fillText(st.say, w / 2, h * .6); c.shadowBlur = 0; c.globalAlpha = 1 }
  },
  snow(c, w, h, t) {
    const hz = h * .46
    c.drawImage(once('snow', w, h, (c) => {
      sky(c, w, h, '#16233a', '#6d7d98'); glow(c, w * .5, hz, w * .7, WARM, .4)
      for (let i = 0; i < 9; i++) tree(c, w * (i / 8), hz + 6, 90 + (i * 47 % 50), i + 60, 'rgba(52,66,92,.8)')
      const q = c.createLinearGradient(0, hz, 0, h); q.addColorStop(0, '#d5d4d8'); q.addColorStop(.3, '#a7b3c9'); q.addColorStop(1, '#6f7f9c'); c.fillStyle = q; c.beginPath(); c.moveTo(0, hz + 6); c.quadraticCurveTo(w * .5, hz - 8, w, hz + 6); c.lineTo(w, h); c.lineTo(0, h); c.fill()
      c.fillStyle = 'rgba(58,74,106,.55)' // две цепочки следов
      for (let i = 0; i < 15; i++) { const k = Math.pow(i / 14, 1.7), y = lerp(h * .70, h * 1.02, k), s = lerp(1.6, 7.5, k); for (const q of [-1, 1]) { const x = w / 2 + q * lerp(15, 56, k) + (i % 2 ? 1 : -1) * s * .8; c.beginPath(); c.ellipse(x, y, s * .62, s * 1.15, 0, 0, 7); c.fill() } }
    }), 0, 0, w, h)
    const s = h / 380, y = h * .69 + Math.sin(t * .5) * .5
    c.fillStyle = 'rgba(50,64,96,.35)'; c.beginPath(); c.ellipse(w / 2, y + 2, 44 * s, 5, 0, 0, 7); c.fill()
    c.strokeStyle = '#8d8a92'; c.lineWidth = 5.500 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2 - 9 * s, y - 66 * s); c.quadraticCurveTo(w / 2 - 1 * s, y - 40 * s, w / 2 + 7 * s, y - 60 * s); c.stroke()
    person(c, w / 2 - 17 * s, y, s, { who: 'him', back: 1, walk: .8, ph: t * 3.4, lit: .5 }); person(c, w / 2 + 15 * s, y, s * .9, { who: 'her', back: 1, walk: .8, ph: t * 3.4 + 1.2, lit: .7, scarf: 1 })
    snowfall(c, w, h, t, 1.5); c.save(); c.scale(1.9, 1.9); snowfall(c, w / 1.9, h / 1.9, t + 9, 2, 16); c.restore()
  },
  rain(c, w, h, t) {
    const g = h * .74
    c.drawImage(once('rain', w, h, (c) => {
      sky(c, w, h, '#0f1822', '#2b3b48'); const R = rnd(41)
      for (let i = 0; i < 26; i++) { const x = R() * w, y = h * .28 + R() * h * .4, r = 7 + R() * 20, cl = R() > .35 ? WARM : [140, 190, 205]; c.fillStyle = rgb(cl, .07 + R() * .2); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = rgb(cl, .16); c.lineWidth = 1; c.stroke() }
      const q = c.createLinearGradient(0, g, 0, h); q.addColorStop(0, '#26323c'); q.addColorStop(1, '#0d141b'); c.fillStyle = q; c.fillRect(0, g, w, h)
      for (let i = 0; i < 46; i++) { const x = R() * w, y = g + 4 + R() * (h - g), L = 10 + R() * 40; c.fillStyle = rgb(R() > .3 ? WARM : [140, 190, 205], .05 + R() * .12); rr(c, x - L / 2, y, L, 1.5 + R() * 2, 1); c.fill() }
    }), 0, 0, w, h)
    const s = h / 330, y = g + 30, X = w / 2, duo = () => { person(c, X - 13 * s, y, s, { who: 'him', back: 1, walk: .7, ph: t * 3, lit: .5 }); person(c, X + 13 * s, y, s * .9, { who: 'her', back: 1, walk: .7, ph: t * 3 + 1.2, lit: .75, scarf: 1 }); c.strokeStyle = '#0d1016'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 1, y - 58 * s); c.lineTo(X + 1, y - 128 * s); c.stroke(); const q = c.createLinearGradient(X - 50 * s, 0, X + 50 * s, 0); q.addColorStop(0, '#7c2621'); q.addColorStop(.5, '#d6553f'); q.addColorStop(1, '#8e2c25'); c.fillStyle = q; c.beginPath(); c.moveTo(X - 50 * s, y - 104 * s); c.bezierCurveTo(X - 42 * s, y - 142 * s, X + 44 * s, y - 142 * s, X + 52 * s, y - 104 * s); for (let i = 3; i >= 0; i--) { const a = X - 50 * s + i * 25.5 * s; c.quadraticCurveTo(a + 12.700 * s, y - 112 * s, a, y - 104 * s) } c.fill(); c.strokeStyle = 'rgba(60,10,8,.4)'; c.lineWidth = 1; for (const u of [-24, 1, 26]) { c.beginPath(); c.moveTo(X + 1, y - 132 * s); c.quadraticCurveTo(X + u * s * .9, y - 124 * s, X + u * s, y - 107 * s); c.stroke() } }
    c.save(); c.globalAlpha = .2; c.translate(0, y * 2 + 6); c.scale(1, -1); duo(); c.restore(); duo()
    c.strokeStyle = 'rgba(200,222,235,.4)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 70; i++) { const f = flakes[i], yy = ((f[1] + t * (1.1 + f[2] * .3)) % 1) * (h + 40) - 30, x = f[0] * (w + 30) - yy * .06; if (Math.abs(x - X) < 48 * s && yy > y - 130 * s && yy < y) continue; c.moveTo(x, yy); c.lineTo(x - 1.6, yy + 13 + f[2] * 7) } c.stroke()
    c.strokeStyle = 'rgba(210,228,238,.35)'; for (let i = 0; i < 12; i++) { const f = flakes[i], a = (t * .9 + f[3]) % 1, yy = g + 14 + f[1] * (h - g - 20); c.globalAlpha = 1 - a; c.beginPath(); c.ellipse(f[0] * w, yy, a * 15, a * 4, 0, 0, 7); c.stroke() } c.globalAlpha = 1
  },
  talk(c, w, h, t) {
    c.drawImage(once('talk', w, h, (c) => { sky(c, w, h, '#0a1020', '#1b2338'); const R = rnd(5); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = .15 + R() * .5; c.fillRect(R() * w, R() * h * .4, 1.3, 1.3) } c.globalAlpha = 1; for (const [x, y, bw] of [[-10, h * .3, w * .46], [w * .57, h * .42, w * .5]]) { c.fillStyle = '#10172a'; c.fillRect(x, y, bw, h); c.fillStyle = '#d9e1ec'; c.fillRect(x - 3, y - 4, bw + 6, 4); for (let r = 0; r < 7; r++) for (let i = 0; i < 3; i++) { c.fillStyle = '#0a0f1c'; c.fillRect(x + bw * (.12 + i * .29), y + 26 + r * 56, bw * .2, 34) } } }), 0, 0, w, h)
    const A = [-10 + w * .46 * .41, h * .3 + 26 + 56 * 2, w * .46 * .2], B = [w * .57 + w * .5 * .12, h * .42 + 26 + 56, w * .5 * .2]
    for (const [i, [x, y, ww]] of [A, B].entries()) { glow(c, x + ww / 2, y + 17, 76, WARM, .5); c.fillStyle = '#ffc583'; c.fillRect(x, y, ww, 34); c.save(); c.beginPath(); c.rect(x, y, ww, 34); c.clip(); person(c, x + ww / 2, y + 66, .56, { who: i ? 'her' : 'him', dir: i ? -1 : 1, lit: .1, scarf: i }); c.restore() }
    const a = [A[0] + A[2] / 2, A[1]], b = [B[0] + B[2] / 2, B[1]]
    c.fillStyle = '#ffd9ac'; for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * h * .23, f = Math.pow(.5 + .5 * Math.cos((u - ((t * .22) % 2 < 1 ? (t * .22) % 1 : 1 - (t * .22) % 1)) * 9), 6); c.globalAlpha = .18 + .82 * f; c.beginPath(); c.arc(x, y, 1.3 + f * 2.200, 0, 7); c.fill() } c.globalAlpha = 1
    c.fillStyle = 'rgba(241,239,233,.94)'; c.font = `${w * .19}px Prata`; c.textAlign = 'center'; c.fillText('03:0' + (t / 8 % 7 | 0), w / 2, h * .165)
  }
}

/* ---------- снежинки-кристаллы и сердце ---------- */
export function crystal(seed, size, col = '#fff') {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d'), R = rnd(seed), r = size * .44
  c.translate(size / 2, size / 2); c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = size * .02
  const br = Array.from({ length: 4 }, (_, i) => [.25 + i * .19, (.14 + R() * .22) * (1 - i * .12)]), hex = .12 + R() * .14
  for (let a = 0; a < 6; a++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); for (const [p, l] of br) for (const q of [-1, 1]) { c.moveTo(0, -r * p); c.lineTo(q * r * l * .87, -r * (p + l * .5)) } c.moveTo(0, -r * hex); c.lineTo(r * hex * .866, -r * hex / 2); c.stroke() }
  return cv
}
export const HEART = (() => { // ровно 100 точек внутри сердца, x,y в -1..1
  const poly = Array.from({ length: 160 }, (_, i) => { const a = i / 160 * Math.PI * 2; return [Math.sin(a) ** 3 * 1.02, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16] })
  const inside = (x, y) => { let r = false; for (let i = 0, j = 159; i < 160; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r } return r }
  let best = []
  for (let s = .3; s > .08; s -= .0004) { const p = []; for (let r = 0, y = -.8; y < 1.1; y += s * .866, r++) for (let k = -12; k <= 12; k++) { const x = (k + (r % 2 ? .5 : 0)) * s; if (inside(x, y)) p.push([x, y]) } if (p.length >= 100) { best = p; break } }
  while (best.length > 100) { best.sort((a, b) => b[1] - a[1]); best.splice(best.length > 101 ? 1 : 0, 1) }
  const ys = best.map((p) => p[1]), cy = (Math.max(...ys) + Math.min(...ys)) / 2, m = Math.max(...best.map((p) => Math.abs(p[0])))
  return best.map(([x, y]) => [x / m, (y - cy) / m]).sort((a, b) => b[1] - a[1] || a[0] - b[0])
})()

/* ---------- первый экран: единственное тёплое окно ---------- */
export function warmWindow(cv, t, floor) { // floor: где начинается текст
  const [c, w, h] = fit(cv); c.clearRect(0, 0, w, h)
  const W = Math.min(w * .5, 230, Math.max(90, (floor - 112) / 1.22)), H = W * 1.22, x = w - W - w * .11, y = Math.max(78, floor - H - 34), fl = .97 + Math.sin(t * 2.3) * .015 + Math.sin(t * 5.1) * .01
  glow(c, x + W / 2, y + H / 2, W * 1.75, WARM, .5 * fl)
  let q = c.createLinearGradient(0, y, 0, y + H); q.addColorStop(0, '#ffd293'); q.addColorStop(.6, '#ffb76c'); q.addColorStop(1, '#e98a48'); c.fillStyle = q; c.fillRect(x, y, W, H)
  c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip()
  glow(c, x + W * .3, y + H * .3, W * .6, [255, 246, 222], .7)
  for (const [a, b] of [[0, 1], [W, -1]]) { q = c.createLinearGradient(x + a, 0, x + a + b * W * .24, 0); q.addColorStop(0, 'rgba(150,62,38,.75)'); q.addColorStop(1, 'rgba(196,98,58,.42)'); c.fillStyle = q; c.beginPath(); c.moveTo(x + a, y); c.lineTo(x + a + b * W * .25, y); c.bezierCurveTo(x + a + b * W * .23, y + H * .4, x + a + b * W * .13, y + H * .6, x + a + b * W * .15, y + H); c.lineTo(x + a, y + H); c.fill() }
  // две кружки на подоконнике, пар
  for (const [mx, col, s] of [[.4, '#7d2b22', 1], [.59, '#7a56b4', .9]]) { const X = x + W * mx, k = W * .068 * s, Y = y + H; c.fillStyle = col; c.beginPath(); c.roundRect(X - k, Y - k * 2.300, k * 2, k * 2.300, [2, 2, k * .6, k * .6]); c.fill(); c.strokeStyle = col; c.lineWidth = k * .34; c.beginPath(); c.arc(X + (mx < .5 ? -k : k), Y - k * 1.2, k * .58, 0, 7); c.stroke(); c.lineCap = 'round'; for (let j = 0; j < 2; j++) { const p = (t * .22 + j * .5 + mx) % 1; c.strokeStyle = `rgba(255,250,238,${.75 * Math.sin(p * Math.PI)})`; c.lineWidth = 2.200; c.beginPath(); for (let i = 0; i <= 10; i++) { const yy = Y - k * 2.7 - p * k * 3 - i * k * .3, xx = X + (j - .5) * k * .7 + Math.sin(i * .6 + t * 1.6 + j * 2) * k * .24; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy) } c.stroke() } }
  c.restore()
  c.fillStyle = '#1a1f2e'; c.fillRect(x + W / 2 - 2.500, y, 5, H); c.fillRect(x, y + H * .36, W, 5); c.strokeStyle = '#1a1f2e'; c.lineWidth = 9; c.strokeRect(x - 2, y - 2, W + 4, H + 4)
  // гирлянда
  c.strokeStyle = '#141826'; c.lineWidth = 1.500; const at = (u) => [x - 12 + (W + 24) * u, y - 12 + Math.abs(Math.sin(u * Math.PI * 3)) * W * .1]
  c.beginPath(); for (let i = 0; i <= 60; i++) { const [a, b] = at(i / 60); i ? c.lineTo(a, b) : c.moveTo(a, b) } c.stroke()
  for (let i = 0; i < 16; i++) { const [a, b] = at((i + .5) / 16), k = .55 + .45 * Math.sin(t * 1.4 + i * 2.1), cl = i % 3 ? [255, 214, 150] : [240, 104, 78]; glow(c, a, b + 5, 13, cl, .7 * k); c.fillStyle = rgb(cl, .5 + .5 * k); c.beginPath(); c.ellipse(a, b + 4.500, 2.500, 3.800, 0, 0, 7); c.fill() }
  // снег на карнизе
  c.fillStyle = '#2a3042'; c.fillRect(x - 16, y + H + 6, W + 32, 9); c.fillStyle = '#eef2f8'; c.beginPath(); c.moveTo(x - 18, y + H + 7); c.bezierCurveTo(x, y + H - 7, x + W * .3, y + H + 2, x + W * .46, y + H - 3); c.bezierCurveTo(x + W * .7, y + H - 10, x + W * .9, y + H + 1, x + W + 18, y + H + 7); c.closePath(); c.fill()
}
