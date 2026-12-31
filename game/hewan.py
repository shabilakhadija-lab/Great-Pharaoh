"""Sprite hewan dan perabot untuk dunia jelajah, dipotong dari aset asli.
Jalankan: python3 game/hewan.py"""
import pathlib
import numpy as np
from PIL import Image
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

# ---------- ternak dan hewan liar: lembar berlatar abu-abu ----------
def tanpa_latar(path, x0):
    """Hapus latar abu bertekstur (yang tersambung ke tepi gambar); label di kiri x0 dibuang."""
    a = np.array(Image.open(ROOT/path).convert('RGB')).astype(float)
    bg = np.stack([nd.median_filter(a[::8, ::8, i], 25) for i in range(3)], -1)
    bg = np.array(Image.fromarray(bg.astype(np.uint8)).resize((a.shape[1], a.shape[0]))).astype(float)
    d = np.sqrt(((a-bg)**2).sum(-1)); sat = a.max(-1)-a.min(-1)
    mirip = (d < 20) | ((sat < 16) & (a.mean(-1) > 110) & (d < 48))
    lab, _ = nd.label(mirip); tepi = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))-{0}
    m = nd.binary_opening(~np.isin(lab, list(tepi))); m[:, :x0] = False
    return np.dstack([a, m*255]).astype(np.uint8)

a = tanpa_latar('assets/karakter/aset_hewan_ternak_liar.png', 100)
lab, _ = nd.label(a[:, :, 3] > 0)
kotak = [(i+1, s) for i, s in enumerate(nd.find_objects(lab))]
kotak = sorted(kotak, key=lambda b: -(lab[b[1]] == b[0]).sum())[:35]
kotak.sort(key=lambda b: b[1][0].stop)
def potongan(i, s):
    p = a[s].copy(); p[:, :, 3] = np.where(lab[s] == i, p[:, :, 3], 0); return Image.fromarray(p)
# baris: diam (depan), samping, belakang, jalan 1, jalan 2
baris = [[potongan(*b) for b in sorted(kotak[r*7:(r+1)*7], key=lambda b: b[1][1].start)] for r in range(5)]
for k, (nama, h) in enumerate([('cow', 58), ('horse', 70), ('donkey', 56), ('goat', 46), ('ibis', 46), ('croc', 32), ('hippo', 52)]):
    depan, samping, belakang, j1, j2 = (baris[r][k] for r in range(5))
    skala = h/samping.height
    # 0 = diam, 1-4 = langkah, back = menjauh
    for nm, f in [('0', depan), ('1', j1), ('2', samping), ('3', j2), ('4', samping), ('back', belakang)]:
        pixel(f, round(f.height*skala), 56).save(OUT/f'h_{nama}_{nm}.webp', lossless=True)
print('selesai')
