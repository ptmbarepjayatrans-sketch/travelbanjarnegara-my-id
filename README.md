# travelbanjarnegara.my.id

Website statis mandiri untuk Mitra Abadi Transport. Repository ini hanya untuk domain `travelbanjarnegara.my.id`.

## Build Cloudflare Pages

- Framework preset: **None**
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Production branch: `main`

Build menghasilkan homepage, halaman informasi perusahaan/layanan/armada/pembayaran/kontak/FAQ, direktori rute, template halaman rute dinamis, `robots.txt`, dan `sitemap.xml`. Jumlah URL sitemap dihitung otomatis saat build dari data wilayah; jangan menetapkan jumlah halaman secara manual di dokumentasi.

## Struktur rute

- Wilayah asal utama: Banjarnegara, Purbalingga, Banyumas, Cilacap, dan Kebumen.
- Tujuan rute dibentuk dari data kabupaten/kota, kecamatan, dan provinsi di Jabodetabek, Pulau Jawa, dan Bali.
- Halaman rute disajikan melalui Cloudflare Pages Functions dari indeks rute dan template yang dihasilkan saat build.
- Sitemap dibangun dari URL aktual yang dibuat oleh proses build.

## Catatan layanan

Halaman rute adalah halaman informasi dan konsultasi permintaan perjalanan, bukan jaminan jadwal, ketersediaan kendaraan, kursi, atau tarif. Estimasi bukan harga final. Semua detail wajib dikonfirmasi admin.

## Batas proyek

Jangan menghubungkan repository ini ke proyek website atau domain lain. Domain target hanya `travelbanjarnegara.my.id`. Jangan mengubah DNS, database, atau deployment milik domain lain.
