# Морозный узор на стекло и тихая музыка. Всё считается кодом, чужих файлов нет.
import numpy as np, os, subprocess, sys
from PIL import Image, ImageFilter, ImageDraw
rng = np.random.default_rng(811)
root = sys.argv[1]
pub = os.path.join(root, 'public')

# ---------- иней: ветвящиеся кристаллы от краёв + туман ----------
W, H = 720, 1440
im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
def branch(x, y, a, L, w, depth):
    n = max(3, int(L / 9)); bend = rng.normal(0, .035)
    for i in range(n):
        nx, ny = x + np.cos(a) * L / n, y + np.sin(a) * L / n
        k = 1 - i / n
        d.line([x, y, nx, ny], fill=int(120 + 110 * k), width=max(1, int(w * k + .6)))
        x, y = nx, ny; a += bend
        if depth and i:
            for s in (-1, 1):
                if rng.random() < .86:
                    branch(x, y, a + s * rng.uniform(.75, 1.05), L * .36 * k * rng.uniform(.6, 1.1), w * .55, depth - 1)
for _ in range(74):
    side = rng.integers(4); t = rng.random()
    x, y, a = [(t * W, -5, np.pi / 2), (t * W, H + 5, -np.pi / 2), (-5, t * H, 0), (W + 5, t * H, np.pi)][side]
    branch(x, y, a + rng.normal(0, .5), rng.uniform(110, 330), rng.uniform(1.5, 3.2), 2)
fern = np.asarray(im.filter(ImageFilter.GaussianBlur(.7)), float) / 255
glow = np.asarray(im.filter(ImageFilter.GaussianBlur(9)), float) / 255
def noise(o):
    a = np.zeros((H, W)); amp = 1; s = 0
    for k in range(o):
        n = 2 ** (k + 2)
        g = Image.fromarray((rng.random((n * 2, n)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC)
        a += np.asarray(g, float) / 255 * amp; s += amp; amp *= .55
    return a / s
yy, xx = np.mgrid[0:H, 0:W]
edge = np.maximum(np.abs(xx / W - .5) * 2, np.abs(yy / H - .5) * 2) ** 2.2
al = np.clip(.50 + .30 * edge + .22 * (noise(6) - .5) + fern * .5 + glow * .35 + rng.normal(0, .018, (H, W)), 0, .97)
lum = np.clip(.46 + .40 * fern + .25 * glow + .18 * (noise(5) - .5) + .08 * edge, 0, 1)
rgb = np.stack([lum * 178 + 22, lum * 200 + 26, lum * 222 + 32], -1)
Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8'), 'RGBA').save(os.path.join(pub, 'frost.webp'), quality=50, alpha_quality=45, method=6)

# ---------- музыка: мягкое пианино, 4 аккорда, 72 секунды ----------
SR = 44100; beat = 1.0; bars = 18; T = bars * 4 * beat; N = int(T * SR)
out = np.zeros((N + SR * 6, 2))
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def note(m, t, dur, v, pan=0.):
    n = int(dur * SR); x = np.arange(n) / SR; s = np.zeros(n)
    for h in range(1, 8):
        inh = h * np.sqrt(1 + .0004 * h * h)
        s += np.exp(-x * (1.0 + .55 * h) * (m / 60) ** 1.5) * np.sin(2 * np.pi * f(m) * inh * x + h) / h ** (2.1 - .35 * v)
    k = int(.012 * SR); s[:k] *= np.linspace(0, 1, k) ** 1.5
    s[-2000:] *= np.linspace(1, 0, 2000)
    i = max(0, int(t * SR)); s *= v
    out[i:i + n, 0] += s * (1 - pan); out[i:i + n, 1] += s * (1 + pan)
ch = [(41, [60, 65, 69, 72]), (40, [60, 64, 67, 72]), (38, [57, 62, 65, 69]), (46, [58, 62, 65, 70])]
mel = {2: [(0, 77), (2.5, 76)], 3: [(0, 74)], 4: [(1, 72), (3, 74)], 5: [(0, 76)], 6: [(0, 77), (2, 81)], 7: [(0, 79), (3, 77)], 8: [(0, 76), (2, 72)], 9: [(0, 74)],
       10: [(0, 81), (2.5, 79)], 11: [(0, 77), (2, 76)], 12: [(0, 77), (3, 74)], 13: [(0, 74), (2, 72)], 14: [(1, 72)], 15: [(0, 74), (2, 76)], 16: [(0, 77)]}
for b in range(bars):
    lo, c = ch[b % 4]; t = b * 4 * beat; g = min(1, .5 + b / 8) if b < 14 else max(.45, 1 - (b - 13) / 7)
    note(lo, t, 6, .55 * g, -.15); note(lo + 12, t + .03, 5, .28 * g, -.1)
    for i, j in enumerate([0, 1, 2, 3, 2, 1, 2, 1]):
        if b == bars - 1 and i > 3: break
        note(c[j], t + i * .5 + rng.normal(0, .012), 4.5, (.26 + .05 * (i % 4 == 0)) * g * rng.uniform(.85, 1.1), .12)
    for o, m in mel.get(b, []): note(m, t + o * beat + rng.normal(0, .015), 5, .42 * g, .22)
ir_n = int(3.2 * SR); e = np.exp(-np.arange(ir_n) / SR * 2.1)
wet = np.zeros_like(out)
for c in (0, 1):
    ir = rng.normal(0, 1, ir_n) * e; ir = np.convolve(ir, np.ones(14) / 14, 'same')
    M = 1 << int(np.ceil(np.log2(len(out) + ir_n)))
    wet[:, c] = np.fft.irfft(np.fft.rfft(out[:, c], M) * np.fft.rfft(ir, M), M)[:len(out)]
mix = out / np.abs(out).max() * .7 + wet / np.abs(wet).max() * .42
mix[:N][:SR * 6] += mix[N:N + SR * 6]; mix = mix[:N]          # хвост заворачиваем в начало: петля без шва
mix = mix / np.abs(mix).max() * .55
raw = (mix * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', os.path.join(pub, 'music.mp3')], input=raw, check=True)
print('ok', {n: os.path.getsize(os.path.join(pub, n)) for n in ('frost.webp', 'music.mp3')})
