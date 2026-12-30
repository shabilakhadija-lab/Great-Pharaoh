# Great Pharaoh

Novel interaktif untuk tablet (mendatar, 16:9): keseharian Paroh Amenra dari penobatan sampai memilih permaisuri.

## Main
Buka `game/index.html` di browser.

## Jelajahi istana
Pilih "Jelajahi istana" di layar judul (kode di `game/istana.js`). Tombol Peta membuka kota dan pasar, kuil, serta ladang. Rancangan lengkap dunia game ada di `cerita/rancangan_dunia.md`.

## Ubah cerita
Sunting `cerita/naskah.md`, lalu jalankan `python3 game/build.py`.

## Isi folder
- `game/` - game (`index.html`, `story.js`, potongan gambar di `img/`)
- `cerita/` - naskah dan rencana pertumbuhan anak
- `assets/` - gambar asli (`karakter/`, `benda/`, `latar/`)
