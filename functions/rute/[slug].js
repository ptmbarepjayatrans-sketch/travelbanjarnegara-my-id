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
const buildRouteContext = route => {
  const guide = regionGuides[route.province] || {
    summary: "Karakter akses tujuan perlu diperiksa berdasarkan alamat sebenarnya. Nama wilayah saja belum cukup untuk memastikan jalur kendaraan atau cakupan layanan.",
    checks: ["Lengkapi alamat asal dan tujuan sampai tingkat jalan atau patokan lokasi.", "Konfirmasikan akses kendaraan, jadwal, jumlah penumpang, dan barang bawaan.", "Minta pemeriksaan cakupan layanan, biaya tambahan, dan tarif final dari admin."]
  };
  const from = escapeHtml(route.from), to = escapeHtml(route.to), province = escapeHtml(route.province);
  const checks = guide.checks.map(item => "<li>" + escapeHtml(item) + "</li>").join("");
  return '<section class="section route-local-context" id="panduan-wilayah"><div class="section-heading"><span class="eyebrow">PANDUAN KHUSUS WILAYAH</span><h2 id="bagian-panduan-perjalanan-wilayah">Panduan perjalanan wilayah.</h2><p>Rencana perjalanan dari <strong>' + from + '</strong> menuju <strong>' + to + '</strong>, dengan wilayah tujuan di <strong>' + province + '</strong>.</p></div><div class="route-context-grid"><article><h3 id="bagian-karakter-area-tujuan">Karakter area tujuan</h3><p>' + escapeHtml(guide.summary) + '</p><p>Jenis area yang dituju: ' + escapeHtml(route.toType || "Wilayah") + '. Pastikan nama kecamatan, desa/kelurahan, alamat jalan, dan patokan lokasi sesuai tujuan sebenarnya.</p></article><article><h3 id="bagian-pemeriksaan-sebelum-keberangkatan">Pemeriksaan sebelum keberangkatan</h3><ul>' + checks + '</ul></article><article><h3 id="bagian-informasi-untuk-penawaran">Informasi untuk penawaran</h3><p>Untuk rute ' + from + ' ↔ ' + to + ', siapkan tanggal pergi dan pulang, jumlah penumpang, ukuran bagasi, alamat jemput/antar, kebutuhan singgah, serta pilihan layanan. Admin perlu memeriksa cakupan layanan, jadwal, ketersediaan armada, biaya tambahan, dan harga final sebelum pesanan disetujui.</p></article></div><p class="route-context-note">Informasi ini merupakan panduan perencanaan wilayah, bukan jaminan jadwal, ketersediaan kendaraan, waktu tempuh, atau penawaran harga. Semua detail harus dikonfirmasi admin.</p></section>';
};
export async function onRequest(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || "").split("/").filter(Boolean).join("");
  const asset = (path) => env.ASSETS.fetch(new Request(new URL(path, request.url)));
  const [indexResponse, metaResponse, templateResponse] = await Promise.all([
    asset("/assets/route-index.json"),
    asset("/assets/route-template-meta.json"),
    asset("/_route-template.html")
  ]);
  if (!indexResponse.ok || !metaResponse.ok || !templateResponse.ok) {
    return new Response("Halaman rute sedang disiapkan.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  const [routes, meta, template] = await Promise.all([
    indexResponse.json(),
    metaResponse.json(),
    templateResponse.text()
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
    .replaceAll("__REVERSE_SLUG__", route.reverseSlug);
  const routeCanonical = new URL("/rute/" + slug + "/", request.url).toString();
  const routeDescription = "Informasi perjalanan PP " + route.from + " dan " + route.to + ", wilayah " + route.province + ". Pelajari panduan area, peta jalan, estimasi perjalanan, layanan, dan hal yang perlu dikonfirmasi sebelum memesan.";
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
  const contextStart = html.indexOf('<section class="section route-local-context" id="panduan-wilayah">');
  const contextEnd = contextStart >= 0 ? html.indexOf("</section>", contextStart) + 10 : -1;
  if (contextStart < 0 || contextEnd <= contextStart) {
    return new Response("Template panduan rute tidak lengkap.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const htmlWithContext = html.slice(0, contextStart) + buildRouteContext(route) + html.slice(contextEnd);
  const enrichedHtml = htmlWithContext.replace("</head>", '<script type="application/ld+json">' + safeSchema + '</script></head>');
  return new Response(enrichedHtml, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300, s-maxage=3600",
      "x-content-type-options": "nosniff"
    }
  });
}
