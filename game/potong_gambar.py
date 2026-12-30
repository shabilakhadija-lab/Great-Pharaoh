"""Potong lembar aset: gambar detail untuk cerita dan sprite pixel untuk jalan-jalan.
Jalankan: python3 game/potong_gambar.py"""
import pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT/'game/img'

def potong(sheet, names):
    """Kembalikan {nama: gambar} dari satu baris tokoh pada lembar transparan."""
    im = Image.open(ROOT/'assets/karakter'/sheet).convert('RGBA'); a = np.array(im)
    m = a[:, :, 3] > 40
    lab, n = nd.label(m.any(1))
    y0, y1 = max(((s[0].start, s[0].stop) for s in nd.find_objects(lab)), key=lambda r: r[1]-r[0])
    xs = np.nonzero(m[y0:y1])[1]; k = len(names)
    c = np.quantile(xs, (np.arange(k)+.5)/k)
    for _ in range(40):
        g = np.abs(xs[:, None]-c[None]).argmin(1); c = np.array([xs[g == i].mean() for i in range(k)])
    cuts = [0]+[int((c[i]+c[i+1])/2) for i in range(k-1)]+[im.width]
    col = m[y0:y1].sum(0)
    for i in range(1, k):
        lo = cuts[i]-45; z = col[lo:lo+90]; best = np.nonzero(z == z.min())[0]
        cuts[i] = lo+int(best[np.abs(best-45).argmin()])
    # tiap bagian gambar diberikan utuh ke satu tokoh (menurut titik tengahnya), agar benda tidak terbelah
    lab, num = nd.label(m[y0:y1]); owner = np.full((y1-y0, im.width), -1)
    for j, sl in enumerate(nd.find_objects(lab), 1):
        mask = lab == j
        if sl[1].stop-sl[1].start > 1.45*im.width/(k+1):   # dua tokoh menempel: belah di garis pemisah
            for i in range(k): owner[:, cuts[i]:cuts[i+1]][mask[:, cuts[i]:cuts[i+1]]] = i
        else:
            x = np.nonzero(mask)[1].mean(); owner[mask] = int(np.abs(c-x).argmin())
    near = nd.distance_transform_edt(owner < 0, return_distances=False, return_indices=True)
    d = nd.distance_transform_edt(owner < 0)
    owner = np.where(d <= 2, owner[near[0], near[1]], -1)
    out = {}
    for i, nm in enumerate(names):
        if not nm: continue
        part = a[y0:y1].copy(); part[:, :, 3] = np.where(owner == i, part[:, :, 3], 0)
        l, _ = nd.label(part[:, :, 3] > 40); s = np.bincount(l.ravel()); s[0] = 0
        small = (s > 0) & (s <= 60)
        part[:, :, 3] = np.where(small[l], 0, part[:, :, 3])
        p = Image.fromarray(part)
        out[nm] = p.crop(p.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    return out

def pixel(im, h):
    """Kecilkan ke tinggi h piksel, rapikan warna dan beri garis tepi."""
    w = max(1, round(im.width*h/im.height))
    s = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    a = np.array(s); solid = a[:, :, 3] > 110
    rgb = np.array(Image.fromarray(a[:, :, :3]).quantize(64, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB'))
    out = np.zeros((h+2, w+2, 4), np.uint8)
    solid = np.pad(solid, 1); rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0)))
    out[solid, :3] = rgb[solid]; out[solid, 3] = 255
    edge = nd.binary_dilation(solid, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~solid
    out[edge] = (43, 24, 16, 225)
    return Image.fromarray(out)

# ---- gambar detail untuk cerita ----
for sheet, names in [
    ('detail_penasehat_jendral_dll.png', ['ptahmose', 'horemkar', 'hapu', 'bendahara', 'utusan']),
    ('detail_prajurit_pelayan.png', ['pelayan', 'dayang', 'pengawal', 'prajurit', 'jamuan']),
    ('detail_pekerja.png', ['pekerja', 'pemahat', 'petani', 'mandor', 'pembawaair']),
    ('detail_putra_putri.png', ['senu_besar', 'meryt', 'khaem', 'meryt_besar', 'khaem_besar']),
    ('detail_bayi.png', ['senu_bayi', 'senu_merangkak', None, None, None]),
    ('detail_perang.png', ['tombak', 'pemanah', 'panglima', 'zarkan', 'musuh_tombak', 'musuh_panah'])]:
    for nm, p in potong(sheet, names).items():
        if nm == 'meryt_besar':   # ujung pedang tokoh sebelah menempel di sudut kiri bawah
            q = np.array(p); q[int(p.height*.9):, :int(p.width*.2), 3] = 0; p = Image.fromarray(q)
        p.save(OUT/f'{nm}.webp', quality=88)

# ---- sprite pixel (dari chibi) untuk jalan-jalan ----
def simpan(nm, im, h): pixel(im, h).save(OUT/f'w_{nm}.webp', lossless=True)
POSE = ['idle', 'side', 'back', 'walk1', 'walk2']
for sheet, who in [('pharaoh_chibi.png', 'amenra'), ('selir_1_chibi.png', 'nefret'), ('selir_2_chibi.png', 'satiah'),
                   ('selir_3_chibi.png', 'ilyra'), ('selir_4_chibi.png', 'tiye')]:
    for nm, p in potong(sheet, [f'{who}_{x}' for x in POSE]).items():
        simpan(nm, p, 72)
for sheet, names, hs in [
    ('penasehat_wazir_jendral_dll_chibi.png', ['ptahmose', 'horemkar', 'hapu', 'bendahara', 'utusan'], [70, 76, 70, 70, 70]),
    ('prajurit_pelayan_chibi.png', ['pelayan', 'dayang', 'pengawal', 'prajurit', 'jamuan'], [66, 66, 80, 72, 66]),
    ('budak_chibi.png', ['pekerja', 'pemahat', 'petani', 'mandor', 'pembawaair'], [68, 68, 72, 72, 66]),
    ('putra_putri_pharaoh_2.png', [None, 'meryt', 'khaem', None, None], [0, 54, 58, 0, 0]),
    ('perang.png', [None, 'pemanah', None, None, None, None], [0, 70, 0, 0, 0, 0])]:
    for (nm, p) in potong(sheet, names).items():
        simpan(nm, p, hs[names.index(nm)])

# ---- calon selir baru: lima ekspresi dan lima pose jalan ----
for who in ['neferu', 'sitre', 'selene', 'kiya', 'iset', 'amani', 'lian']:
    for nm, p in potong(f'selir_{who}_ekspresi.png', [f'{who}_{x}' for x in ['normal', 'charming', 'serious', 'thinking', 'surprised']]).items():
        p.save(OUT/f'{nm}.webp', quality=88)
    for nm, p in potong(f'selir_{who}_chibi.png', [f'{who}_{x}' for x in POSE]).items():
        simpan(nm, p, 72)
