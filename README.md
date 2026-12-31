# Great Pharaoh

Novel interaktif untuk tablet (mendatar, 16:9): keseharian Paroh Amenra dari penobatan sampai memilih permaisuri.

## Main
Buka `game/index.html` di browser.

## Jelajahi istana
Pilih "Jelajahi istana" di layar judul (kode di `game/istana.js`). Tombol Peta membuka kota dan pasar, kuil, ladang, lapangan latihan, serta paviliun keluarga. Di istana, tombol Hias membuka mode dekorasi. Rancangan lengkap dunia game ada di `cerita/rancangan_dunia.md`.

## Ubah cerita
Sunting `cerita/naskah.md`, lalu jalankan `python3 game/build.py`.

## Isi folder
- `game/` - game (`index.html`, `story.js`, potongan gambar di `img/`)
- `cerita/` - naskah dan rencana pertumbuhan anak
- `assets/` - gambar asli (`karakter/`, `benda/`, `latar/`)

Gambar: `game/seni.js` menggambar dunia jelajah, `game/potong_gambar.py` memotong lembar aset menjadi gambar cerita dan sprite jalan.
Urusan Negeri (`game/negeri.js`): dewan, harem dan selir baru, provinsi, pembangunan, perang, dan Jubileum hari ke-30; dibuka lewat tombol Negeri di dunia jelajah.

Calon selir baru: Neferu, Sitre, Selene, Kiya, Iset, Amani, Lian (gambar di `assets/karakter/selir_<nama>_*.png`).

Naskah: `cerita/naskah.md` (versi lama di `naskah_v1.md`). Penanda: `**Tandai:** x`, `**Butuh:** x, alasan`, `**Jika tahu x:**` / `**Jika belum tahu x:**`, `**Akibat:** *(Rakyat -5)*`. Boleh juga ditulis `**Penanda:** x`, `**Syarat:** ...`, `**Jika pemain telah ...:**` (kata kunci di `game/build.py`).
Sprite hewan dan perabot (semua dari aset asli): `python3 game/hewan.py`.
