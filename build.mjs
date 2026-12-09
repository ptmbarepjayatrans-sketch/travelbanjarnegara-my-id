import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, "public"), out, { recursive: true });

const brand = "Mitra Abadi Transport";
const domain = "https://travelbanjarnegara.my.id";
const origins = ["Banjarnegara","Purbalingga","Purwokerto","Cilacap","Kebumen"];
const destinations = [
  ["Jakarta","DKI Jakarta"],["Bogor","Jawa Barat"],["Depok","Jawa Barat"],["Tangerang","Banten"],["Bekasi","Jawa Barat"],
  ["Bandung","Jawa Barat"],["Cirebon","Jawa Barat"],["Semarang","Jawa Tengah"],["Yogyakarta","DI Yogyakarta"],["Surabaya","Jawa Timur"],
  ["Malang","Jawa Timur"],["Denpasar","Bali"]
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
<meta name="theme-color" content="#101827"><meta property="og:type" content="website"><meta property="og:site_name" content="${brand}">
<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${canonical}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${css}">
<script defer src="${js}"></script>
</head><body>
<header class="site-header"><a class="brand" href="/" aria-label="${brand}"><span class="brand-mark">MA</span><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></a>
<button class="menu-toggle" aria-label="Buka menu" aria-expanded="false">☰</button>
<nav class="nav"><a href="/#layanan">Layanan</a><a href="/#rute">Rute PP</a><a href="/#tentang">Tentang</a><a class="nav-cta" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20bertanya%20layanan%20travel%20PP." target="_blank" rel="noopener">Tanya via WhatsApp ↗</a></nav></header>
<main>${body}</main>
<footer class="footer"><div><a class="brand footer-brand" href="/"><span class="brand-mark">MA</span><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></a><p>Solusi Perjalanan Aman, Nyaman, dan Terpercaya.</p></div><div><b>Hubungi kami</b><p><a href="tel:+62882019270163">0882-0192-70163</a><br><a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a><br>Berta, Susukan, Banjarnegara, Jawa Tengah 53475</p></div><div><b>Informasi</b><p><a href="/#layanan">Layanan</a><br><a href="/#rute">Rute perjalanan</a><br><a href="/kebijakan-privasi/">Kebijakan Privasi</a></p></div><p class="copyright">© ${new Date().getFullYear()} PT MBAREP JAYA TRANS. Mitra Abadi Transport.</p></footer>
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
<section class="route-section" id="rute"><div class="section-heading"><span class="eyebrow">JELAJAHI RUTE</span><h2>Rute perjalanan pulang-pergi.</h2><p>Pilih kota asal dan tujuan untuk melihat halaman informasi rute. Semua perjalanan mengikuti konfirmasi layanan, jadwal, titik jemput, dan tarif dari admin.</p></div><div class="route-groups"><div class="origin-panel"><small>AREA ASAL UTAMA</small><h3>BRALINGMASCAKEB</h3><p>Banjarnegara · Purbalingga · Banyumas · Cilacap · Kebumen</p><span class="origin-symbol">⌁</span></div><div class="destination-panel"><small>AREA TUJUAN</small><div class="destination-tags"><span>Jabodetabek</span><span>Jawa Barat</span><span>Jawa Tengah</span><span>Jawa Timur</span><span>Bali</span></div><div class="route-links">${destinations.map(([city])=>`<a href="/rute/${slug("banjarnegara-ke-"+city)}/">Banjarnegara ↔ ${escapeHtml(city)} <span>↗</span></a>`).join("")}</div></div></div></section>
<section class="section split-section" id="tentang"><div><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>Informasi jelas sebelum Anda berangkat.</h2></div><div><p>Kami mengutamakan komunikasi yang jelas sejak konsultasi. Sampaikan tanggal perjalanan, jumlah penumpang, kota asal, tujuan, serta kebutuhan perjalanan pulang-pergi.</p><p><b>Catatan pemesanan:</b> informasi rute di website merupakan referensi permintaan perjalanan, bukan jaminan keberangkatan atau ketersediaan armada. Jadwal, titik layanan, jenis kendaraan, dan harga final wajib dikonfirmasi oleh admin.</p><a class="text-link" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%2C%20saya%20ingin%20memastikan%20rute%20dan%20jadwal." target="_blank" rel="noopener">Tanyakan detail perjalanan ↗</a></div></section>
<section class="cta-section"><span class="eyebrow">SIAP MERENCANAKAN PERJALANAN?</span><h2>Ceritakan rute PP yang Anda butuhkan.</h2><p>Konsultasikan tanggal, jumlah penumpang, titik jemput, dan tujuan melalui WhatsApp.</p><a class="btn btn-light" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20konsultasi%20rute%20travel%20PP." target="_blank" rel="noopener">Hubungi Mitra Abadi ↗</a></section>`;
fs.writeFileSync(path.join(out,"index.html"),page({title:"Mitra Abadi Transport | Travel PP BRALINGMASCAKEB ke Jabodetabek, Jawa & Bali",description:"Konsultasi travel pulang-pergi dari BRALINGMASCAKEB menuju Jabodetabek, Jawa Barat, Jawa Tengah, Jawa Timur, dan Bali. Tanya rute, jadwal, dan tarif.",canonical:domain+"/",body:homeBody}));

const routeUrls = [];
for (const origin of origins) for (const [city,province] of destinations) {
  const routeSlug = slug(origin+"-ke-"+city);
  const url = domain+"/rute/"+routeSlug+"/";
  routeUrls.push(url);
  const title = `Travel PP ${origin} ke ${city} | Mitra Abadi Transport`;
  const description = `Informasi permintaan travel pulang-pergi dari ${origin} menuju ${city}, ${province}. Konsultasikan tanggal, titik jemput, jumlah penumpang, jadwal dan tarif kepada Mitra Abadi Transport.`;
  const body = `<section class="route-hero"><a class="back-link" href="/#rute">← Kembali ke daftar rute</a><span class="eyebrow">INFORMASI RUTE PERJALANAN</span><h1>Travel PP <em>${escapeHtml(origin)} ↔ ${escapeHtml(city)}</em></h1><p>Informasi konsultasi perjalanan pulang-pergi dari ${escapeHtml(origin)} menuju ${escapeHtml(city)}, ${escapeHtml(province)}, bersama Mitra Abadi Transport.</p><a class="btn btn-primary" href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo Mitra Abadi Transport, saya ingin bertanya permintaan travel PP "+origin+" ke "+city+". Mohon info jadwal, titik jemput, dan tarif.")}" target="_blank" rel="noopener">Tanyakan rute ini ↗</a></section><section class="section route-detail"><div class="route-detail-card"><span>ASAL</span><b>${escapeHtml(origin)}</b><i>↕</i><span>TUJUAN</span><b>${escapeHtml(city)}, ${escapeHtml(province)}</b></div><div><h2>Rencanakan perjalanan pulang-pergi</h2><p>Anda dapat menghubungi admin untuk menyampaikan tanggal berangkat dan pulang, jumlah penumpang, alamat penjemputan, serta alamat tujuan. Tim akan membantu memeriksa apakah permintaan perjalanan dapat dilayani.</p><h3>Informasi yang perlu disiapkan</h3><ul><li>Tanggal dan perkiraan waktu perjalanan pergi serta pulang.</li><li>Jumlah penumpang dan kebutuhan bagasi.</li><li>Alamat atau titik penjemputan dan pengantaran.</li><li>Kebutuhan kendaraan atau layanan tambahan.</li></ul><p><b>Jadwal, ketersediaan kendaraan, cakupan penjemputan, dan tarif final harus dikonfirmasi oleh admin.</b> Halaman ini bukan konfirmasi jadwal atau ketersediaan kursi.</p><a class="text-link" href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo, saya ingin konsultasi travel PP "+origin+" - "+city+".")}" target="_blank" rel="noopener">Konsultasi melalui WhatsApp ↗</a></div></section>`;
  const dir = path.join(out,"rute",routeSlug); fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),page({title,description,canonical:url,body}));
}
const privacyBody = `<section class="route-hero"><span class="eyebrow">INFORMASI</span><h1>Kebijakan <em>Privasi</em></h1><p>Kami menghargai informasi yang Anda sampaikan saat menghubungi Mitra Abadi Transport.</p></section><section class="section prose"><h2>Informasi yang Anda berikan</h2><p>Jika Anda menghubungi kami melalui WhatsApp, telepon, atau email, Anda dapat menyampaikan nama, nomor kontak, detail perjalanan, dan informasi lain yang diperlukan untuk menanggapi permintaan Anda.</p><h2>Penggunaan informasi</h2><p>Informasi digunakan untuk menanggapi pertanyaan, memeriksa permintaan layanan, dan membantu proses pemesanan. Jangan mengirimkan informasi sensitif yang tidak diperlukan.</p><h2>Kontak</h2><p>PT MBAREP JAYA TRANS — <a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a>.</p></section>`;
fs.mkdirSync(path.join(out,"kebijakan-privasi"),{recursive:true});
fs.writeFileSync(path.join(out,"kebijakan-privasi","index.html"),page({title:"Kebijakan Privasi | Mitra Abadi Transport",description:"Kebijakan privasi Mitra Abadi Transport.",canonical:domain+"/kebijakan-privasi/",body:privacyBody}));
fs.writeFileSync(path.join(out,"404.html"),page({title:"Halaman tidak ditemukan | Mitra Abadi Transport",description:"Halaman yang Anda cari tidak ditemukan.",canonical:domain+"/404.html",robots:"noindex,follow",body:`<section class="route-hero"><span class="eyebrow">404</span><h1>Halaman tidak <em>ditemukan.</em></h1><p>Silakan kembali ke halaman utama untuk menemukan informasi layanan dan rute.</p><a class="btn btn-primary" href="/">Kembali ke beranda</a></section>`}));
const urls = [domain+"/",domain+"/kebijakan-privasi/",...routeUrls];
fs.writeFileSync(path.join(out,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(out,"robots.txt"),`User-agent: *\nAllow: /\nDisallow: /assets/\nSitemap: ${domain}/sitemap.xml\n`);
console.log(`Built ${urls.length} indexable URLs into dist/.`);
