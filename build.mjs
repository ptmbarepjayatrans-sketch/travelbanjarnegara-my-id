import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, "public"), out, { recursive: true });

const brand = "Mitra Abadi Transport";
const domain = "https://travelbanjarnegara.my.id";
const origins = ["Banjarnegara","Purbalingga","Banyumas","Cilacap","Kebumen"];
// Daftar kabupaten/kota tujuan di seluruh Jawa dan Bali (termasuk Jabodetabek).
const destinations = [
  ["Kepulauan Seribu","DKI Jakarta"],["Jakarta Pusat","DKI Jakarta"],["Jakarta Utara","DKI Jakarta"],["Jakarta Barat","DKI Jakarta"],["Jakarta Selatan","DKI Jakarta"],["Jakarta Timur","DKI Jakarta"],
  ["Kabupaten Pandeglang","Banten"],["Kabupaten Lebak","Banten"],["Kabupaten Tangerang","Banten"],["Kabupaten Serang","Banten"],["Kota Tangerang","Banten"],["Kota Tangerang Selatan","Banten"],["Kota Serang","Banten"],["Kota Cilegon","Banten"],
  ["Kabupaten Bogor","Jawa Barat"],["Kota Bogor","Jawa Barat"],["Kota Depok","Jawa Barat"],["Kabupaten Bekasi","Jawa Barat"],["Kota Bekasi","Jawa Barat"],
  ["Kabupaten Sukabumi","Jawa Barat"],["Kota Sukabumi","Jawa Barat"],["Kabupaten Cianjur","Jawa Barat"],["Kabupaten Bandung","Jawa Barat"],["Kota Bandung","Jawa Barat"],["Kabupaten Bandung Barat","Jawa Barat"],["Kota Cimahi","Jawa Barat"],["Kabupaten Garut","Jawa Barat"],["Kabupaten Tasikmalaya","Jawa Barat"],["Kota Tasikmalaya","Jawa Barat"],["Kabupaten Ciamis","Jawa Barat"],["Kota Banjar","Jawa Barat"],["Kabupaten Kuningan","Jawa Barat"],["Kabupaten Cirebon","Jawa Barat"],["Kota Cirebon","Jawa Barat"],["Kabupaten Majalengka","Jawa Barat"],["Kabupaten Sumedang","Jawa Barat"],["Kabupaten Indramayu","Jawa Barat"],["Kabupaten Subang","Jawa Barat"],["Kabupaten Purwakarta","Jawa Barat"],["Kabupaten Karawang","Jawa Barat"],["Kabupaten Pangandaran","Jawa Barat"],
  ["Kabupaten Banjarnegara","Jawa Tengah"],["Kabupaten Banyumas","Jawa Tengah"],["Kabupaten Batang","Jawa Tengah"],["Kabupaten Blora","Jawa Tengah"],["Kabupaten Boyolali","Jawa Tengah"],["Kabupaten Brebes","Jawa Tengah"],["Kabupaten Cilacap","Jawa Tengah"],["Kabupaten Demak","Jawa Tengah"],["Kabupaten Grobogan","Jawa Tengah"],["Kabupaten Jepara","Jawa Tengah"],["Kabupaten Karanganyar","Jawa Tengah"],["Kabupaten Kebumen","Jawa Tengah"],["Kabupaten Kendal","Jawa Tengah"],["Kabupaten Klaten","Jawa Tengah"],["Kabupaten Kudus","Jawa Tengah"],["Kabupaten Magelang","Jawa Tengah"],["Kabupaten Pati","Jawa Tengah"],["Kabupaten Pekalongan","Jawa Tengah"],["Kabupaten Pemalang","Jawa Tengah"],["Kabupaten Purbalingga","Jawa Tengah"],["Kabupaten Purworejo","Jawa Tengah"],["Kabupaten Rembang","Jawa Tengah"],["Kabupaten Semarang","Jawa Tengah"],["Kabupaten Sragen","Jawa Tengah"],["Kabupaten Sukoharjo","Jawa Tengah"],["Kabupaten Tegal","Jawa Tengah"],["Kabupaten Temanggung","Jawa Tengah"],["Kabupaten Wonogiri","Jawa Tengah"],["Kabupaten Wonosobo","Jawa Tengah"],["Kota Magelang","Jawa Tengah"],["Kota Pekalongan","Jawa Tengah"],["Kota Salatiga","Jawa Tengah"],["Kota Semarang","Jawa Tengah"],["Kota Surakarta","Jawa Tengah"],["Kota Tegal","Jawa Tengah"],
  ["Kabupaten Kulon Progo","DI Yogyakarta"],["Kabupaten Bantul","DI Yogyakarta"],["Kabupaten Gunungkidul","DI Yogyakarta"],["Kabupaten Sleman","DI Yogyakarta"],["Kota Yogyakarta","DI Yogyakarta"],
  ["Kabupaten Pacitan","Jawa Timur"],["Kabupaten Ponorogo","Jawa Timur"],["Kabupaten Trenggalek","Jawa Timur"],["Kabupaten Tulungagung","Jawa Timur"],["Kabupaten Blitar","Jawa Timur"],["Kabupaten Kediri","Jawa Timur"],["Kabupaten Malang","Jawa Timur"],["Kabupaten Lumajang","Jawa Timur"],["Kabupaten Jember","Jawa Timur"],["Kabupaten Banyuwangi","Jawa Timur"],["Kabupaten Bondowoso","Jawa Timur"],["Kabupaten Situbondo","Jawa Timur"],["Kabupaten Probolinggo","Jawa Timur"],["Kabupaten Pasuruan","Jawa Timur"],["Kabupaten Sidoarjo","Jawa Timur"],["Kabupaten Mojokerto","Jawa Timur"],["Kabupaten Jombang","Jawa Timur"],["Kabupaten Nganjuk","Jawa Timur"],["Kabupaten Madiun","Jawa Timur"],["Kabupaten Magetan","Jawa Timur"],["Kabupaten Ngawi","Jawa Timur"],["Kabupaten Bojonegoro","Jawa Timur"],["Kabupaten Tuban","Jawa Timur"],["Kabupaten Lamongan","Jawa Timur"],["Kabupaten Gresik","Jawa Timur"],["Kabupaten Bangkalan","Jawa Timur"],["Kabupaten Sampang","Jawa Timur"],["Kabupaten Pamekasan","Jawa Timur"],["Kabupaten Sumenep","Jawa Timur"],["Kota Kediri","Jawa Timur"],["Kota Blitar","Jawa Timur"],["Kota Malang","Jawa Timur"],["Kota Probolinggo","Jawa Timur"],["Kota Pasuruan","Jawa Timur"],["Kota Mojokerto","Jawa Timur"],["Kota Madiun","Jawa Timur"],["Kota Surabaya","Jawa Timur"],["Kota Batu","Jawa Timur"],
  ["Kabupaten Jembrana","Bali"],["Kabupaten Tabanan","Bali"],["Kabupaten Badung","Bali"],["Kabupaten Gianyar","Bali"],["Kabupaten Klungkung","Bali"],["Kabupaten Bangli","Bali"],["Kabupaten Karangasem","Bali"],["Kabupaten Buleleng","Bali"],["Kota Denpasar","Bali"]
];
const slug = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css = "/assets/styles.css";
const js = "/assets/app.js";

function page({title,description,canonical,body,robots="index,follow"}) {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="${robots}"><link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#101827"><meta name="author" content="PT MBAREP JAYA TRANS"><meta property="og:locale" content="id_ID"><meta property="og:type" content="website"><meta property="og:site_name" content="${brand}">
<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${canonical}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${css}">
<script defer src="${js}"></script>
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"TravelAgency","name":brand,"legalName":"PT MBAREP JAYA TRANS","url":domain,"email":"info@mitraabadi.biz.id","telephone":"+62882019270163","description":"Layanan konsultasi travel pulang-pergi, carter kendaraan, rental mobil, dan transportasi wisata dari kawasan BRALINGMASCAKEB menuju Jabodetabek, Pulau Jawa, dan Bali.","address":{"@type":"PostalAddress","streetAddress":"Berta Kalibangkang RT 04/01, Susukan","addressLocality":"Banjarnegara","addressRegion":"Jawa Tengah","postalCode":"53475","addressCountry":"ID"},"areaServed":["BRALINGMASCAKEB","Jabodetabek","Pulau Jawa","Bali"]})}</script>
</head><body>
<header class="site-header"><a class="brand" href="/" aria-label="${brand}"><span class="brand-mark">MA</span><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></a>
<button class="menu-toggle" aria-label="Buka menu" aria-expanded="false">☰</button>
<nav class="nav"><a href="/#layanan">Layanan</a><a href="/#rute">Rute PP</a><a href="/#armada">Armada</a><a href="/#pemesanan">Pemesanan</a><a href="/#tentang">Tentang</a><a class="nav-cta" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20bertanya%20layanan%20travel%20PP." target="_blank" rel="noopener">Tanya via WhatsApp ↗</a></nav></header>
<main>${body}</main>
<footer class="footer"><div><a class="brand footer-brand" href="/"><span class="brand-mark">MA</span><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></a><p>Solusi Perjalanan Aman, Nyaman, dan Terpercaya.</p></div><div><b>Hubungi kami</b><p><a href="tel:+62882019270163">0882-0192-70163</a><br><a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a><br>Berta Kalibangkang RT 04/01, Susukan, Banjarnegara, Jawa Tengah 53475</p></div><div><b>Informasi</b><p><a href="/#layanan">Layanan</a><br><a href="/#rute">Rute perjalanan</a><br><a href="/#armada">Pilihan armada</a><br><a href="/#pemesanan">Konsultasi pemesanan</a><br><a href="/kebijakan-privasi/">Kebijakan Privasi</a></p></div><p class="copyright">© ${new Date().getFullYear()} PT MBAREP JAYA TRANS. Mitra Abadi Transport.</p></footer>
</body></html>`;
}

const homeBody = `
<section class="hero"><div class="hero-copy"><span class="eyebrow"><i></i> LAYANAN PERJALANAN ANTAR KOTA & ANTAR PROVINSI</span>
<h1>Perjalanan lebih mudah, <em>berangkat dan pulang</em> dengan nyaman.</h1>
<p>Mitra Abadi Transport melayani permintaan perjalanan travel PP dari kawasan BRALINGMASCAKEB menuju Jabodetabek, Jawa Barat, Jawa Tengah, Jawa Timur, hingga Bali.</p>
<div class="hero-actions"><a class="btn btn-primary" href="https://wa.me/62882019270163?text=Halo%2C%20saya%20ingin%20konsultasi%20perjalanan%20travel%20PP." target="_blank" rel="noopener">Konsultasi perjalanan <span>↗</span></a><a class="btn btn-ghost" href="#rute">Jelajahi rute <span>↓</span></a></div>
<div class="hero-proof"><span><b>PP</b><small>Perjalanan pulang-pergi</small></span><span><b>Door to door</b><small>Permintaan penjemputan</small></span><span><b>Konfirmasi</b><small>Jadwal & tarif oleh admin</small></span></div></div>
<div class="hero-art"><div class="art-glow"></div><div class="route-card"><span class="route-label">RANCANG PERJALANAN</span><div class="route-point"><span class="point-dot"></span><div><small>AREA ASAL</small><b>BRALINGMASCAKEB</b></div></div><div class="route-line"></div><div class="route-point"><span class="point-dot point-end"></span><div><small>AREA TUJUAN</small><b>JABODETABEK • JAWA • BALI</b></div></div><div class="route-bottom"><span>Rute sesuai kebutuhan Anda</span><span>↗</span></div></div><div class="floating-chip">✦ Perjalanan terencana</div></div></section>
<section class="trust-strip"><span>MITRA PERJALANAN ANDA</span><b>Antar kota</b><b>Antar provinsi</b><b>Travel PP</b><b>Carter & rental</b></section>
<section class="section" id="layanan"><div class="section-heading"><span class="eyebrow">LAYANAN KAMI</span><h2>Satu mitra untuk berbagai kebutuhan perjalanan.</h2><p>Ceritakan kebutuhan perjalanan Anda. Tim kami akan membantu memeriksa pilihan layanan, rute, jadwal, dan estimasi biaya.</p></div>
<div class="service-grid"><article class="service-card"><span class="service-icon">↔</span><h3>Travel antar kota PP</h3><p>Permintaan perjalanan pulang-pergi dari kawasan BRALINGMASCAKEB ke berbagai kota tujuan.</p></article><article class="service-card"><span class="service-icon">⌖</span><h3>Antar-jemput door to door</h3><p>Ajukan lokasi jemput dan antar. Jangkauan serta titik layanan dikonfirmasi sebelum pemesanan.</p></article><article class="service-card"><span class="service-icon">▣</span><h3>Carter kendaraan</h3><p>Perjalanan privat untuk keluarga, rombongan, kebutuhan kerja, maupun agenda khusus.</p></article><article class="service-card"><span class="service-icon">✧</span><h3>Rental mobil & driver</h3><p>Permintaan kendaraan beserta pengemudi sesuai tujuan dan durasi penggunaan.</p></article><article class="service-card"><span class="service-icon">▤</span><h3>Hiace & ELF</h3><p>Opsi kendaraan untuk perjalanan grup, dengan jenis armada dan ketersediaan dikonfirmasi admin.</p></article><article class="service-card"><span class="service-icon">⌁</span><h3>Wisata & rombongan</h3><p>Bantuan transportasi untuk wisata, acara keluarga, kunjungan, dan perjalanan bersama.</p></article></div></section>
<section class="route-section" id="rute"><div class="section-heading"><span class="eyebrow">JELAJAHI RUTE</span><h2>Rute perjalanan pulang-pergi.</h2><p>Pilih kota asal dan tujuan untuk melihat halaman informasi rute. Semua perjalanan mengikuti konfirmasi layanan, jadwal, titik jemput, dan tarif dari admin.</p></div><div class="route-groups"><div class="origin-panel"><small>AREA ASAL UTAMA</small><h3>BRALINGMASCAKEB</h3><p>Banjarnegara · Purbalingga · Banyumas · Cilacap · Kebumen</p><span class="origin-symbol">⌁</span></div><div class="destination-panel"><small>AREA TUJUAN</small><div class="destination-tags"><span>Jabodetabek</span><span>Jawa Barat</span><span>Jawa Tengah</span><span>Jawa Timur</span><span>Bali</span></div><div class="route-links">${origins.map(origin=>`<a href="/rute-dari/${slug(origin)}/">Semua rute dari ${escapeHtml(origin)} <span>↗</span></a>`).join("")}</div></div></div></section>

<section class="section fleet-section" id="armada"><div class="section-heading"><span class="eyebrow">PILIHAN ARMADA</span><h2>Kendaraan menyesuaikan kebutuhan perjalanan.</h2><p>Jenis kendaraan berikut merupakan pilihan layanan yang dapat dikonsultasikan. Unit, kapasitas aktual, dan ketersediaan harus dikonfirmasi sebelum pemesanan.</p></div><div class="fleet-grid">
<article class="fleet-card"><span class="fleet-type">TRAVEL & CARTER</span><h3>Hiace Commuter</h3><p>Kapasitas referensi 14–15 penumpang. Cocok untuk perjalanan keluarga dan rombongan kecil.</p><b>Konfirmasi unit & kapasitas</b></article>
<article class="fleet-card"><span class="fleet-type">TRAVEL & CARTER</span><h3>Hiace Premio</h3><p>Kapasitas referensi 11–14 penumpang. Pilihan perjalanan grup dengan kabin nyaman.</p><b>Konfirmasi unit & kapasitas</b></article>
<article class="fleet-card"><span class="fleet-type">KELUARGA & PRIVAT</span><h3>Innova Zenix / Reborn</h3><p>Opsi kendaraan keluarga atau perjalanan privat sesuai kebutuhan perjalanan.</p><b>Konfirmasi unit & kapasitas</b></article>
<article class="fleet-card"><span class="fleet-type">ROMBONGAN</span><h3>ELF Microbus</h3><p>Untuk permintaan perjalanan bersama dengan jumlah penumpang lebih banyak.</p><b>Konfirmasi unit & kapasitas</b></article>
<article class="fleet-card"><span class="fleet-type">WISATA & GRUP</span><h3>Medium Bus</h3><p>Permintaan transportasi wisata, acara, dan rombongan sesuai rencana perjalanan.</p><b>Konfirmasi unit & kapasitas</b></article>
<article class="fleet-card"><span class="fleet-type">WISATA & GRUP</span><h3>Big Bus Pariwisata</h3><p>Termasuk pilihan bus pariwisata Jetbus 5 kapasitas referensi 50 seat untuk kebutuhan rombongan.</p><b>Konfirmasi unit & kapasitas</b></article>
</div><p class="fleet-note">Pilihan kendaraan lain seperti Avanza, Calya, Luxio, dan APV dapat ditanyakan kepada admin. Armada pariwisata disesuaikan dengan kebutuhan rombongan.</p></section>
<section class="process-section"><div class="section-heading"><span class="eyebrow">CARA PEMESANAN</span><h2>Empat langkah merencanakan perjalanan.</h2><p>Proses konsultasi dibuat sederhana agar kebutuhan perjalanan dapat diperiksa sebelum ada konfirmasi.</p></div><div class="process-grid"><article><span>01</span><h3>Kirim detail perjalanan</h3><p>Isi rute, tanggal pergi dan pulang, jumlah penumpang, serta titik jemput.</p></article><article><span>02</span><h3>Admin memeriksa permintaan</h3><p>Tim memeriksa cakupan layanan, kebutuhan kendaraan, dan kemungkinan jadwal.</p></article><article><span>03</span><h3>Terima informasi tarif</h3><p>Admin menyampaikan estimasi atau penawaran sesuai detail perjalanan.</p></article><article><span>04</span><h3>Konfirmasi pemesanan</h3><p>Pemesanan berlaku setelah detail, tarif, dan ketersediaan disepakati.</p></article></div></section>
<section class="section booking-section" id="pemesanan"><div class="section-heading"><span class="eyebrow">KONSULTASI PERJALANAN</span><h2>Ceritakan rute yang Anda butuhkan.</h2><p>Lengkapi informasi awal. Formulir akan menyiapkan pesan WhatsApp untuk dikirim kepada admin. Pengiriman pesan dan konfirmasi tetap dilakukan oleh Anda dan admin.</p></div><form class="booking-form" id="booking-form">
<label>Nama Anda<input name="nama" autocomplete="name" placeholder="Nama pemesan" required></label>
<label>Nomor WhatsApp<input name="telepon" inputmode="tel" autocomplete="tel" placeholder="Nomor yang bisa dihubungi" required></label>
<label>Asal perjalanan<select name="asal" required><option value="">Pilih wilayah asal</option><option>Banjarnegara</option><option>Purbalingga</option><option>Banyumas / Purwokerto</option><option>Cilacap</option><option>Kebumen</option><option>Kota lain di Jawa / Bali</option></select></label>
<label>Tujuan perjalanan<input name="tujuan" placeholder="Kota / kabupaten tujuan" required></label>
<label>Tanggal berangkat<input name="pergi" type="date" required></label>
<label>Tanggal kembali<input name="pulang" type="date"></label>
<label>Jumlah penumpang<input name="penumpang" type="number" min="1" max="100" value="1" required></label>
<label>Jenis layanan<select name="layanan" required><option value="">Pilih layanan</option><option>Travel pulang-pergi</option><option>Travel satu arah</option><option>Carter kendaraan</option><option>Rental mobil + driver</option><option>Hiace / ELF</option><option>Bus pariwisata</option><option>Wisata / rombongan</option><option>Tiket pesawat / kapal</option></select></label>
<label class="full-field">Titik jemput dan alamat tujuan<textarea name="lokasi" rows="3" placeholder="Tuliskan alamat atau patokan lokasi penjemputan dan tujuan"></textarea></label>
<label class="full-field">Catatan tambahan<textarea name="catatan" rows="3" placeholder="Bagasi, kebutuhan khusus, atau informasi lain (opsional)"></textarea></label>
<button class="btn btn-primary full-field" type="submit">Siapkan pesan WhatsApp <span>↗</span></button>
<p class="form-note full-field">Dengan mengirim pesan, Anda meminta admin memeriksa permintaan. Formulir ini belum merupakan pemesanan atau konfirmasi kursi, kendaraan, jadwal, maupun tarif.</p>
</form></section>
<section class="faq-section"><div class="section-heading"><span class="eyebrow">PERTANYAAN UMUM</span><h2>Informasi sebelum memesan.</h2></div><div class="faq-list">
<details><summary>Apakah semua rute di website pasti tersedia setiap hari?</summary><p>Tidak. Halaman rute menunjukkan tujuan yang dapat dikonsultasikan. Jadwal dan kemampuan melayani perjalanan harus diperiksa oleh admin.</p></details>
<details><summary>Apakah bisa memesan perjalanan pulang-pergi?</summary><p>Bisa mengajukan permintaan perjalanan PP. Sampaikan tanggal pergi dan tanggal kembali agar admin dapat memeriksa permintaan tersebut.</p></details>
<details><summary>Apakah tersedia layanan jemput dari alamat rumah?</summary><p>Anda dapat mengajukan penjemputan dari alamat tertentu. Cakupan area dan kemungkinan penjemputan perlu dikonfirmasi terlebih dahulu.</p></details>
<details><summary>Bagaimana mengetahui harga perjalanan?</summary><p>Tarif bergantung pada rute, tanggal, jumlah penumpang, jenis kendaraan, dan titik layanan. Mintalah penawaran kepada admin untuk memperoleh harga final.</p></details>
<details><summary>Apakah bisa carter Hiace, ELF, atau bus?</summary><p>Anda dapat mengajukan kebutuhan carter atau rombongan. Jenis kendaraan, kapasitas, jadwal, dan ketersediaan akan dikonfirmasi admin.</p></details>
<details><summary>Apakah website ini menerima pembayaran langsung?</summary><p>Belum. Website ini menyiapkan konsultasi melalui WhatsApp. Ikuti instruksi pembayaran hanya setelah menerima konfirmasi resmi dari admin.</p></details>
</div></section>
<section class="section split-section" id="tentang"><div><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>Informasi jelas sebelum Anda berangkat.</h2></div><div><p>Kami mengutamakan komunikasi yang jelas sejak konsultasi. Sampaikan tanggal perjalanan, jumlah penumpang, kota asal, tujuan, serta kebutuhan perjalanan pulang-pergi.</p><p><b>Catatan pemesanan:</b> informasi rute di website merupakan referensi permintaan perjalanan, bukan jaminan keberangkatan atau ketersediaan armada. Jadwal, titik layanan, jenis kendaraan, dan harga final wajib dikonfirmasi oleh admin.</p><a class="text-link" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%2C%20saya%20ingin%20memastikan%20rute%20dan%20jadwal." target="_blank" rel="noopener">Tanyakan detail perjalanan ↗</a></div></section>
<section class="cta-section"><span class="eyebrow">SIAP MERENCANAKAN PERJALANAN?</span><h2>Ceritakan rute PP yang Anda butuhkan.</h2><p>Konsultasikan tanggal, jumlah penumpang, titik jemput, dan tujuan melalui WhatsApp.</p><a class="btn btn-light" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20konsultasi%20rute%20travel%20PP." target="_blank" rel="noopener">Hubungi Mitra Abadi ↗</a></section>`;
fs.writeFileSync(path.join(out,"index.html"),page({title:"Mitra Abadi Transport | Travel PP BRALINGMASCAKEB ke Jabodetabek, Jawa & Bali",description:"Konsultasi travel pulang-pergi dari BRALINGMASCAKEB menuju Jabodetabek, Jawa Barat, Jawa Tengah, Jawa Timur, dan Bali. Tanya rute, jadwal, dan tarif.",canonical:domain+"/",body:homeBody}));

const routeUrls = [];
const makeRoutePage = (from, to, province) => {
  const routeSlug = slug(from+"-ke-"+to);
  const url = domain+"/rute/"+routeSlug+"/";
  if (routeUrls.includes(url)) return;
  routeUrls.push(url);
  const title = `Travel PP ${from} ke ${to} | Mitra Abadi Transport`;
  const description = `Informasi permintaan perjalanan pulang-pergi dari ${from} menuju ${to}, ${province}. Konsultasikan tanggal, titik jemput, jumlah penumpang, jadwal dan tarif kepada Mitra Abadi Transport.`;
  const body = `<section class="route-hero"><a class="back-link" href="/#rute">← Kembali ke daftar rute</a><span class="eyebrow">INFORMASI RUTE PERJALANAN</span><h1>Travel <em>${escapeHtml(from)} → ${escapeHtml(to)}</em></h1><p>Informasi konsultasi perjalanan pulang-pergi dari ${escapeHtml(from)} menuju ${escapeHtml(to)}, ${escapeHtml(province)}, bersama Mitra Abadi Transport.</p><a class="btn btn-primary" href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo Mitra Abadi Transport, saya ingin bertanya permintaan travel PP "+from+" ke "+to+". Mohon info jadwal, titik jemput, dan tarif.")}" target="_blank" rel="noopener">Tanyakan rute ini ↗</a><a class="text-link reverse-route-link" href="/rute/${slug(to+"-ke-"+from)}/">Lihat informasi arah sebaliknya ↗</a></section><section class="section route-detail"><div class="route-detail-card"><span>ASAL</span><b>${escapeHtml(from)}</b><i>↕</i><span>TUJUAN</span><b>${escapeHtml(to)}, ${escapeHtml(province)}</b></div><div><h2>Rencanakan perjalanan pulang-pergi</h2><p>Anda dapat menghubungi admin untuk menyampaikan tanggal perjalanan pergi dan pulang, jumlah penumpang, alamat penjemputan, serta alamat tujuan. Tim akan membantu memeriksa apakah permintaan perjalanan dapat dilayani.</p><h3>Informasi yang perlu disiapkan</h3><ul><li>Tanggal dan perkiraan waktu perjalanan pergi serta pulang.</li><li>Jumlah penumpang dan kebutuhan bagasi.</li><li>Alamat atau titik penjemputan dan pengantaran.</li><li>Kebutuhan kendaraan atau layanan tambahan.</li></ul><p><b>Jadwal, ketersediaan kendaraan, cakupan penjemputan, dan tarif final harus dikonfirmasi oleh admin.</b> Halaman ini bukan konfirmasi jadwal atau ketersediaan kursi.</p><a class="text-link" href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo, saya ingin konsultasi travel PP "+from+" - "+to+".")}" target="_blank" rel="noopener">Konsultasi melalui WhatsApp ↗</a></div></section>`;
  const dir = path.join(out,"rute",routeSlug); fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),page({title,description,canonical:url,body}));
};
for (const origin of origins) {
  for (const [destination,province] of destinations) {
    const normalizedDestination = destination.replace(/^Kabupaten |^Kota /,"");
    if (normalizedDestination.toLowerCase() === origin.toLowerCase()) continue;
    makeRoutePage(origin, destination, province);
    makeRoutePage(destination, origin, "BRALINGMASCAKEB");
  }
}
const hubUrls = [];
for (const origin of origins) {
  const hubSlug = slug(origin);
  const hubUrl = domain+"/rute-dari/"+hubSlug+"/";
  hubUrls.push(hubUrl);
  const links = destinations.filter(([destination]) => destination.replace(/^Kabupaten |^Kota /,"").toLowerCase() !== origin.toLowerCase()).map(([destination]) => {
    const out = "/rute/"+slug(origin+"-ke-"+destination)+"/";
    const back = "/rute/"+slug(destination+"-ke-"+origin)+"/";
    return "<a href=\""+out+"\">"+escapeHtml(origin)+" → "+escapeHtml(destination)+"</a><a href=\""+back+"\">"+escapeHtml(destination)+" → "+escapeHtml(origin)+"</a>";
  }).join("");
  const hubBody = '<section class="route-hero"><a class="back-link" href="/#rute">← Kembali</a><span class="eyebrow">DIREKTORI RUTE DUA ARAH</span><h1>Semua rute travel PP dari <em>'+escapeHtml(origin)+'</em></h1><p>Daftar rute pergi dan pulang dari '+escapeHtml(origin)+' menuju seluruh kabupaten/kota di Jabodetabek, Pulau Jawa, dan Bali, serta arah sebaliknya.</p></section><section class="section"><div class="section-heading"><h2>Pilih kota asal dan tujuan.</h2><p>Jadwal, cakupan layanan, dan tarif wajib dikonfirmasi admin.</p></div><div class="route-links">'+links+'</div></section>';
  const dir = path.join(out,"rute-dari",hubSlug); fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),page({title:"Semua Rute Travel PP dari "+origin+" | Mitra Abadi Transport",description:"Direktori rute dua arah dari "+origin+" ke seluruh Jabodetabek, Jawa, Bali, dan sebaliknya.",canonical:hubUrl,body:hubBody}));
}
const privacyBody = `<section class="route-hero"><span class="eyebrow">INFORMASI</span><h1>Kebijakan <em>Privasi</em></h1><p>Kami menghargai informasi yang Anda sampaikan saat menghubungi Mitra Abadi Transport.</p></section><section class="section prose"><h2>Informasi yang Anda berikan</h2><p>Jika Anda menghubungi kami melalui WhatsApp, telepon, atau email, Anda dapat menyampaikan nama, nomor kontak, detail perjalanan, dan informasi lain yang diperlukan untuk menanggapi permintaan Anda.</p><h2>Penggunaan informasi</h2><p>Informasi digunakan untuk menanggapi pertanyaan, memeriksa permintaan layanan, dan membantu proses pemesanan. Jangan mengirimkan informasi sensitif yang tidak diperlukan.</p><h2>Kontak</h2><p>PT MBAREP JAYA TRANS — <a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a>.</p></section>`;
fs.mkdirSync(path.join(out,"kebijakan-privasi"),{recursive:true});
fs.writeFileSync(path.join(out,"kebijakan-privasi","index.html"),page({title:"Kebijakan Privasi | Mitra Abadi Transport",description:"Kebijakan privasi Mitra Abadi Transport.",canonical:domain+"/kebijakan-privasi/",body:privacyBody}));
fs.writeFileSync(path.join(out,"404.html"),page({title:"Halaman tidak ditemukan | Mitra Abadi Transport",description:"Halaman yang Anda cari tidak ditemukan.",canonical:domain+"/404.html",robots:"noindex,follow",body:`<section class="route-hero"><span class="eyebrow">404</span><h1>Halaman tidak <em>ditemukan.</em></h1><p>Silakan kembali ke halaman utama untuk menemukan informasi layanan dan rute.</p><a class="btn btn-primary" href="/">Kembali ke beranda</a></section>`}));
const urls = [domain+"/",domain+"/kebijakan-privasi/",...hubUrls,...routeUrls];
fs.writeFileSync(path.join(out,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(out,"robots.txt"),`User-agent: *\nAllow: /\nSitemap: ${domain}/sitemap.xml\n`);
console.log(`Built ${urls.length} indexable URLs into dist/.`);
