const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const regionGuides = {
  "Daerah Khusus Ibukota Jakarta": {
    summary: "Area perkotaan padat dengan banyak pilihan titik jemput seperti rumah, gedung, hotel, kantor, dan simpul transportasi. Alamat perlu menyebut nama gedung, pintu masuk, serta titik temu yang mudah dikenali.",
    checks: ["Cantumkan nama gedung, jalan, nomor, kelurahan, dan titik masuk atau lobi yang benar.", "Sediakan waktu cadangan untuk kepadatan lalu lintas dan pembatasan akses di area tertentu.", "Pastikan titik temu kendaraan tidak berada di area yang dilarang berhenti atau parkir."]
  },
  "Banten": {
    summary: "Tujuan dapat berupa kawasan perkotaan, permukiman, kawasan industri, maupun area pesisir. Titik akhir dan akses kendaraan perlu diperjelas agar rencana perjalanan sesuai kebutuhan.",
    checks: ["Sebutkan nama kawasan, gerbang, gedung, atau patokan alamat yang tepat.", "Konfirmasikan kebutuhan akses ke kawasan industri, perumahan, pelabuhan, atau area khusus.", "Periksa apakah perjalanan memerlukan jalur tol atau memiliki biaya akses tambahan."]
  },
  "Jawa Barat": {
    summary: "Wilayah tujuan memiliki karakter perkotaan, dataran tinggi, kawasan industri, dan kabupaten dengan akses jalan yang berbeda. Titik jemput dan tujuan yang rinci membantu menentukan jalur yang sesuai.",
    checks: ["Tuliskan kecamatan, desa/kelurahan, nama jalan, dan patokan lokasi.", "Sampaikan apabila tujuan berada di kawasan pegunungan, jalan sempit, atau area dengan batas kendaraan.", "Konfirmasikan rute tol, waktu tempuh perkiraan, dan kemungkinan titik temu alternatif."]
  },
  "Jawa Tengah": {
    summary: "Wilayah tujuan dapat berupa pusat kabupaten/kota, kecamatan, kawasan permukiman, maupun area wisata. Penentuan alamat rinci penting karena jarak antarkecamatan dan akses jalan dapat berbeda.",
    checks: ["Lengkapi nama kabupaten/kota, kecamatan, desa/kelurahan, serta patokan lokasi.", "Sampaikan kondisi akses jalan dan apakah kendaraan harus masuk hingga alamat atau bertemu di titik tertentu.", "Konfirmasikan waktu keberangkatan, titik istirahat, dan kebutuhan perjalanan pulang."]
  },
  "Daerah Istimewa Yogyakarta": {
    summary: "Area tujuan mencakup pusat kota, kawasan pendidikan, permukiman, dan wilayah wisata. Detail lokasi membantu menghindari salah titik antar, terutama pada kawasan dengan akses terbatas.",
    checks: ["Cantumkan nama kampus, hotel, objek wisata, jalan, atau titik temu secara spesifik.", "Periksa aturan akses kendaraan dan lokasi berhenti di kawasan ramai atau wisata.", "Sampaikan rencana singgah dan durasi kunjungan jika perjalanan mencakup beberapa lokasi."]
  },
  "Jawa Timur": {
    summary: "Perjalanan menuju Jawa Timur dapat melibatkan jarak antarkota yang panjang serta kondisi akses yang berbeda antara pusat kota dan wilayah kabupaten. Rencana waktu dan titik istirahat perlu dibahas sejak awal.",
    checks: ["Pastikan kota/kabupaten, kecamatan, alamat akhir, dan titik temu sudah tepat.", "Diskusikan jam berangkat, kebutuhan istirahat, dan kemungkinan perjalanan beberapa hari.", "Konfirmasikan jalur, biaya tol, serta kebutuhan layanan pulang-pergi secara terpisah."]
  },
  "Bali": {
    summary: "Perjalanan menuju atau dari Bali dapat melibatkan penyeberangan laut. Pelabuhan, jadwal kapal, ketersediaan penyeberangan, cuaca, dan ketentuan kendaraan harus diperiksa kembali sebelum keberangkatan.",
    checks: ["Pastikan pelabuhan asal dan tujuan serta kebutuhan membawa kendaraan atau penumpang menyeberang.", "Konfirmasikan jadwal dan tiket penyeberangan secara terpisah; jangan menganggapnya otomatis termasuk tarif.", "Sediakan waktu cadangan untuk antrean, proses pelabuhan, dan perubahan operasional penyeberangan."]
  }
};
const endpointGuidance = (name, type, side) => {
  const safeName = escapeHtml(name);
  if (type === "Kecamatan") return {
    title: side === "asal" ? "Menentukan titik jemput kecamatan" : "Menentukan titik antar kecamatan",
    text: "Untuk wilayah " + safeName + ", cantumkan desa atau kelurahan, nama jalan, nomor rumah bila ada, serta patokan yang mudah dikenali. Nama kecamatan saja belum cukup untuk memastikan akses kendaraan sampai alamat.",
    checks: ["Sebutkan desa/kelurahan dan patokan alamat, bukan hanya nama kecamatan.", "Informasikan kondisi jalan lingkungan, lebar akses, dan lokasi berhenti yang aman.", "Jika alamat sulit ditemukan, tentukan titik temu yang disepakati bersama admin."]
  };
  if (type === "Kabupaten" || type === "Kota" || type === "Wilayah") return {
    title: side === "asal" ? "Menentukan titik jemput wilayah" : "Menentukan titik antar wilayah",
    text: "Wilayah " + safeName + " dapat mencakup beberapa kecamatan dengan akses yang berbeda. Lengkapi kecamatan, desa atau kelurahan, jalan, dan patokan agar titik perjalanan tidak hanya mengacu pada pusat kabupaten/kota.",
    checks: ["Pastikan kecamatan dan desa/kelurahan tujuan sudah benar.", "Kirim patokan atau tautan pin lokasi bila tersedia.", "Konfirmasikan apakah kendaraan dapat masuk sampai alamat atau perlu titik temu."]
  };
  if (type === "Provinsi") return {
    title: side === "asal" ? "Menentukan kota asal dalam provinsi" : "Menentukan kota tujuan dalam provinsi",
    text: "Nama " + safeName + " menunjukkan wilayah provinsi yang luas, bukan satu alamat penjemputan atau pengantaran. Sebutkan kabupaten/kota dan kecamatan yang sebenarnya agar jarak serta cakupan layanan dapat diperiksa.",
    checks: ["Tentukan kabupaten/kota di dalam provinsi.", "Lengkapi kecamatan, desa/kelurahan, dan patokan alamat.", "Jangan memakai nama provinsi sebagai satu-satunya titik untuk menghitung biaya final."]
  };
  return {
    title: side === "asal" ? "Memastikan titik awal perjalanan" : "Memastikan titik akhir perjalanan",
    text: "Untuk " + safeName + ", pastikan nama kabupaten/kota, kecamatan, dan alamat akhir sesuai lokasi yang benar. Titik pusat wilayah pada peta hanya gambaran awal, bukan alamat jemput atau antar.",
    checks: ["Lengkapi alamat sampai tingkat jalan atau patokan lokasi.", "Pastikan titik berhenti aman dan dapat dijangkau kendaraan.", "Konfirmasikan perubahan titik jemput atau tujuan sebelum perjalanan."]
  };
};
const buildRouteContext = route => {
  const guide = regionGuides[route.province] || {
    summary: "Akses menuju wilayah ini perlu diperiksa dari alamat sebenarnya. Nama provinsi atau kabupaten/kota tidak otomatis menunjukkan titik jemput, jalur kendaraan, atau cakupan layanan.",
    checks: ["Lengkapi alamat asal dan tujuan sampai tingkat kecamatan, desa/kelurahan, jalan, atau patokan lokasi.", "Sampaikan jumlah penumpang, bagasi, tanggal, serta kebutuhan perjalanan pulang dan pergi.", "Minta admin memeriksa akses kendaraan, cakupan layanan, biaya tambahan, dan tarif final."]
  };
  const from = escapeHtml(route.from), to = escapeHtml(route.to), province = escapeHtml(route.province);
  const origin = endpointGuidance(route.from, route.fromType, "asal");
  const destination = endpointGuidance(route.to, route.toType, "tujuan");
  const list = items => items.map(item => "<li>" + escapeHtml(item) + "</li>").join("");
  const crossProvince = route.province !== "Jawa Tengah";
  const transferNote = route.province === "Bali"
    ? "Rute tujuan berada di Bali. Perjalanan dapat melibatkan penyeberangan laut; pelabuhan, jadwal, tiket, ketentuan kendaraan, cuaca, dan biaya penyeberangan wajib diperiksa terpisah sebelum keberangkatan."
    : crossProvince
      ? "Rute ini melintasi wilayah provinsi dari titik asal di Jawa Tengah menuju " + province + ". Jalur, kebutuhan singgah, biaya tol, dan kemungkinan biaya lintas wilayah perlu dikonfirmasi berdasarkan alamat sebenarnya."
      : "Rute ini berada dalam wilayah Jawa Tengah. Meski berada di provinsi yang sama, jarak dan akses dapat berbeda menurut kecamatan serta alamat akhir.";
  return '<section class="section route-local-context" id="panduan-wilayah"><div class="section-heading"><span class="eyebrow">PANDUAN KHUSUS RUTE</span><h2>Panduan perjalanan ' + from + ' menuju ' + to + '.</h2><p>Halaman ini membahas permintaan perjalanan pulang-pergi dari <strong>' + from + '</strong> (' + escapeHtml(route.fromType || "wilayah") + ') menuju <strong>' + to + '</strong> (' + escapeHtml(route.toType || "wilayah") + '), dengan wilayah tujuan di <strong>' + province + '</strong>. Informasi titik awal dan titik akhir dibedakan agar alamat tidak tertukar saat meminta penawaran.</p></div><div class="route-context-grid"><article><h3>' + escapeHtml(origin.title) + '</h3><p>' + escapeHtml(origin.text) + '</p><ul>' + list(origin.checks) + '</ul></article><article><h3>' + escapeHtml(destination.title) + '</h3><p>' + escapeHtml(destination.text) + '</p><ul>' + list(destination.checks) + '</ul></article><article><h3>Karakter perjalanan rute ini</h3><p>' + escapeHtml(guide.summary) + '</p><p>' + escapeHtml(transferNote) + '</p><ul>' + list(guide.checks) + '</ul></article><article><h3>Data untuk penawaran PP</h3><p>Untuk perjalanan ' + from + ' ↔ ' + to + ', siapkan tanggal pergi dan pulang, alamat jemput di ' + from + ', alamat antar di ' + to + ', jumlah penumpang, ukuran bagasi, kebutuhan singgah, dan jenis layanan. Admin akan memeriksa cakupan layanan, akses jalan, jadwal, ketersediaan armada, biaya tambahan, serta harga final sebelum pesanan disetujui.</p></article></div><p class="route-context-note">Peta dan informasi wilayah merupakan bahan perencanaan awal. Tidak ada jaminan jadwal, ketersediaan kendaraan, waktu tempuh, atau harga final sebelum admin memeriksa alamat dan mengonfirmasi pesanan.</p></section>';
}
const buildTourSection = (route, tourismIndex) => {
  const items = Array.isArray(tourismIndex?.[route.province]) ? tourismIndex[route.province] : [];
  const cards = items.map(item => {
    const message = "Halo Mitra Abadi Transport, saya ingin konsultasi wisata " + item.name + " untuk rute " + route.from + " ke " + route.to + ". Mohon info itinerary dan penawaran.";
    return '<article class="tour-card"><div class="tour-copy"><span class="eyebrow">' + escapeHtml(item.category || "Destinasi") + '</span><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.description) + '</p><a href="https://wa.me/62882019270163?text=' + encodeURIComponent(message) + '" target="_blank" rel="noopener">Konsultasikan tujuan ini ↗</a></div></article>';
  }).join("");
  const intro = items.length
    ? "Pilihan inspirasi wisata di " + route.province + " untuk dipertimbangkan setelah tujuan dan tanggal perjalanan dikonfirmasi."
    : "Sampaikan kota tujuan dan minat perjalanan kepada admin untuk membahas opsi wisata yang sesuai.";
  return '<section class="tour-section"><div class="section-heading"><span class="eyebrow">PAKET WISATA & DESTINASI</span><h2>Inspirasi wisata di ' + escapeHtml(route.province) + '.</h2><p>' + escapeHtml(intro) + ' Destinasi merupakan referensi, bukan paket atau tiket yang otomatis termasuk.</p></div>' + (cards ? '<div class="tour-grid">' + cards + '</div>' : '') + '<p class="tour-disclaimer">Itinerary, transportasi, tiket masuk, penginapan, makan, durasi, dan harga dibahas berdasarkan permintaan serta dikonfirmasi admin. Rekomendasi destinasi bukan konfirmasi ketersediaan paket.</p></section>';
};

export async function onRequest(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || "").split("/").filter(Boolean).join("");
  const routeAliases = {
    "banjarnegara-ke-jakarta": "banjarnegara-ke-kota-administrasi-jakarta-pusat",
    "purbalingga-ke-bandung": "purbalingga-ke-kota-bandung",
    "banyumas-ke-yogyakarta": "banyumas-ke-kota-yogyakarta",
    "cilacap-ke-semarang": "cilacap-ke-kota-semarang",
    "kebumen-ke-surabaya": "kebumen-ke-kota-surabaya",
    "banjarnegara-ke-denpasar": "banjarnegara-ke-kota-denpasar"
  };
  const canonicalSlug = routeAliases[slug];
  if (canonicalSlug) {
    const destination = new URL(request.url);
    destination.pathname = "/rute/" + canonicalSlug + "/";
    return Response.redirect(destination.toString(), 301);
  }
  const asset = (path) => env.ASSETS.fetch(new Request(new URL(path, request.url)));
  const [indexResponse, metaResponse, templateResponse, tourismResponse] = await Promise.all([
    asset("/assets/route-index.json"),
    asset("/assets/route-template-meta.json"),
    asset("/_route-template.html"),
    asset("/assets/route-tourism-index.json")
  ]);
  if (!indexResponse.ok || !metaResponse.ok || !templateResponse.ok || !tourismResponse.ok) {
    return new Response("Halaman rute sedang disiapkan.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  const [routes, meta, template, tourismIndex] = await Promise.all([
    indexResponse.json(),
    metaResponse.json(),
    templateResponse.text(),
    tourismResponse.json()
  ]);
  const route = routes[slug];
  if (!route) {
    return new Response("Halaman rute tidak ditemukan.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const html = template
    .replace('name="robots" content="noindex,nofollow"', 'name="robots" content="index,follow"')
    .replaceAll("__FROM_ENCODED__", encodeURIComponent(route.from))
    .replaceAll("__TO_ENCODED__", encodeURIComponent(route.to))
    .replaceAll("__FROM__", String(route.from).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"))
    .replaceAll("__TO__", String(route.to).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"))
    .replaceAll("__PROVINCE__", String(route.province).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"))
    .replaceAll("__ROUTE_SLUG__", slug)
    .replaceAll("__REVERSE_SLUG__", route.reverseSlug)
    .replaceAll("__ROUTE_HERO_IMAGE__", escapeHtml(route.photo || "/gambar-lokal/01-hero-utama.png"));
  const routeCanonical = new URL("/rute/" + slug + "/", request.url).toString();
  const routeDescription = "Informasi perjalanan PP " + route.from + " dan " + route.to + ", wilayah " + route.province + ". Pilihan waktu travel pagi, siang, sore, dan malam; panduan area, peta jalan, estimasi perjalanan, layanan, serta konfirmasi jadwal dan armada.";
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Travel PP " + route.from + " ↔ " + route.to + " | Mitra Abadi Transport",
    "description": routeDescription,
    "url": routeCanonical,
    "about": { "@type": "Place", "name": route.to, "containedInPlace": { "@type": "AdministrativeArea", "name": route.province } },
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Beranda", "item": new URL("/", request.url).toString() },
        { "@type": "ListItem", "position": 2, "name": "Jaringan Rute", "item": new URL("/#rute", request.url).toString() },
        { "@type": "ListItem", "position": 3, "name": route.from + " ke " + route.to, "item": routeCanonical }
      ]
    }
  };
  const safeSchema = JSON.stringify(schema).replace(/</g, "\\u003c");
  const tourStart = html.indexOf('<section class="tour-section" id="route-tourism-placeholder">');
  const tourEnd = tourStart >= 0 ? html.indexOf("</section>", tourStart) + 10 : -1;
  if (tourStart < 0 || tourEnd <= tourStart) {
    return new Response("Template destinasi rute tidak lengkap.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const htmlWithTour = html.slice(0, tourStart) + buildTourSection(route, tourismIndex) + html.slice(tourEnd);
  const contextStart = htmlWithTour.indexOf('<section class="section route-local-context" id="panduan-wilayah">');
  const contextEnd = contextStart >= 0 ? htmlWithTour.indexOf("</section>", contextStart) + 10 : -1;
  if (contextStart < 0 || contextEnd <= contextStart) {
    return new Response("Template panduan rute tidak lengkap.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const htmlWithContext = htmlWithTour.slice(0, contextStart) + buildRouteContext(route) + htmlWithTour.slice(contextEnd);
  const morningSection = '<section class="section route-morning-guide" id="jadwal-pagi"><div class="section-heading"><span class="eyebrow">PILIHAN JAM PERJALANAN · WIB</span><h2>Jadwal Travel Pagi, Siang, Sore & Malam ' + escapeHtml(route.from) + ' ke ' + escapeHtml(route.to) + '</h2><p>Pilihan jam berikut membantu penumpang menyampaikan waktu yang diinginkan. Urutannya bervariasi secara konsisten untuk setiap rute. Daftar ini bukan jadwal operasional yang sudah dibuka, bukan informasi kursi tersedia, dan bukan jaminan armada berangkat pada setiap jam. Admin memeriksa tanggal, alamat jemput dan tujuan, jalur, operator, serta armada sebelum mengonfirmasi.</p></div><div class="route-context-grid">' + [{label:"Pagi",range:"05.00–11.00 WIB",hours:["05.00","06.00","07.00","08.00","09.00","10.00","11.00"]},{label:"Siang–sore",range:"12.00–17.00 WIB",hours:["12.00","13.00","14.00","15.00","16.00","17.00"]},{label:"Malam",range:"18.00–23.00 WIB",hours:["18.00","19.00","20.00","21.00","22.00","23.00"]}].map(g=>{let a=[...g.hours],seed=Array.from(String(slug)+g.label).reduce((h,ch)=>(h*31+ch.charCodeAt(0))>>>0,0);for(let i=a.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;let j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]];}return '<article><h3>'+g.label+'</h3><p>'+g.range+'</p><div class="route-time-options">'+a.map(t=>'<span>'+t+' WIB</span>').join('')+'</div><p>Pilihan waktu untuk dikonsultasikan, bukan kepastian keberangkatan.</p></article>';}).join('') + '</div><table><thead><tr><th>Detail perjalanan</th><th>Ketentuan</th></tr></thead><tbody><tr><td>Hari dan tanggal</td><td>Diperiksa sesuai permintaan</td></tr><tr><td>Jam penjemputan</td><td>Ditetapkan setelah alamat dan urutan jemput diperiksa</td></tr><tr><td>Armada dan kapasitas</td><td>Disesuaikan dengan jumlah penumpang serta bagasi</td></tr><tr><td>Durasi dan estimasi tiba</td><td>Dipengaruhi rute, lalu lintas, cuaca, dan titik jemput</td></tr><tr><td>Tarif dan kursi</td><td>Dikonfirmasi admin, tidak ditentukan oleh daftar jam</td></tr><tr><td>Status pemesanan</td><td>Belum terkonfirmasi sebelum admin menyetujui</td></tr></tbody></table><p>SEO rute: travel pagi ' + escapeHtml(route.from) + ' ke ' + escapeHtml(route.to) + ', travel siang, travel sore, travel malam, jadwal travel dan jam keberangkatan antarkota. Konfirmasi admin menjadi acuan operasional.</p></section>';
  const morningStart = htmlWithContext.indexOf('<section class="section route-local-context" id="panduan-wilayah">');
  const morningEnd = morningStart >= 0 ? htmlWithContext.indexOf("</section>", morningStart) + 10 : -1;
  const htmlWithMorning = morningEnd > morningStart ? htmlWithContext.slice(0, morningEnd) + morningSection + htmlWithContext.slice(morningEnd) : htmlWithContext;
  const enrichedHtml = htmlWithMorning.replace("</head>", '<script type="application/ld+json">' + safeSchema + '</script></head>');
  return new Response(enrichedHtml, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300, s-maxage=3600",
      "x-content-type-options": "nosniff"
    }
  });
}
