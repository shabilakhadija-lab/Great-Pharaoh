"""Sprite hewan dan perabot untuk dunia jelajah.
Kucing, rubah, citah, elang, dan perabot dipotong dari aset asli; hewan ternak dan liar digambar di sini.
Jalankan: python3 game/hewan.py"""
import pathlib, math, random
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT/'game/img'

def pixel(im, h, warna=48):
    w = max(1, round(im.width*h/im.height))
    s = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    a = np.array(s); solid = a[:, :, 3] > 110
    rgb = np.array(Image.fromarray(a[:, :, :3]).quantize(warna, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB'))
    out = np.zeros((h+2, w+2, 4), np.uint8)
    solid = np.pad(solid, 1); rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0)))
    out[solid, :3] = rgb[solid]; out[solid, 3] = 255
    edge = nd.binary_dilation(solid, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~solid
    out[edge] = (43, 24, 16, 215)
    return Image.fromarray(out)

# ---------- potong lembar asli ----------
def kisi(path, baris, kolom, x0=0):
    """Benda pada lembar berlabel: ambil gumpalan besar (teks diabaikan), urut per baris dan kolom."""
    a = np.array(Image.open(ROOT/path).convert('RGBA'))
    m = a[:, :, 3] > 40; m[:, :x0] = False
    lab, n = nd.label(nd.binary_dilation(m, iterations=2))
    box = [(i+1, s) for i, s in enumerate(nd.find_objects(lab)) if s[0].stop-s[0].start > 45]
    box.sort(key=lambda b: b[1][0].start+b[1][0].stop)
    assert len(box) >= baris*kolom, (path, len(box))
    besar = sorted(box, key=lambda b: -(lab[b[1]] == b[0]).sum())[:baris*kolom]
    besar.sort(key=lambda b: b[1][0].start+b[1][0].stop)
    hasil = []
    for r in range(baris):
        for i, s in sorted(besar[r*kolom:(r+1)*kolom], key=lambda b: b[1][1].start):
            p = a[s].copy(); p[:, :, 3] = np.where(lab[s] == i, p[:, :, 3], 0)
            im = Image.fromarray(p); hasil.append(im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()))
    return hasil

idle = kisi('assets/karakter/aset_hewan_peliharaan.png', 4, 3, x0=370)
jalan = kisi('assets/karakter/aset_hewan_peliharaan_2.png', 4, 4)
# (nama, baris di lembar diam, baris di lembar jalan, tinggi sprite)
for nama, ri, rj, h in [('cat', 0, 0, 36), ('fennec', 1, 1, 34), ('falcon', 2, 3, 34), ('cheetah', 3, 2, 44)]:
    ref = max(f.height for f in jalan[rj*4:rj*4+4])
    pixel(idle[ri*3], h).save(OUT/f'h_{nama}_0.webp', lossless=True)
    for k in range(4):
        f = jalan[rj*4+k]; pixel(f, max(8, round(h*f.height/ref*(.9 if nama != 'falcon' else 1)))).save(OUT/f'h_{nama}_{k+1}.webp', lossless=True)

benda = kisi('assets/benda/aset_benda_3.png', 4, 4)
NAMA = ['throne', 'bed', 'fan', 'chariot', 'pillar', 'harp', 'curtain', 'table', 'brazier', 'jar', 'pool', 'sarcophagus', 'weapons', 'altar', 'chest', 'carpet']
TINGGI = dict(throne=120, bed=100, fan=110, chariot=76, pillar=128, harp=84, curtain=100, table=56, brazier=62, jar=40, pool=56, sarcophagus=72, weapons=56, altar=52, chest=44, carpet=80)
for nm, p in zip(NAMA, benda):
    pixel(p, TINGGI[nm], 64).save(OUT/f'o_{nm}.webp', lossless=True)

# ---------- hewan yang digambar ----------
S = 8  # digambar 8x lebih besar, lalu dikecilkan
def kanvas(w, h):
    im = Image.new('RGBA', (w*S, h*S), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def P(pts): return [(x*S, y*S) for x, y in pts]
def el(d, x, y, rx, ry, c): d.ellipse([(x-rx)*S, (y-ry)*S, (x+rx)*S, (y+ry)*S], fill=c)
def poly(d, pts, c): d.polygon(P(pts), fill=c)
def garis(d, pts, c, w): d.line(P(pts), fill=c, width=int(w*S), joint='curve')
def gelap(c, f): return tuple(int(v*f) for v in c[:3])+(255,)

def kaki(d, x, y, panjang, fase, tebal, c, kuku):
    """Kaki dengan lutut; fase 0..1 satu langkah, None = berdiri."""
    ayun = 0 if fase is None else math.sin(fase*2*math.pi)*panjang*.22
    angkat = 0 if fase is None else max(0, math.cos(fase*2*math.pi))*panjang*.16
    lutut = (x+ayun*.35+angkat*.4, y+panjang*.5-angkat*.3); tapak = (x+ayun, y+panjang-angkat)
    garis(d, [(x, y), lutut], c, tebal*1.35); garis(d, [lutut, tapak], c, tebal*.8)
    el(d, *lutut, tebal*.5, tebal*.5, c); el(d, tapak[0]+.3, tapak[1], tebal*.62, tebal*.42, kuku)

def bayang(im, kuat=.34):
    """Cahaya dari atas: bagian bawah tiap bentuk lebih gelap, garis punggung lebih terang."""
    a = np.array(im).astype(float); m = a[:, :, 3] > 0
    geser = lambda dy: np.roll(m, dy, axis=0)
    bawah = m & ~geser(-5*S); atas = m & ~geser(2*S)
    a[bawah, :3] *= 1-kuat; a[atas, :3] = a[atas, :3]*.7+255*.3*.9
    rnd = np.random.default_rng(3).normal(1, .045, (a.shape[0]//S, a.shape[1]//S))
    a[:, :, :3] *= np.kron(rnd, np.ones((S, S)))[:, :, None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def empat_kaki(fase, f):  # urutan langkah jalan: belakang-jauh, depan-jauh, belakang, depan
    if fase is None: return [None]*4
    return [(fase+o) % 1 for o in (.5, .75, 0, .25)]

def sapi(fase):
    im, d = kanvas(52, 36); c = (150, 92, 58, 255); jauh = gelap(c, .68); kuku = (40, 26, 20, 255); f = empat_kaki(fase, 0)
    kaki(d, 14, 22, 12, f[0], 2.6, jauh, kuku); kaki(d, 33, 22, 12, f[1], 2.6, jauh, kuku)
    garis(d, [(9, 14), (6, 19), (6.5, 27)], gelap(c, .8), 1.1); el(d, 6.5, 28, 1.3, 2.4, (50, 30, 22, 255))
    el(d, 15, 18, 7.5, 7.5, c); el(d, 25, 19.5, 12, 7.5, c); el(d, 33, 17.5, 7, 8, c)
    el(d, 22, 17, 4.5, 3.2, (236, 224, 200, 255)); el(d, 29, 22, 3.4, 2.4, (236, 224, 200, 255)); el(d, 13, 21, 2.6, 2.4, (236, 224, 200, 255))
    el(d, 24, 26, 3.6, 2, (222, 160, 150, 255))
    poly(d, [(33, 11), (42, 7), (44, 14), (37, 23)], c)
    el(d, 43, 11, 4.6, 4.2, c); poly(d, [(43, 8), (49, 13), (48, 17), (43, 15)], c); el(d, 47.6, 15, 2.2, 1.9, (214, 170, 140, 255))
    poly(d, [(40, 9), (35.5, 9.5), (39, 12)], jauh)
    for s, x in ((-1, 41), (1, 45)): garis(d, [(x, 8), (x+s*2.5, 4.5), (x+s*1.5, 1.5)], (238, 226, 196, 255), 1.3)
    kaki(d, 17.5, 22, 12, f[2], 3, c, kuku); kaki(d, 36, 22, 12, f[3], 3, c, kuku)
    el(d, 44.6, 10.6, .9, .9, (20, 12, 8, 255)); el(d, 48.4, 14.8, .5, .5, (60, 35, 28, 255))
    return bayang(im)

def kuda(fase):
    im, d = kanvas(52, 42); c = (132, 74, 40, 255); jauh = gelap(c, .66); surai = (44, 26, 18, 255); kuku = (34, 24, 18, 255); f = empat_kaki(fase, 0)
    kaki(d, 15, 24, 16, f[0], 2.2, jauh, kuku); kaki(d, 33, 24, 16, f[1], 2.2, jauh, kuku)
    garis(d, [(10, 18), (6, 20), (4.5, 27), (5, 33)], surai, 2.6)
    el(d, 16, 21, 7, 7, c); el(d, 25, 22.5, 10, 5.8, c); el(d, 33, 21, 6.2, 6.8, c)
    poly(d, [(31, 17), (38, 6), (43, 9), (39, 23)], c)
    garis(d, [(32, 17), (35.5, 10.5), (40, 5.5)], surai, 2.4)
    poly(d, [(38, 5.5), (43, 5), (50, 14), (47.5, 16.5), (42, 12)], c); el(d, 48.2, 15, 2, 1.9, gelap(c, .75))
    poly(d, [(39, 6), (39.6, 1.5), (42, 5.5)], c)
    for x in (15.6, 33.6): pass
    poly(d, [(21, 17), (30, 17), (29, 24), (22, 24)], (170, 42, 40, 255)); garis(d, [(22, 23.5), (29, 23.5)], (232, 184, 70, 255), 1)
    garis(d, [(42, 10), (47, 13.5)], (232, 184, 70, 255), .8); el(d, 41.5, 3, 1.4, 2.6, (178, 46, 44, 255))
    kaki(d, 18.5, 24, 16, f[2], 2.6, c, kuku); kaki(d, 36, 24, 16, f[3], 2.6, c, kuku)
    el(d, 42.6, 8.6, .8, .8, (18, 10, 6, 255))
    return bayang(im)

def keledai(fase):
    im, d = kanvas(46, 34); c = (146, 132, 118, 255); jauh = gelap(c, .68); perut = (222, 210, 190, 255); kuku = (38, 30, 26, 255); f = empat_kaki(fase, 0)
    kaki(d, 13, 20, 12, f[0], 2, jauh, kuku); kaki(d, 28, 20, 12, f[1], 2, jauh, kuku)
    garis(d, [(8, 15), (5.5, 20), (5.5, 25)], c, 1); el(d, 5.5, 26, 1.1, 2, (60, 48, 40, 255))
    el(d, 14, 18, 6.4, 6, c); el(d, 22, 19, 9, 5.8, c); el(d, 29, 18, 5, 5.6, c); el(d, 22, 22, 7, 2.6, perut)
    poly(d, [(27, 14), (33, 7), (37, 10), (33, 20)], c); garis(d, [(28, 13), (33, 7.5)], (70, 56, 46, 255), 1.8)
    poly(d, [(33, 6), (38, 7), (43, 15), (40, 17), (35, 12)], c); el(d, 41.3, 15.5, 2.3, 2, perut)
    poly(d, [(33, 7), (30.5, 0.8), (35, 5.5)], jauh); poly(d, [(35.5, 6.5), (36.5, 0), (38, 7)], c)
    poly(d, [(16, 12.5), (25, 12.5), (27, 19), (14, 19)], (204, 160, 90, 255)); garis(d, [(18, 12.8), (17, 19)], (128, 84, 44, 255), .7); garis(d, [(23, 12.8), (24, 19)], (128, 84, 44, 255), .7)
    el(d, 20.5, 11.5, 5.6, 3, (222, 184, 108, 255))
    kaki(d, 16, 20, 12, f[2], 2.3, c, kuku); kaki(d, 30.5, 20, 12, f[3], 2.3, c, kuku)
    el(d, 36.8, 9.6, .7, .7, (18, 10, 6, 255))
    return bayang(im)

def kambing(fase):
    im, d = kanvas(36, 28); c = (232, 222, 202, 255); jauh = gelap(c, .66); bercak = (116, 74, 48, 255); kuku = (50, 36, 28, 255); f = empat_kaki(fase, 0)
    kaki(d, 10, 17, 9, f[0], 1.6, jauh, kuku); kaki(d, 21, 17, 9, f[1], 1.6, jauh, kuku)
    poly(d, [(7, 13), (4, 8.5), (8.5, 11)], c)
    el(d, 11, 15, 5, 4.6, c); el(d, 17, 16, 7, 4.6, c); el(d, 22, 15, 4, 4.4, c); el(d, 13, 14, 3.6, 2.8, bercak)
    poly(d, [(21, 12), (25, 6), (29, 8), (25, 16)], c)
    poly(d, [(25, 4.5), (29, 5), (33, 11), (30.5, 12.5), (26, 9)], c)
    garis(d, [(27, 5), (24, 1.8), (20.5, 3)], (150, 120, 86, 255), 1.2); garis(d, [(28.5, 5), (27, 1), (24, .8)], (170, 140, 100, 255), 1.1)
    poly(d, [(26, 6), (21.5, 9), (26, 8.5)], bercak); poly(d, [(29.5, 11.5), (29, 16), (31.5, 11.5)], jauh)
    kaki(d, 12.5, 17, 9, f[2], 1.8, c, kuku); kaki(d, 23, 17, 9, f[3], 1.8, c, kuku)
    el(d, 29, 7.4, .65, .65, (20, 12, 8, 255))
    return bayang(im)

def ibis(fase):
    im, d = kanvas(30, 28); putih = (238, 236, 228, 255); hitam = (30, 28, 34, 255); kk = (70, 60, 60, 255)
    for i, x in enumerate((12, 15)):
        a = 0 if fase is None else math.sin((fase+i*.5)*2*math.pi)*2.5
        garis(d, [(x, 16), (x+a*.3+1, 21), (x+a, 26)], kk, .9); garis(d, [(x+a, 26), (x+a+2.2, 26.2)], kk, .8)
    poly(d, [(8, 12), (1.5, 17.5), (10, 17)], hitam)
    el(d, 12.5, 14, 6.5, 4.4, putih); el(d, 9.5, 14.5, 4, 2.4, (208, 204, 196, 255))
    n = 0 if fase is None else math.sin(fase*4*math.pi)*.8
    garis(d, [(17, 12.5), (21+n, 9), (20+n, 5.5)], hitam, 1.8); el(d, 20.8+n, 5, 2.3, 2, hitam)
    garis(d, [(22+n, 5), (26.5+n, 6.5), (28.5+n, 11)], hitam, 1.1)
    el(d, 21.6+n, 4.4, .5, .5, (240, 200, 90, 255))
    return bayang(im, .22)

def buaya(fase):
    im, d = kanvas(56, 18); c = (86, 112, 62, 255); tua = gelap(c, .72); f = 0 if fase is None else math.sin(fase*2*math.pi)
    for x, s in ((17, -1), (34, 1)): garis(d, [(x, 11), (x-2+f*s*1.5, 14), (x+f*s*2, 16)], tua, 2.2)
    poly(d, [(16, 7), (7, 9+f), (0.5, 7+f*2), (7, 12+f), (18, 14)], c)
    el(d, 25, 10.5, 12, 4.4, c); el(d, 36, 10, 6, 3.8, c)
    poly(d, [(38, 7), (46, 8), (55, 10), (55, 11.5), (40, 13)], c)
    garis(d, [(42, 11.6), (54.5, 11.2)], (44, 40, 22, 255), .7)
    for x in range(43, 54, 2): poly(d, [(x, 11.4), (x+.6, 12.6), (x+1.1, 11.4)], (232, 226, 190, 255))
    el(d, 26, 13.4, 9, 1.6, (176, 168, 104, 255))
    for x in range(10, 37, 3): poly(d, [(x, 8.2 if x > 15 else 10), (x+1.4, 5.4 if x > 15 else 8), (x+2.8, 8.2 if x > 15 else 10)], tua)
    el(d, 41, 7, 1.9, 1.6, c); el(d, 41.4, 6.8, .7, .8, (236, 190, 60, 255)); el(d, 53.6, 9.6, .8, .6, tua)
    for x, s in ((20, 1), (37, -1)): garis(d, [(x, 12), (x+2+f*s*1.5, 14.5), (x+1+f*s*2, 16.5)], c, 2.6)
    return bayang(im)

def kudanil(fase):
    im, d = kanvas(50, 32); c = (138, 108, 124, 255); jauh = gelap(c, .7); merah = (182, 128, 130, 255); kuku = (78, 60, 70, 255); f = empat_kaki(fase, 0)
    kaki(d, 13, 21, 9, f[0], 4, jauh, kuku); kaki(d, 29, 21, 9, f[1], 4, jauh, kuku)
    garis(d, [(6, 15), (3.5, 20)], c, 1.4)
    el(d, 17, 17, 12, 9.5, c); el(d, 27, 17, 9, 9, c); el(d, 22, 22, 11, 4.4, merah)
    el(d, 36, 15, 6.4, 6.6, c); el(d, 43, 18, 6.4, 5.2, c); el(d, 43.5, 21, 5.4, 2.4, merah)
    for x in (34, 39): el(d, x, 8.8, 1.6, 2.2, c); el(d, x, 9.2, .7, 1.1, merah)
    el(d, 39.5, 12.8, 1.7, 1.5, merah); el(d, 39.8, 12.7, .8, .8, (20, 12, 16, 255))
    el(d, 47, 15.4, 1.2, 1, jauh); garis(d, [(39, 20.6), (48.6, 19.6)], (84, 54, 66, 255), .7)
    kaki(d, 17, 21.5, 9, f[2], 4.6, c, kuku); kaki(d, 32.5, 21.5, 9, f[3], 4.6, c, kuku)
    return bayang(im)

for nama, fn, h in [('cow', sapi, 62), ('horse', kuda, 72), ('donkey', keledai, 56), ('goat', kambing, 44), ('ibis', ibis, 40), ('croc', buaya, 30), ('hippo', kudanil, 54)]:
    frames = [fn(None)]+[fn(k/4) for k in range(4)]
    boxes = [f.getchannel('A').getbbox() for f in frames]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes); x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    for k, f in enumerate(frames):
        pixel(f.crop((x0, y0, x1, y1)), h, 40).save(OUT/f'h_{nama}_{k}.webp', lossless=True)
print('selesai')
