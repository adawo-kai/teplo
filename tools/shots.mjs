// node tools/shots.mjs [адрес] — проходит сайт как телефон, снимки в shots/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium, webkit } from 'playwright-core'
const root = path.resolve(import.meta.dirname, '../public'), out = path.resolve(import.meta.dirname, '../shots'); fs.mkdirSync(out, { recursive: true })
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' }
let url = process.argv[2], s; const only = process.argv[3]
if (!url || url === '-') { s = http.createServer((q, a) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/') p = root + '/index.html'; fs.readFile(p, (e, d) => { if (e) { a.writeHead(404); return a.end() } a.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); a.end(d) }) }); await new Promise((r) => s.listen(0, '127.0.0.1', r)); url = `http://127.0.0.1:${s.address().port}/` }
const PART = process.env.PART || 'abcd', on = (k) => PART.includes(k), wk = process.env.WK
const b = wk ? await webkit.launch() : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] })
const [w, h] = (process.env.VP || '390x780').split('x').map(Number), x = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await x.newPage(), er = []
p.on('pageerror', (e) => er.push(e.stack.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && er.push(m.text())); p.on('response', (r) => r.status() > 399 && er.push(r.status() + ' ' + r.url()))
const shot = async (n) => (!only || new RegExp(only).test(n)) && p.screenshot({ path: `${out}/${process.env.PRE || ''}${n}.jpg`, type: 'jpeg', quality: 80 }), W = (ms) => p.waitForTimeout(ms), log = (k, v) => console.log(k.padEnd(26), v)
await p.goto(url, { waitUntil: 'networkidle' }); await W(500); await shot('01-gate')
await p.fill('#who', 'Дима'); await p.tap('#ask button'); await W(700); log('чужое имя', await p.textContent('#say')); await shot('02-no')
const ans = process.env.ANS || ' ' + fs.readFileSync(path.resolve(import.meta.dirname, '../private/answer.txt'), 'utf8').trim().toUpperCase() + ' '
await p.fill('#who', ans); await p.tap('#ask button'); await W(1000); await shot('03-thaw'); await W(2600); await shot('04-hero')
log('вход убран', await p.$('#gate') === null)
const go = async (sel, k, n, ms = 900) => { await p.evaluate(([s, k]) => { const e = document.querySelector(s), t = e.getBoundingClientRect().top + scrollY; scrollTo(0, k < 0 ? t + k * -1 : t + k * (e.offsetHeight - innerHeight)) }, [sel, k]); await W(ms); await shot(n) }
let i = 0
if (on('a')) { for (const k of [.06, .2, .33, .48, .62, .71, .79, .93]) await go('.meet', k, `05-meet${++i}`, 700)
await go('.days', .3, '06-days1'); await go('.days', .95, '06-days2') }
if (on('b')) { for (i = 0; i < 5; i++) { await p.evaluate((i) => { const m = document.querySelectorAll('.mo')[i]; document.querySelector('.rail').scrollTo({ left: m.offsetLeft - (innerWidth - m.offsetWidth) / 2, behavior: 'instant' }); m.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }) }, i); await W(800); if (i === 1) { await p.tap('canvas[data-s=bowl]'); await W(900) } await shot(`07-mo${i + 1}`) }
await go('.girl', 0, '08-girl', 1500); for (i = 0; i < 2; i++) { await p.tap(`.looks button:nth-child(${i + 1})`); await W(1300); await shot(`08-look${i + 1}`) } await p.tap('.looks button:nth-child(3)'); await W(900); await p.tap('.doll', { position: { x: 280, y: 220 } }); await W(700); await shot('08-shy') }
if (on('c')) { await go('.reasons', 0, '09-r0'); await p.touchscreen.tap(w * .3, h * .7); await W(1500); await shot('09-r1'); for (i = 0; i < 4; i++) { await p.tap('.nx'); await W(560) } await W(900); await shot('09-r5'); for (i = 0; i < 40; i++) { await p.tap('.nx'); await W(500) } await W(900); await shot('09-r45'); log('поймано', await p.evaluate(() => localStorage.teplo))
await p.tap('.al'); await W(500); await shot('09-all'); await p.tap('.cl') }
if (on('d')) { await go('.song', -1, '10-song0'); await go('.song', .14, '10-song1'); await go('.song', .5, '10-song2'); await go('.song', 1, '10-song3', 1500)
await go('.plans', 0, '11-plans', 1400); await p.tap('.tk'); await W(900); await shot('11-plans2')
await go('.end', 0, '12-end'); const bb = await (await p.$('.hold')).boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await W(1900); await shot('12-hold'); await W(1900); await p.mouse.up(); await W(300); await shot('12-boom'); await W(3000); await shot('13-ny'); log('температура', await p.textContent('#temp'))
await p.evaluate(() => document.querySelector('.let').scrollIntoView({ block: 'center', behavior: 'instant' })); await W(1400); await shot('13-letter'); await p.evaluate(() => document.querySelector('.love').scrollIntoView({ block: 'center', behavior: 'instant' })); await W(700); await shot('14-love'); await p.tap('.love'); await W(600); log('по-нашему', await p.textContent('.love span')); await p.tap('.love'); await W(900); log('ответ', await p.textContent('.love')); await shot('14-bok'); await p.evaluate(() => scrollTo(0, 1e6)); await p.tap('.fw'); await W(2600); await shot('15-last') }
log('горизонтальный сдвиг', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); log('fps (1 c)', await p.evaluate(() => new Promise((r) => { let n = 0, t = performance.now(); const f = () => { n++; performance.now() - t > 1000 ? r(n) : requestAnimationFrame(f) }; f() }))); log('ошибки', er.length ? [...new Set(er)].slice(0, 6) : 'нет')
await b.close(); s?.close()
