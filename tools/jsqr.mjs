import jsQR from 'jsqr'; import { chromium } from 'playwright-core'; import fs from 'node:fs'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' }), p = await b.newPage(), src = 'data:image/png;base64,' + fs.readFileSync(process.argv[2]).toString('base64')
for (const s of [1000, 700, 450, 320]) { const d = await p.evaluate(async ([src, s]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.drawImage(i, 0, 0, s, s); return [...x.getImageData(0, 0, s, s).data] }, [src, s]); console.log('jsQR', s, jsQR(Uint8ClampedArray.from(d), s, s)?.data ?? 'не прочитан') }
await b.close()
