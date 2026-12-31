// Портрет в 2.5D: слои SVG с разной глубиной, причёска перетекает, взгляд прячется от пальца.
const eye = (x, s) => `<g class="ey" style="transform-origin:${x}px 236px"><g clip-path="url(#e${s})"><ellipse cx="${x}" cy="236" rx="21" ry="22.500" fill="#fffaf4"/><g class="ir"><circle cx="${x}" cy="237" r="17" fill="url(#iris)"/><circle cx="${x}" cy="238" r="8.500" fill="#120a09"/><circle cx="${x + 6}" cy="229.500" r="5.200" fill="#fff"/><circle cx="${x - 6}" cy="244.500" r="2.600" fill="#fff" opacity=".75"/></g><ellipse cx="${x}" cy="215" rx="25" ry="9" fill="#5a2a22" opacity=".2"/></g>
<path d="M${x - 22} 234C${x - 19} 217 ${x - 9} 212 ${x} 212S${x + 19} 217 ${x + 22} 234" fill="none" stroke="#1c1113" stroke-width="4.200" stroke-linecap="round"/><path d="M${x + s * 21} 230l${s * 7} -5M${x + s * 18} 222l${s * 6} -6.500" stroke="#1c1113" stroke-width="2.600" stroke-linecap="round"/><path d="M${x - 12} 258.500Q${x} 262 ${x + 12} 258.500" fill="none" stroke="#b9705c" stroke-width="1.600" stroke-linecap="round" opacity=".6"/></g>`
export const dollSVG = `<svg viewBox="0 0 400 520" role="img" aria-label="Портрет: каре, большие круглые глаза, фиолетовое пальто, серебряная заколка-снежинка, тёплый шарф">
<defs>
<linearGradient id="sk" x1="0" x2="1" y1="0" y2=".5"><stop stop-color="#e6b9a3"/><stop offset=".45" stop-color="#fbdcc4"/><stop offset="1" stop-color="#ffe6cd"/></linearGradient>
<radialGradient id="iris" cx=".5" cy=".72" r=".62"><stop stop-color="#8c5232"/><stop offset=".7" stop-color="#3b1e16"/><stop offset="1" stop-color="#1e0f0d"/></radialGradient>
<radialGradient id="bl"><stop stop-color="#f2705c" stop-opacity=".85"/><stop offset="1" stop-color="#f2705c" stop-opacity="0"/></radialGradient>
<radialGradient id="ha"><stop stop-color="#ffc07a" stop-opacity=".62"/><stop offset=".5" stop-color="#ffb56b" stop-opacity=".2"/><stop offset="1" stop-color="#ffb56b" stop-opacity="0"/></radialGradient>
<linearGradient id="ct" x1="0" x2="1"><stop stop-color="#54398a"/><stop offset=".5" stop-color="#8f6cc6"/><stop offset="1" stop-color="#b897e4"/></linearGradient>
<linearGradient id="sf" x1="0" x2="1" y2=".4"><stop stop-color="#d47f3a"/><stop offset=".6" stop-color="#ffb56b"/><stop offset="1" stop-color="#ffcf97"/></linearGradient>
<linearGradient id="fd" y2="1" x2="0"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mk"><rect width="400" height="520" fill="url(#fd)"/></mask>
<clipPath id="e-1"><ellipse cx="160" cy="236" rx="21" ry="22.500"/></clipPath><clipPath id="e1"><ellipse cx="240" cy="236" rx="21" ry="22.500"/></clipPath>
<clipPath id="fr"><path class="hf-c"/></clipPath>
</defs>
<circle cx="200" cy="240" r="236" fill="url(#ha)"/>
<g mask="url(#mk)">
<g class="l" data-d="-5"><path class="hb"/></g>
<g class="l" data-d="0"><path d="M36 540C40 440 96 400 158 384L242 384C304 400 360 440 364 540Z" fill="url(#ct)"/><path d="M158 392C142 430 150 480 176 540M242 392C258 430 250 480 224 540" fill="none" stroke="#3f2a6b" stroke-width="2.500" opacity=".55"/><path d="M172 300h56v90h-56z" fill="#e3b196"/><path d="M172 322Q200 352 228 322V344Q200 366 172 344Z" fill="#b97862" opacity=".4"/></g>
<g class="hd">
<g class="l" data-d="3"><path d="M112 214C110 148 152 120 200 120S290 148 288 214C290 250 288 280 268 302C250 320 224 328 200 328S150 320 132 302C112 280 110 250 112 214Z" fill="url(#sk)"/></g>
<g class="l" data-d="6"><ellipse class="bu" cx="142" cy="276" rx="30" ry="20" fill="url(#bl)"/><ellipse class="bu" cx="258" cy="276" rx="30" ry="20" fill="url(#bl)"/>
<path d="M140 197Q158 188 177 195M223 195Q242 188 260 197" fill="none" stroke="#2a1a1a" stroke-width="4" stroke-linecap="round" opacity=".8"/>${eye(160, -1)}${eye(240, 1)}</g>
<g class="l" data-d="9"><ellipse cx="200" cy="268" rx="13" ry="10" fill="url(#bl)" opacity=".62"/><path d="M194 272Q200 276 206 272" fill="none" stroke="#b56a55" stroke-width="2.600" stroke-linecap="round"/><path class="mo2" fill="none" stroke="#a8463f" stroke-width="3.600" stroke-linecap="round"/></g>
<g class="l" data-d="11"><path class="hf"/><g clip-path="url(#fr)"><path class="hl" d="M126 172C142 132 168 112 196 108M214 107C244 112 266 134 278 172M112 236C112 212 116 196 122 184M288 236C288 212 284 196 280 184" fill="none" stroke-width="7" stroke-linecap="round"/></g><g transform="translate(276 158) rotate(18) scale(1.25)" fill="none" stroke-linecap="round"><g stroke="#4b5068" stroke-width="4.600" opacity=".55" transform="translate(.8 1.400)"><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(0)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(60)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(120)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(180)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(240)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(300)"/></g><g stroke="#eef1f8" stroke-width="2.300"><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(0)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(60)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(120)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(180)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(240)"/><path d="M0 0V-13M0 -7.5l-4 -3.500M0 -7.5l4 -3.500" transform="rotate(300)"/></g></g></g>
</g>
<g class="l" data-d="4"><g transform="translate(-12 -26) scale(1.06)"><path d="M120 350C130 330 160 338 200 346C240 338 270 330 280 350C292 376 280 398 262 404C222 418 178 418 138 404C120 398 108 376 120 350Z" fill="url(#sf)"/><path d="M128 366C168 386 232 386 274 364M136 390C176 402 226 402 266 388" fill="none" stroke="#a9561f" stroke-width="2.600" stroke-linecap="round" opacity=".42"/><path d="M226 392C250 396 262 394 270 390L288 498C274 506 252 508 238 504Z" fill="url(#sf)"/><path d="M228 394Q250 404 270 391" fill="none" stroke="#8a4315" stroke-width="5" opacity=".28"/><path d="M246 412L256 500M262 408L274 498" stroke="#a9561f" stroke-width="2" opacity=".35"/></g></g>
</g></svg>`

// L: нижний край причёски, F: насколько закрыт лоб, c: цвет, h: блик
const LOOK = [{ L: 272, F: 1, c: [158, 34, 38], h: [240, 112, 92] }, { L: 412, F: .25, c: [44, 27, 26], h: [120, 78, 66] }, { L: 322, F: .55, c: [20, 18, 25], h: [92, 100, 128] }]
const hb = (L) => { const w = 106 + Math.min(16, Math.max(0, (L - 270) * .12)), r = 200 + w, l = 200 - w, k = Math.min(L, 330); return `M${l + 8} 216C${l - 4} 118 140 72 200 72S${r + 4} 118 ${r - 8} 216C${r + 2} ${k - 40} ${r + 4} ${L - 24} ${r - 4} ${L - 6}C${r - 24} ${L + 8} 232 ${L + 2} 200 ${L}C168 ${L + 2} ${l + 24} ${L + 8} ${l + 4} ${L - 6}C${l - 4} ${L - 24} ${l - 2} ${k - 40} ${l + 8} 216Z` }
const hf = (L, F) => { const e = Math.min(L, 330) - 6, y = 150 + 34 * F, m = 128 + 34 * F; return `M200 76C142 76 98 114 92 206C88 ${e - 60} 90 ${e - 16} 96 ${e}Q110 ${e + 7} 124 ${e - 4}C118 ${e - 50} 118 224 130 ${y + 22}C146 ${y + 10} 162 ${y + 4} 172 ${y - 8}C176 ${y + 2} 182 ${y + 4} 190 ${y - 2}C194 ${m} 198 ${m - 8} 200 ${m - 22}C202 ${m - 8} 206 ${m} 210 ${y - 2}C218 ${y + 4} 224 ${y + 2} 228 ${y - 8}C238 ${y + 4} 254 ${y + 10} 270 ${y + 22}C282 224 282 ${e - 50} 276 ${e - 4}Q290 ${e + 7} 304 ${e}C310 ${e - 16} 312 ${e - 60} 308 206C302 114 258 76 200 76Z` }

export function doll(box, T, S) {
  const q = (s) => [...box.querySelectorAll(s)], [B] = q('.hb'), [F] = q('.hf'), [FC] = q('.hf-c'), [H] = q('.hl'), [M] = q('.mo2'), [hd] = q('.hd'), ls = q('.l').map((e) => [e, +e.dataset.d]), ir = q('.ir'), ey = q('.ey'), bu = q('.bu'), hint = box.querySelector('.hint')
  const rgb = (c) => `rgb(${c.map((v) => v | 0)})`; let cur = structuredClone(LOOK[2]), to = LOOK[2], ax = 0, ay = 0, tx = 0, ty = 0, gx = 0, gy = 0, shy = 0, st = 0, until = 0, n = 0, bt = 2, drawn = false
  const bs = [...box.parentNode.querySelectorAll('.looks button')], tt = box.parentNode.querySelector('.lookt')
  bs.forEach((b, i) => b.onclick = () => { to = LOOK[i]; drawn = false; bs.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); tt.textContent = T.looks[i].t })
  const pt = (e, hit) => { const r = box.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .45) * 2; if (hit) { hint.textContent = T.touch[Math.min(n++, T.touch.length - 1)]; st = Math.min(1, .55 + n * .15) } until = performance.now() + 2600 }
  box.addEventListener('pointerdown', (e) => pt(e, true)); box.addEventListener('pointermove', (e) => pt(e, false))
  addEventListener('deviceorientation', (e) => { if (e.gamma == null || performance.now() < until) return; tx = Math.max(-1, Math.min(1, e.gamma / 28)); ty = Math.max(-1, Math.min(1, (e.beta - 48) / 32)) })
  S.doll = (t, dt) => {
    if (!S.vis.has(box)) return
    const held = performance.now() < until, k = Math.min(1, dt * 5); if (!held) st = Math.max(0, st - dt * .5)
    shy += (st - shy) * k; ax += ((held ? tx : tx * .5 + Math.sin(t * .5) * .3) - ax) * k; ay += ((held ? ty : ty * .5 + Math.sin(t * .37) * .15) - ay) * k
    const X = ax * (1 - shy) + (ax > 0 ? -1 : 1) * shy, Y = ay * (1 - shy) + .75 * shy; gx += (X - gx) * k * 1.4; gy += (Y - gy) * k * 1.4
    ls.forEach(([e, d]) => e.setAttribute('transform', `translate(${(gx * d).toFixed(2)} ${(gy * d * .6 + (d ? 0 : Math.sin(t * 1.3) * 1.2)).toFixed(2)})`))
    hd.setAttribute('transform', `rotate(${(gx * 1.6 + shy * Math.sign(gx || 1) * 3).toFixed(2)} 200 330)`)
    ir.forEach((e) => e.setAttribute('transform', `translate(${(gx * 5.5).toFixed(2)} ${(gy * 4).toFixed(2)})`))
    if (t > bt + .16) bt = t + 2 + Math.random() * 3; const bl = t > bt ? Math.abs((t - bt) / .08 - 1) : 1; ey.forEach((e) => e.style.transform = `scaleY(${Math.max(.07, bl * (1 - shy * .16))})`)
    bu.forEach((e) => e.setAttribute('opacity', (.5 + shy * .5).toFixed(2)))
    const w = 15 - shy * 5, c = 10 - shy * 1.5; M.setAttribute('d', `M${200 - w} 296Q200 ${296 + c} ${200 + w} ${296 - shy * 1.5}`)
    if (!drawn) { const m = Math.min(1, dt * 6); cur.L += (to.L - cur.L) * m; cur.F += (to.F - cur.F) * m; cur.c = cur.c.map((v, i) => v + (to.c[i] - v) * m); cur.h = cur.h.map((v, i) => v + (to.h[i] - v) * m); B.setAttribute('d', hb(cur.L)); B.setAttribute('fill', rgb(cur.c.map((v) => v * .72))); const f = hf(cur.L, cur.F); F.setAttribute('d', f); FC.setAttribute('d', f); F.setAttribute('fill', rgb(cur.c)); H.setAttribute('stroke', rgb(cur.h)); H.setAttribute('opacity', .42); drawn = Math.abs(cur.L - to.L) < .2 }
  }
}
