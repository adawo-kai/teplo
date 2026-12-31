import { clamp, lerp, ss, mix, rgb, WARM, fit, glow, warmWindow, meet, house, scenes, crystal, HEART, rnd } from './draw.js'
import { dollSVG, doll } from './doll.js'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (s) => s.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const store = { get: (k) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } }

/* ---------- замок ---------- */
const sealed = fetch('data.json').then((r) => r.json())
const un = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const lat = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', y: 'ы', z: 'з' }
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[a-z]/g, (c) => lat[c] ?? '').replace(/[^а-я]/g, '')
const guess = async (v) => { for (const x of new Set([v, v.slice(0, 4), v.slice(-4)])) { try { return await open(x) } catch (e) { if (e.name !== 'OperationError') throw e } } throw new Error('no') }
async function open(ans) {
  const { s, i, d } = await sealed
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(ans), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: un(s), iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(i) }, key, un(d))))
}

/* ---------- звук ---------- */
const music = new Audio('music.mp3'); music.loop = true; music.preload = 'auto'; music.volume = .8
let sound = true, track = 'music.mp3'
const setSound = (v) => { sound = v; v ? music.play().catch(() => {}) : music.pause(); $('#snd').setAttribute('aria-pressed', v); $('#snd').setAttribute('aria-label', v ? 'Выключить музыку' : 'Включить музыку') }
$('#snd').onclick = () => setSound(!sound)
document.addEventListener('visibilitychange', () => { document.hidden ? music.pause() : sound && D && music.play().catch(() => {}) })
const play = (src) => { if (src === track) return; track = src; music.src = src; music.loop = src === 'music.mp3'; sound && music.play().catch(() => {}) }

/* ---------- стекло ---------- */
const gate = $('#gate'), frost = $('#frost'), fimg = new Image(); let fc, fw, fh, last, wiped = 0
const brush = document.createElement('canvas'); brush.width = brush.height = 128
{ const c = brush.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.55, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) }
function layFrost() { if (!gate.isConnected || !fimg.naturalWidth) return; [fc, fw, fh] = fit(frost, 1.5); fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, fw, fh); const k = Math.max(fw / fimg.width, fh / fimg.height); fc.drawImage(fimg, (fw - fimg.width * k) / 2, (fh - fimg.height * k) / 2, fimg.width * k, fimg.height * k); fc.globalCompositeOperation = 'destination-out' }
fimg.onload = layFrost; fimg.onerror = () => { if (!fimg.dataset.r) { fimg.dataset.r = 1; fimg.src = 'frost.webp?2' } }; fimg.src = 'frost.webp'
const wipe = (x, y, r) => fc?.drawImage(brush, x - r, y - r, r * 2, r * 2)
frost.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; wipe(...last, 34); document.activeElement?.blur() })
frost.addEventListener('pointermove', (e) => { if (!last) return; const [x, y] = last, n = Math.ceil(Math.hypot(e.clientX - x, e.clientY - y) / 7); for (let i = 1; i <= n; i++) wipe(lerp(x, e.clientX, i / n), lerp(y, e.clientY, i / n), 34); last = [e.clientX, e.clientY] })
addEventListener('pointerup', () => last = null); addEventListener('pointercancel', () => last = null)
function thaw() {
  gate.classList.add('go'); const t0 = performance.now(), R = rnd(4), pts = Array.from({ length: 16 }, () => [R() * fw, R() * fh, R() * .35])
  const run = (n) => { const p = (n - t0) / (calm ? 300 : 2100); for (const [x, y, d] of pts) { const k = clamp((p - d) / .6); k > 0 && wipe(x, y, k * fh * .42) } wipe(fw / 2, fh / 2, ss(0, .8, p) * fh * .8); frost.style.opacity = 1 - ss(.6, 1, p); p < 1 ? requestAnimationFrame(run) : gate.remove() }
  requestAnimationFrame(run)
}
const no = ['Нет. Он сейчас обиделся.', 'Тоже нет. Подсказка: он подошёл к тебе первым.', 'Подсказка: четыре буквы, и он ждёт твоего ответа.']
let miss = 0, busy = false
$('#ask').addEventListener('submit', async (e) => {
  e.preventDefault(); if (busy) return
  const v = norm($('#who').value); if (!v) { $('#say').textContent = 'Напиши имя. Ты его точно знаешь.'; return }
  busy = true; music.play().catch(() => {})
  try {
    if (!crypto.subtle) throw new Error('tls')
    D = await guess(v)
  } catch (err) {
    music.pause(); busy = false
    const net = err instanceof TypeError || err.message === 'tls'
    $('#say').textContent = net ? 'Связь пропала. Обнови страницу и попробуй ещё раз.' : no[Math.min(miss++, 2)]
    if (!net) { $('#ask').classList.remove('no'); void $('#ask').offsetWidth; $('#ask').classList.add('no') }
    return
  }
  $('#who').blur(); await document.fonts.ready; build(); scrollTo(0, 0); $('#hud').hidden = false; thaw()
  setTimeout(() => { document.body.classList.remove('locked'); $('.hero').classList.add('on'); measure() }, calm ? 0 : 900)
})

/* ---------- страница ---------- */
let D = null, anchors = [], S = {}, VH = innerHeight, held = 0
const rich = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>')
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c
const days = () => { const [y, m, d] = D.start.split('-').map(Number), n = new Date(); return Math.max(1, Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(y, m - 1, d)) / 864e5)) }
function build() {
  const n = days(), d = D
  document.title = d.hero.title.join(' ')
  $('#main').innerHTML = `
<section class="hero in" data-t="-9"><canvas class="win" aria-hidden="true"></canvas><p class="to">${esc(d.hero.to)}</p><h1 style="--i:1">${d.hero.title.map((x) => `<span>${x}</span>`).join('')}</h1><p class="sub" style="--i:3">${esc(d.hero.sub)}</p><div class="ln" style="--i:4" aria-hidden="true"></div></section>
<section class="meet" data-t="-8"><div class="stage"><canvas aria-hidden="true"></canvas>${d.meet.map((m) => `<p class="cap w ${m.k}">${m.h ? `<small>${esc(m.h)}</small>` : ''}${m.k === 'him' || m.k === 'her' ? '— ' : ''}${esc(m.t)}</p>`).join('')}</div></section>
<section class="days" data-t="3"><div class="stage"><canvas aria-hidden="true"></canvas><div class="top"><p class="q">${esc(d.days.before)}</p><div class="num"><b>0</b><svg viewBox="0 0 200 100" fill="none" aria-hidden="true"><path pathLength="1" stroke="#ffb56b" stroke-width="5" stroke-linecap="round" stroke-dasharray="1" d="M100 50C84 26 66 14 46 14 24 14 10 30 10 50s14 36 36 36c20 0 38-12 54-36s34-36 54-36c22 0 36 16 36 36s-14 36-36 36c-20 0-38-12-54-36"/></svg></div><p class="unit"></p></div><p class="note">${esc(d.days.note)}</p></div></section>
<section class="moments" data-t="11"><div class="rail" tabindex="0" aria-label="Наши моменты">${d.moments.map((m) => `<article class="mo"><canvas data-s="${m.id}" role="img" aria-label="${esc(m.h)}"></canvas><h3>${esc(m.h)}</h3><p>${esc(m.t)}</p></article>`).join('')}</div></section>
<section class="girl" data-t="18"><h2 class="rv">${esc(d.her.h)}</h2><div class="doll">${dollSVG}<p class="hint">${esc(d.her.hint)}</p></div><div class="looks">${d.her.looks.map((l, i) => `<button type="button" aria-pressed="${i === 2}">${esc(l.b)}</button>`).join('')}</div><p class="lookt" aria-live="polite">${esc(d.her.looks[2].t)}</p><p class="scarf rv">${esc(d.her.scarf)}</p></section>
<section class="reasons" data-t="25"><canvas aria-hidden="true"></canvas><div class="mid"><p class="n"></p><div class="r" aria-live="polite"><div class="start"><h2>${esc(d.reasons_ui.h)}</h2><p>${esc(d.reasons_ui.p)}</p></div></div></div><div class="bar"><button type="button" class="pill nx">${esc(d.reasons_ui.next)}</button><button type="button" class="pill g al">${esc(d.reasons_ui.all)}</button></div></section>
<section class="song" data-t="30"><h2 class="rv">${esc(d.song.h)}</h2><p class="for">${esc(d.song.for)}</p>${d.song.verses.map((v) => `<div class="vs${v.c ? ' c' : ''}">${v.l.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`).join('')}<h2 class="fin rv">${esc(d.song.end)}</h2></section>
<section class="plans" data-t="34"><h2 class="w rv">${esc(d.plans.h)}</h2><p>${esc(d.plans.p)}</p>${d.plans.list.map((t) => `<button type="button" class="tk" aria-pressed="false"><span class="a"><h3>${esc(t.h)}</h3><dl><dt>${esc(t.a)}</dt><dd>${esc(t.b)}</dd><dt>${esc(t.c)}</dt><dd>${esc(t.d)}</dd></dl></span><span class="b"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 28C6 20 3 15 3 10.500a6.500 6.500 0 0 1 13-2 6.500 6.500 0 0 1 13 2C29 15 26 20 16 28z"/></svg><i>${esc(d.plans.yes)}</i></span></button>`).join('')}</section>
<section class="end" data-t="35.5"><p class="cd"></p><button type="button" class="hold" aria-label="${esc(d.end.hold)}"><canvas></canvas></button><p class="tip" role="status">${esc(d.end.hold)}</p>
<div class="after" hidden><h2 class="w">${esc(d.end.ny)}</h2><div class="let">${d.end.letter.map((x) => `<p class="rv">${esc(x)}</p>`).join('')}</div><button type="button" class="love"><span>${esc(d.end.say[0][0])}</span><small>${esc(d.end.say[0][1])}</small></button><p class="sign">${esc(d.end.sign)}</p><button type="button" class="pill fw">${esc(d.end.more)}</button></div></section>
<dialog aria-label="${esc(d.reasons_ui.h)}"><div class="hd"><h2>${esc(d.reasons_ui.h)}</h2><button type="button" class="pill g cl">${esc(d.reasons_ui.close)}</button></div><ol>${d.reasons.map((r, i) => `<li><span>${i + 1}</span><p>${rich(r)}</p></li>`).join('')}</ol></dialog>`
  S = { hero: $('.hero'), meet: $('.meet'), days: $('.days'), caps: $$('.cap'), n, vis: new Set() }
  const io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? S.vis.add(e.target) : S.vis.delete(e.target) }), { rootMargin: '10% 0px' })
  $$('.hero,.meet,.days,.mo canvas,.doll,.reasons,.end .hold,.song').forEach((x) => io.observe(x))
  const rv = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('on'), rv.unobserve(e.target))), { threshold: .25 }); $$('.rv').forEach((x) => rv.observe(x))
  const li = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle('lit', e.isIntersecting); e.target.classList.toggle('was', !e.isIntersecting && e.boundingClientRect.top < VH * .4) }), { rootMargin: '-34% 0px -44%' }); $$('.vs p').forEach((x) => li.observe(x))
  doll($('.doll'), D.her, S); bowling(); reasons(); $$('.tk').forEach((b) => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); finale()
}
function measure() { VH = innerHeight; if (!D) return; anchors = $$('[data-t]').map((s) => [s.getBoundingClientRect().top + scrollY, +s.dataset.t]) }
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw || !D) { lw = innerWidth; layFrost() } measure() }); setInterval(measure, 1500)

const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - VH)) }
const CUT = [.0, .12, .26, .39, .57, .67, .75, .83, 1.2]
function caps(p) { S.caps.forEach((c, i) => { const a = CUT[i], b = CUT[i + 1], o = (i ? ss(a, a + .028, p) : 1) * (1 - ss(b - .028, b, p)); c.style.opacity = o; c.style.transform = `translateY(${(1 - ss(a, a + .035, p)) * (i ? 22 : 0) - ss(b - .028, b, p) * 18}px)`; c.style.visibility = o > .01 ? 'visible' : 'hidden' }) }
let dshow = -1
function dayText(p) {
  const v = Math.round(S.n * clamp(p / .56)), inf = p > .66, b = $('.days b')
  if (v !== dshow) { dshow = v; b.textContent = v }
  $('.days .q').textContent = inf ? D.days.after : D.days.before; $('.days .unit').textContent = inf ? D.days.end : plural(v, 'день', 'дня', 'дней')
  b.style.opacity = 1 - ss(.6, .67, p); b.style.filter = `blur(${ss(.6, .67, p) * 14}px)`; $('.days path').style.strokeDashoffset = 1 - ss(.66, .88, p); $('.days svg').style.opacity = ss(.655, .68, p)
  $('.days .note').style.opacity = ss(.3, .4, p)
}

/* ---------- боулинг ---------- */
const bst = { n: 0, t0: 0, say: '', t1: 0 }
function bowling() { const cv = $('canvas[data-s=bowl]'); cv.style.cursor = 'pointer'; cv.onclick = () => { if (bst.t0 && now - bst.t0 < 2.4) return; bst.n = bst.n % 3 + 1; bst.t0 = now; bst.say = ''; setTimeout(() => { bst.say = D.bowl[bst.n - 1]; bst.t1 = now }, 1700); setTimeout(() => { if (now - bst.t0 > 3.6) { bst.t0 = 0; bst.say = '' } }, 4200) } }

/* ---------- сто причин ---------- */
const cr = {}
function reasons() {
  const sec = $('.reasons'), box = $('.reasons .r'), num = $('.reasons .n'), R = rnd(100); let lock = false
  cr.cv = $('canvas', sec); cr.sp = ['#ffffff', '#c9a8ff', '#dfe4ee', '#b48cf2', '#ffffff'].map((c, s) => crystal((s + 1) * 7, 128, c)); cr.got = clamp(+store.get('teplo') || 0, 0, 100)
  cr.f = Array.from({ length: 15 }, (_, i) => ({ x: R(), y: R(), s: 26 + R() * 34, v: .018 + R() * .022, a: R() * 6, k: i % 5, o: .5 + R() * .5 })); cr.fly = []
  const take = (px, py) => {
    if (lock || !S.vis.has(sec)) return; lock = true
    const w = cr.w, h = cr.h; let b = cr.f[0], bd = 1e9; for (const f of cr.f) { if (f.y < .08 || f.y > .92) continue; const q = px === undefined ? Math.abs(f.y - .5) * 400 : Math.hypot(f.x * w - px, f.y * h - py); if (q < bd) bd = q, b = f }
    if (cr.got >= 100) cr.got = 0
    const i = cr.got++; store.set('teplo', cr.got)
    cr.fly.push({ x: b.x * w, y: b.y * h, i, t: now, k: b.k, s: b.s }); b.y = -.12; b.x = Math.random()
    box.classList.add('out'); navigator.vibrate?.(8)
    setTimeout(() => { const t = D.reasons[i]; box.innerHTML = rich(t); box.classList.toggle('xl', t.length < 18); num.textContent = i === 99 ? D.reasons_ui.done : i + 1; box.classList.remove('out') }, 300); setTimeout(() => lock = false, 480)
  }
  let dn = null
  sec.addEventListener('pointerdown', (e) => dn = [e.clientX, e.clientY]); sec.addEventListener('pointerup', (e) => { if (!dn || e.target.closest('button') || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 12) return; const r = sec.getBoundingClientRect(); take(e.clientX - r.left, e.clientY - r.top) })
  $('.nx', sec).onclick = () => take(); const dg = $('dialog'); $('.al', sec).onclick = () => { dg.showModal(); document.body.style.overflow = 'hidden' }; $('.cl').onclick = () => dg.close(); dg.onclose = () => document.body.style.overflow = ''
}
function drawReasons(t, dt) {
  const [c, w, h] = fit(cr.cv); cr.w = w; cr.h = h; c.clearRect(0, 0, w, h)
  const hx = w / 2, hy = 124, hs = 56, P = (i) => [hx + HEART[i][0] * hs, hy + HEART[i][1] * hs]
  for (let i = 0; i < 100; i++) { const [x, y] = P(i), on = i < cr.got && !cr.fly.some((f) => f.i === i); c.fillStyle = on ? '#ffb56b' : 'rgba(255,240,225,.22)'; c.beginPath(); c.arc(x, y, on ? 2.9 + .35 * Math.sin(t * 2 + i) : 1.9, 0, 7); c.fill() }
  if (cr.got) glow(c, hx, hy, 40 + cr.got * .9, WARM, .1 + cr.got * .0025)
  for (const f of cr.f) { f.y += f.v * dt * (calm ? .4 : 1); if (f.y > 1.08) { f.y = -.1; f.x = Math.random() } const x = (f.x + Math.sin(t * .5 + f.a) * .025) * w, y = f.y * h; c.save(); c.translate(x, y); c.rotate(t * .22 + f.a); c.globalAlpha = f.o * .8 * ss(.17, .3, f.y) * (1 - .72 * ss(.24, .0, Math.abs(f.y - .53)) * ss(.42, .1, Math.abs(f.x - .5))); c.drawImage(cr.sp[f.k], -f.s / 2, -f.s / 2, f.s, f.s); c.restore() }
  cr.fly = cr.fly.filter((f) => { const p = clamp((t - f.t) / .95), e = ss(0, 1, p), [X, Y] = P(f.i), x = lerp(f.x, X, e), y = lerp(f.y, Y, e) - Math.sin(e * Math.PI) * 30; glow(c, x, y, 46 * (1 - p) + 14, WARM, .9); c.save(); c.translate(x, y); c.rotate(p * 5); c.globalAlpha = 1 - ss(.2, .7, p); const s = f.s * (1 + .3 * ss(0, .2, p)) * (1 - p * .7); c.drawImage(cr.sp[f.k], -s / 2, -s / 2, s, s); c.restore(); return p < 1 })
}

/* ---------- финал ---------- */
const fin = { on: false, k: 0, done: false }, sparks = []
function finale() {
  const b = $('.hold'), tip = $('.tip'); fin.cv = $('canvas', b)
  const dn = (e) => { if (fin.done) return; e.preventDefault(); fin.on = true; tip.textContent = D.end.keep; try { b.setPointerCapture(e.pointerId) } catch {} }, up = () => { if (fin.done) return; fin.on = false; tip.textContent = D.end.hold }
  b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault())
  b.addEventListener('keydown', (e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && dn(e)); b.addEventListener('keyup', up)
  $('.fw').onclick = () => salute(6)
  const lv = $('.love'); let si = 0; lv.onclick = () => { si = (si + 1) % D.end.say.length; lv.classList.add('sw'); setTimeout(() => { $('span', lv).textContent = D.end.say[si][0]; $('small', lv).textContent = D.end.say[si][1]; if (si === 2) salute(3); lv.classList.remove('sw') }, 250) }
  const ny = new Date(2027, 0, 1).getTime(), cd = $('.cd'), tick = () => { const s = Math.ceil((ny - Date.now()) / 1000); if (s <= 0) { cd.textContent = ''; return } const p = (x) => String(x).padStart(2, '0'); cd.innerHTML = `${esc(D.end.wait)}<b>${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}</b>`; setTimeout(tick, 1000 - Date.now() % 1000) }; tick()
}
function finish() {
  fin.done = true; held = 1; $('.tip').textContent = ''; navigator.vibrate?.([20, 60, 40]); $('.after').hidden = false; salute(9)
  setTimeout(() => $('.after').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 1500)
}
function drawHold(t, dt) {
  if (!fin.done) { fin.k = clamp(fin.k + (fin.on ? dt / 3.2 : -dt / 2)); held = fin.k; if (fin.k >= 1) finish() }
  const [c, w, h] = fit(fin.cv); c.clearRect(0, 0, w, h); const k = fin.k, bt = Math.pow(Math.max(0, Math.sin(t * lerp(2.2, 5, k))), 8) * .05, R = w * .36 * (1 + bt)
  glow(c, w / 2, h / 2, w * .5, WARM, .1 + .55 * k)
  HEART.forEach(([x, y], i) => { const on = clamp(k * 110 - i), sh = fin.on ? Math.sin(t * 40 + i) * .6 * k : 0, col = mix([222, 232, 246], [255, 178, 98], on), r = 4.3 + 2.200 * on + .5 * Math.sin(t * 1.7 + i * 1.3); c.fillStyle = rgb(col, .55 + .45 * on); c.beginPath(); c.arc(w / 2 + x * R + sh, h / 2 + y * R, r * w / 360, 0, 7); c.fill() })
}
function salute(n) { for (let i = 0; i < n; i++) setTimeout(() => { const x = innerWidth * (.14 + Math.random() * .72), y = innerHeight * (.12 + Math.random() * .36); sparks.push({ up: 1, x: x + (Math.random() - .5) * 60, y: innerHeight, tx: x, ty: y, t: 0, sx: 0 }) }, i * 420) }
function boom(x, y) {
  const heart = Math.random() < .4, pal = [[255, 181, 107], [255, 226, 180], [240, 110, 84], [255, 246, 232]], col = pal[Math.random() * 4 | 0], n = calm ? 30 : 110, S0 = 270 + Math.random() * 150
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; let vx, vy; if (heart) { vx = 16 * Math.sin(a) ** 3 / 16 * S0; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * S0 } else { const q = S0 * (.45 + Math.random() * .75); vx = Math.cos(a) * q; vy = Math.sin(a) * q } sparks.push({ x, y, vx, vy, l: 1, d: .36 + Math.random() * .24, col }) }
}
function drawSparks(c, dt) {
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'
  for (let i = sparks.length; i--;) {
    const s = sparks[i]
    if (s.up) { s.t += dt / .9; const e = 1 - (1 - Math.min(1, s.t)) ** 2, x = lerp(s.x, s.tx, e), y = lerp(s.y, s.ty, e); glow(c, x, y, 16, [255, 220, 170], .9); if (s.t >= 1) { sparks.splice(i, 1); boom(s.tx, s.ty); glow(c, s.tx, s.ty, 200, WARM, .5) } continue }
    const f = Math.exp(-1.9 * dt); s.vx *= f; s.vy = s.vy * f + 62 * dt; const ox = s.x, oy = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt * s.d; if (s.l <= 0) { sparks.splice(i, 1); continue }
    c.strokeStyle = rgb(s.col, s.l * s.l * (.75 + .25 * Math.sin(s.l * 60))); c.lineWidth = 1.1 + 2 * s.l; c.beginPath(); c.moveTo(ox - s.vx * .06, oy - s.vy * .06); c.lineTo(s.x, s.y); c.stroke()
  }
  c.globalCompositeOperation = 'source-over'
}

/* ---------- небо, снег, цикл ---------- */
const skyC = $('#sky'), frC = $('#front'), R0 = rnd(2027)
const sn = Array.from({ length: 84 }, () => ({ x: R0(), y: R0(), r: .7 + R0() * 1.9, v: .02 + R0() * .045, a: R0() * 6 })), big = Array.from({ length: 9 }, () => ({ x: R0(), y: R0(), r: 7 + R0() * 11, v: .06 + R0() * .06, a: R0() * 6 }))
const bok = Array.from({ length: 30 }, () => ({ x: R0(), y: .22 + R0() * .7, r: 12 + R0() * 40, w: R0() > .3, a: .1 + R0() * .3, p: R0() * 6 }))
const blob = document.createElement('canvas'); blob.width = blob.height = 64; { const c = blob.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.4, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) }
const C0 = [[7, 11, 20], [15, 25, 43], [38, 54, 80]], C1 = [[33, 15, 18], [74, 31, 27], [156, 82, 48]]
let now = 0, pt = 0, temp = -9, bokA = 1, tshow = '', warm = 0, snowK = 1
function frame(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - pt || .016); pt = t; now = t
  const y = scrollY; let T = -9
  if (anchors.length) { for (let i = 0; i < anchors.length; i++) { const [a, v] = anchors[i], n = anchors[i + 1]; if (y >= a) T = n ? lerp(v, n[1], clamp((y - a) / (n[0] - a))) : v } T = lerp(T, 36.6, held) }
  temp += (T - temp) * Math.min(1, dt * 7); warm = ss(-4, 34, temp)
  if (D) { const s = temp > 36.5 ? '36,6°' : Math.round(temp).toString().replace('-', '−') + '°'; if (s !== tshow) $('#temp').textContent = tshow = s }
  let [c, w, h] = fit(skyC, 1.5); const g = c.createLinearGradient(0, 0, 0, h); C0.forEach((a, i) => g.addColorStop([0, .5, 1][i], rgb(mix(a, C1[i], warm)))); c.fillStyle = g; c.fillRect(0, 0, w, h)
  bokA += ((D ? 0 : 1) - bokA) * Math.min(1, dt * 1.3)
  if (bokA > .01) for (const b of bok) { c.fillStyle = rgb(b.w ? WARM : [140, 175, 215], b.a * bokA * (.8 + .2 * Math.sin(t + b.p))); c.beginPath(); c.arc(b.x * w, b.y * h, b.r, 0, 7); c.fill() }
  if (D) glow(c, w * .5, h * 1.05, h * .7, WARM, .1 + .22 * warm)
  const inMeet = S.vis?.has(S.meet) && S.meet.getBoundingClientRect().top < VH * .5, song = $('.song'), sr = song?.getBoundingClientRect()
  snowK += ((inMeet ? .12 : 1) - snowK) * dt * 2
  const col = mix([255, 255, 255], [255, 222, 180], warm); c.fillStyle = rgb(col)
  for (const f of sn) { f.y += f.v * dt * (calm ? .3 : 1.3); if (f.y > 1.02) { f.y = -.02; f.x = R0() } c.globalAlpha = (.25 + f.r * .26) * snowK; c.beginPath(); c.arc((f.x + Math.sin(t * .6 + f.a) * .02) * w, f.y * h, f.r, 0, 7); c.fill() } c.globalAlpha = 1
  if (sparks.length) drawSparks(c, dt)
  ;[c, w, h] = fit(frC, 1); c.clearRect(0, 0, w, h)
  if (D && !calm) for (const f of big) { f.y += f.v * dt * 1.4; if (f.y > 1.05) { f.y = -.05; f.x = R0() } c.globalAlpha = .26 * snowK * (1 - warm * .5); c.drawImage(blob, (f.x + Math.sin(t * .5 + f.a) * .05) * w - f.r, f.y * h - f.r, f.r * 2, f.r * 2) }
  if (D && S.vis) {
    document.documentElement.style.setProperty('--top', rgb(mix(C0[0], C1[0], warm)))
    if (S.vis.has(S.hero)) warmWindow($('.win'), t, $('.hero .to').offsetTop)
    if (S.vis.has(S.meet)) { const p = prog(S.meet); meet($('canvas', S.meet), p, t); caps(p) }
    if (S.vis.has(S.days)) { const p = prog(S.days); house($('canvas', S.days), clamp(p / .56), S.n, t); dayText(p) }
    for (const e of S.vis) if (e.dataset?.s) { const r = e.getBoundingClientRect(); if (r.right < -20 || r.left > innerWidth + 20) continue; const [c, w, h] = fit(e); scenes[e.dataset.s](c, w, h, t, bst) }
    if (cr.cv && S.vis.has(cr.cv.parentNode)) drawReasons(t, dt)
    if (fin.cv && S.vis.has(fin.cv.parentNode)) drawHold(t, dt)
    S.doll?.(t, dt)
    if (D.song.file && sr) play(sr.top < VH * .5 && sr.bottom > VH * .3 ? 'song.mp3' : 'music.mp3')
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
