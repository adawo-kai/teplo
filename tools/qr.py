# QR в форме сердца: настоящий код повёрнут на 45°, две верхние дуги — узор. python tools/qr.py адрес папка
import sys, os, math, random, numpy as np, qrcode, cv2, zxingcpp
from PIL import Image, ImageDraw, ImageFilter
url, out = sys.argv[1], sys.argv[2]
INK, BG = (150, 22, 38), (255, 247, 236)
q = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_Q, border=0); q.add_data(url); q.make(fit=True)
M = q.get_matrix(); n = len(M); SS = 3; S = 1800
def heart(gap, fr=1., mr=.3, dens=.56, lobe=INK, seed=8):
    rnd = random.Random(seed); im = Image.new('RGB', (S * SS, S * SS), BG); d = ImageDraw.Draw(im)
    u = S * SS * .80 / (n * math.sqrt(2) * 1.207); c45 = math.sqrt(.5); cx = S * SS / 2; top = S * SS * .5 - n * u * c45 * .895
    P = lambda x, y: (cx + (x - y) * c45 * u, top + (x + y) * c45 * u)
    def sq(x, y, w, col, r=.0):
        if r: # скруглённый квадрат: четыре круга и два прямоугольника
            for a in (x + r, x + w - r):
                for b in (y + r, y + w - r): X, Y = P(a, b); d.ellipse([X - r * u, Y - r * u, X + r * u, Y + r * u], fill=col)
            d.polygon([P(x + r, y), P(x + w - r, y), P(x + w - r, y + w), P(x + r, y + w)], fill=col); d.polygon([P(x, y + r), P(x + w, y + r), P(x + w, y + w - r), P(x, y + w - r)], fill=col)
        else: d.polygon([P(x, y), P(x + w, y), P(x + w, y + w), P(x, y + w)], fill=col)
    dot = lambda x, y, col=INK: sq(x - .01, y - .01, 1.02, col, mr)
    fp = [(0, 0), (n - 7, 0), (0, n - 7)]
    for y in range(n):
        for x in range(n):
            if M[y][x] and not any(a <= x < a + 7 and b <= y < b + 7 for a, b in fp): dot(x, y)
    for a, b in fp: sq(a, b, 7, INK, 1.7 * fr); sq(a + 1, b + 1, 5, BG, 1.1 * fr); sq(a + 2, b + 2, 3, INK, .9 * fr)
    R = n / 2
    for i in range(-int(R) - 1, -gap + 1):
        for j in range(n):
            if math.hypot(i + .5, j + .5 - R) < R - .35 and i + 1 <= -gap + 1e-9 and rnd.random() < dens: dot(i, j, lobe)
            if math.hypot(i + .5, j + .5 - R) < R - .35 and i + 1 <= -gap + 1e-9 and rnd.random() < dens: dot(j, i, lobe)
    return im.resize((S, S), Image.LANCZOS)
def reads(im):  # как снимают телефоном: мелко, под углом, размыто, с наклоном
    det, a = cv2.QRCodeDetectorAruco(), np.asarray(im)[:, :, ::-1]; ok = [0, 0]; tot = 0
    for size in (900, 600, 420):
        for rot in (0, 12, -20):
            for tilt in (0, .10):
                for bl in (0, 1.1):
                    g = cv2.resize(a, (size, size), interpolation=cv2.INTER_AREA); m = cv2.getRotationMatrix2D((size / 2, size / 2), rot, .92); g = cv2.warpAffine(g, m, (size, size), borderValue=BG[::-1])
                    if tilt: k = size * tilt; g = cv2.warpPerspective(g, cv2.getPerspectiveTransform(np.float32([[0, 0], [size, 0], [size, size], [0, size]]), np.float32([[k, k * .4], [size - k, 0], [size, size], [0, size - k * .3]])), (size, size), borderValue=BG[::-1])
                    if bl: g = cv2.GaussianBlur(g, (0, 0), bl)
                    tot += 1; ok[0] += det.detectAndDecode(g)[0] == url; ok[1] += any(r.text == url for r in zxingcpp.read_barcodes(g))
    return ok, tot
plain = q.make_image(fill_color=INK, back_color=BG).convert('RGB').resize((1160, 1160), Image.NEAREST); base = Image.new('RGB', (S, S), BG); base.paste(plain, (320, 320))
from concurrent.futures import ProcessPoolExecutor
SOFT = (226, 128, 128)
CFG = [(g, f, m, d, l, sd) for g in (1, 2) for f, m in ((1., .3), (.45, .2), (.2, .12)) for d, l in ((.56, INK), (.46, INK), (.6, SOFT)) for sd in (8,)]
def one(c): return c, reads(heart(*c))
if __name__ == '__main__':
    print('обычный QR для сравнения', reads(base))
    with ProcessPoolExecutor(6) as ex: res = list(ex.map(one, CFG))
    for c, (r, t) in res: print(c, r, 'из', t)
    b = max(res, key=lambda x: (min(x[1][0]), sum(x[1][0]), x[0][4] == INK, x[0][1])); heart(*b[0]).save(os.path.join(out, 'qr-serdce.png')); print('выбран', b)
