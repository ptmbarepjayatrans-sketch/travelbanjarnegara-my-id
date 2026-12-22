import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const out = path.join(root, "dist");
const localImageDir = path.join(root, "gambar-lokal");
const imageFiles = fs.readdirSync(localImageDir).filter(name => /\.(png|jpe?g|webp|avif|gif)$/i.test(name));
const seenImageHashes = new Map();
for (const name of imageFiles) {
  const digest = crypto.createHash("sha256").update(fs.readFileSync(path.join(localImageDir, name))).digest("hex");
  if (seenImageHashes.has(digest)) throw new Error(`Duplicate image content: ${name} duplicates ${seenImageHashes.get(digest)}`);
  seenImageHashes.set(digest, name);
}
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, "public"), out, { recursive: true });
fs.cpSync(path.join(root, "gambar-lokal"), path.join(out, "gambar-lokal"), { recursive: true });
// Exclude a mislabeled near-duplicate: this PNG depicts a Luxio, not an Isuzu ELF.
fs.rmSync(path.join(out, "gambar-lokal/02_Isuzu_ELF_Mitra_Abadi_Transport.png"), { force: true });

const brand = "Mitra Abadi Transport";
const domain = "https://travelbanjarnegara.my.id";
const origins = ["Banjarnegara","Purbalingga","Banyumas","Cilacap","Kebumen"];
// Daftar kabupaten/kota tujuan di seluruh Jawa dan Bali (termasuk Jabodetabek).
const provinceRows = fs.readFileSync(path.join(root,"data/provinces.csv"),"utf8").trim().split(/\r?\n/).slice(1);
const provinceNames = new Map(provinceRows.map(line=>{const [id,...name]=line.split(",");return [id,name.join(",")]}));
const destinationRows = fs.readFileSync(path.join(root,"data/regencies.csv"),"utf8").trim().split(/\r?\n/).slice(1);
const allowedProvinceIds = new Set(["31","32","33","34","35","36","51"]);
const allowedDestinationRows = destinationRows.filter(line=>allowedProvinceIds.has(line.split(",")[1]));
const destinations = allowedDestinationRows.map(line=>{
  const [id,provinceId,...nameParts]=line.split(",");
  return [nameParts.join(","),provinceNames.get(provinceId)||"Indonesia"];
});
const regencyInfo = new Map(allowedDestinationRows.map(line=>{
  const [id,provinceId,...nameParts]=line.split(",");
  return [id,{name:nameParts.join(","),province:provinceNames.get(provinceId)||"Indonesia"}];
}));
const districtRows = fs.readFileSync(path.join(root,"data/districts.csv"),"utf8").trim().split(/\r?\n/).slice(1);
const districtDestinations = districtRows.filter(line=>regencyInfo.has(line.split(",")[1])).map(line=>{
  const [id,regencyId,...nameParts]=line.split(",");
  const parent=regencyInfo.get(regencyId);
  return ["Kecamatan "+nameParts.join(",")+", "+parent.name,parent.province,parent.name];
});
const provinceDestinations = provinceRows.filter(line=>allowedProvinceIds.has(line.split(",")[0])).map(line=>{
  const [id,...nameParts]=line.split(",");
  const name=nameParts.join(",");
  return ["Provinsi "+name,name];
});
const routeDestinations = [...destinations,...districtDestinations,...provinceDestinations];
const regionSearchData = [
  ...provinceRows.filter(line=>allowedProvinceIds.has(line.split(",")[0])).map(line=>{const [id,...nameParts]=line.split(",");const name=nameParts.join(",");return {id,name:"Provinsi "+name,localName:name,province:name,type:"Provinsi"};}),
  ...allowedDestinationRows.map(line=>{const [id,provinceId,...nameParts]=line.split(",");return {id,name:nameParts.join(","),localName:nameParts.join(","),province:provinceNames.get(provinceId)||"Indonesia",type:"Kabupaten/Kota"};}),
  ...districtRows.filter(line=>regencyInfo.has(line.split(",")[1])).map(line=>{const [id,regencyId,...nameParts]=line.split(",");const parent=regencyInfo.get(regencyId);const district=nameParts.join(",");return {id,name:"Kecamatan "+district+" — "+(parent?.name||"Indonesia"),localName:district,parent:parent?.name||"Indonesia",province:parent?.province||"Indonesia",type:"Kecamatan"};})
];
fs.mkdirSync(path.join(out,"assets"),{recursive:true});
fs.writeFileSync(path.join(out,"assets","indonesia-regions.json"),JSON.stringify(regionSearchData));
const slug = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css = "/assets/corporate.css?v=20261213-8";
const js = "/assets/app.js?v=20261213-3";
const faviconDataUri = "/gambar-lokal/07_Favicon_Mitra_Abadi_Transport.png";

const media = {
  hiace: "/gambar-lokal/hiace-commuter.webp",
  premio: "/gambar-lokal/hiace-premio.webp",
  elf: null,
  bus: "/gambar-lokal/01_Bus_Pariwisata_50_Seat_Mitra_Abadi_Transport.png",
  mediumBus: null,
  plane: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Pesawat.jpg/1280px-Pesawat.jpg",
  ferry: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Kapal_motor_penyeberangan_Nuha_-_Sorowako.JPG/960px-Kapal_motor_penyeberangan_Nuha_-_Sorowako.JPG",
  borobudur: "https://www.indonesia.travel/contentassets/acfa555a4a574766a1e4fd87c2a03669/borobudur-the-thousand-buddha-temple-on-mountain-7.jpg",
  central: "https://www.indonesia.travel/contentassets/b059325718ef43cc9e81efa4ee4608e2/central-java2.jpg",
  east: "https://www.indonesia.travel/contentassets/0aa5822c030c47a1bd7088a23585f8d8/the_beauty_of_bromo_mountains.jpg",
  west: "https://www.indonesia.travel/contentassets/a0592e3f2b9e42c9945d8a5cecfa51cb/west-java3.jpg",
  bali: "https://www.indonesia.travel/contentassets/69618939055341c09d8be3d22090361c/bali.webp",
  tanahlot: "https://a.cdn-hotels.com/gdcs/production76/d1989/926e43ee-a607-42e5-9525-5a0d61b42acf.jpg",
  hiaceReference: "/gambar-lokal/hiace-commuter.webp",
  jakarta: "https://palpos.disway.id/upload/large/243b09ec1e74086acd778f0d9a685733.jpg",
  bandung: "https://files.indonesia.pl/2024/09/_shutterstock_2305150759-1024x680.jpg",
  yogyakarta: "https://www.mysantika.com/_ipx/f_webp/https%3A/production-santika.ap-south-1.linodeobjects.com/media/images/destination/9465598a-e6ca-4127-83a0-4765777484e6.jpg",
  semarang: "https://authentic-indonesia.com/wp-content/uploads/2024/08/5-Old-Town-Attractions-in-Central-Java.jpg",
  surabaya: "https://cdn-assets.jawapos.com/images/1/2026/03/19/tempat-wisata-di-surabaya-yang-layak-dijelajahi-saat-liburan-freepika-mededkov-a1aos.webp",
  zenix: "/gambar-lokal/innova-zenix.webp",
  reborn: "/gambar-lokal/innova-reborn.webp",
  avanza: "/gambar-lokal/avanza.webp",
  calya: "/gambar-lokal/05_Toyota_Calya_Mitra_Abadi_Transport.png",
  luxio: "/gambar-lokal/03_Daihatsu_Luxio_Mitra_Abadi_Transport.png",
  apv: "/gambar-lokal/04_Suzuki_APV_Mitra_Abadi_Transport.png",
  xenia: "/gambar-lokal/daihatsu-xenia.webp",
  brv: "/gambar-lokal/honda-brv.webp",
  sigra: "/gambar-lokal/sigra.webp",
  xl7: "/gambar-lokal/suzuki-xl7.webp",
  heroPoster: "/gambar-lokal/01-hero-utama.png",
  travelPoster: "/gambar-lokal/02-pusat-travel-murah.png",
  doorPoster: "/gambar-lokal/03-layanan-door-to-door.png",
  intercityPoster: "/gambar-lokal/04-travel-antar-kota.png",
  charterPoster: "/gambar-lokal/05-carter-kendaraan.png",
  rentalPoster: "/gambar-lokal/06-rental-mobil.png",
  tourismPoster: "/gambar-lokal/07-wisata-indonesia.png",
  ticketPoster: "/gambar-lokal/08-tiket-pesawat-dan-kapal.png",
  groupPoster: "/gambar-lokal/09-transportasi-rombongan.png",
  companyPoster: "/gambar-lokal/10-branding-perusahaan.png",
  companyLogo: "/gambar-lokal/06_Logo_Transparan_Mitra_Abadi_Transport.png",
  localFavicon: "/gambar-lokal/07_Favicon_Mitra_Abadi_Transport.png",
  transfer: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Customer_service_agent.jpg/500px-Customer_service_agent.jpg",
  parcel: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Parcel_package_boxes_in_Salacgr%C4%ABva.jpg/1280px-Parcel_package_boxes_in_Salacgr%C4%ABva.jpg",
};
const routePhotoFor = region => {
  const value=String(region||"").toLowerCase();
  if(value.includes("jakarta")||value.includes("banten")) return media.jakarta;
  if(value.includes("barat")) return media.bandung;
  if(value.includes("yogyakarta")) return media.yogyakarta;
  if(value.includes("timur")) return media.east;
  if(value.includes("bali")) return media.bali;
  return media.central;
};
const tourCatalog = {
  "DKI Jakarta": [
    ["Wisata Kota Tua & Monas","Kawasan Kota Tua, Monas, dan ikon ibu kota.",media.jakarta,"Jelajah kota"],
    ["Rekreasi Ancol","Pilihan rekreasi keluarga di kawasan Ancol.",media.borobudur,"Keluarga"],
    ["Wisata Kepulauan Seribu","Permintaan perjalanan wisata bahari dan penyeberangan.",media.bali,"Bahari"]
  ],
  "Banten": [
    ["Pantai Anyer & Carita","Pilihan liburan pantai dan wisata keluarga.",media.bali,"Pantai"],
    ["Tanjung Lesung","Wisata pesisir dan agenda rombongan.",media.tanahlot,"Bahari"],
    ["Wisata Baduy","Jelajah budaya dengan aturan kunjungan setempat.",media.central,"Budaya"]
  ],
  "Jawa Barat": [
    ["Bandung & Lembang","Wisata kota, kuliner, dan udara sejuk pegunungan.",media.bandung,"Favorit"],
    ["Pangandaran","Pantai, alam, dan wisata keluarga.",media.bali,"Pantai"],
    ["Kawah Putih Ciwidey","Lanskap kawah dan wisata alam dataran tinggi.",media.east,"Alam"]
  ],
  "Jawa Tengah": [
    ["Dieng Plateau","Telaga, kawah, dan panorama dataran tinggi Dieng.",media.central,"Pegunungan"],
    ["Borobudur & Magelang","Wisata sejarah dan budaya di kawasan Magelang.",media.borobudur,"Warisan budaya"],
    ["Semarang & Kota Lama","Wisata kota, sejarah, dan kuliner Semarang.",media.semarang,"City tour"]
  ],
  "DI Yogyakarta": [
    ["Yogyakarta Heritage","Keraton, Malioboro, dan wisata budaya.",media.yogyakarta,"Budaya"],
    ["Prambanan","Wisata candi dan sejarah di Yogyakarta.",media.borobudur,"Warisan budaya"],
    ["Gunungkidul","Pantai dan panorama alam selatan Yogyakarta.",media.bali,"Alam"]
  ],
  "Jawa Timur": [
    ["Bromo Sunrise","Wisata pegunungan dan panorama kawasan Bromo.",media.east,"Pegunungan"],
    ["Malang & Batu","Wisata keluarga, taman rekreasi, dan udara sejuk.",media.east,"Keluarga"],
    ["Banyuwangi","Wisata alam dan pesisir ujung timur Jawa.",media.bali,"Alam"]
  ],
  "Bali": [
    ["Tanah Lot & Canggu","Wisata pura pesisir dan panorama laut Bali.",media.tanahlot,"Ikonik Bali"],
    ["Uluwatu & Jimbaran","Wisata tebing, pantai, dan kuliner pesisir.",media.bali,"Pantai"],
    ["Kintamani & Ubud","Panorama pegunungan, seni, dan budaya Bali.",media.central,"Alam & budaya"]
  ]
};
Object.assign(tourCatalog, {
  "Aceh":[["Sabang & Pulau Weh","Wisata bahari, pantai, dan pengalaman menyeberang ke Pulau Weh.",null,"Bahari"],["Masjid Raya Baiturrahman","Ikon sejarah dan wisata religi di Banda Aceh.",null,"Sejarah"],["Danau Laut Tawar","Panorama danau dan pegunungan di dataran tinggi Gayo.",null,"Alam"]],
  "Sumatera Utara":[["Danau Toba & Samosir","Panorama danau vulkanik, budaya Batak, dan Pulau Samosir.",null,"Ikonik"],["Berastagi","Wisata dataran tinggi, kebun, dan panorama gunung.",null,"Pegunungan"],["Bukit Lawang","Wisata alam dan konservasi di kawasan Gunung Leuser.",null,"Alam"]],
  "Sumatera Barat":[["Jam Gadang & Bukittinggi","Wisata kota, sejarah, dan kuliner Minangkabau.",null,"Budaya"],["Ngarai Sianok","Panorama lembah dan tebing di Bukittinggi.",null,"Alam"],["Lembah Harau","Lanskap tebing granit dan air terjun.",null,"Petualangan"]],
  "Riau":[["Istana Siak Sri Indrapura","Wisata sejarah Kesultanan Siak.",null,"Sejarah"],["Pulau Rupat","Wisata pantai dan pesisir di Kabupaten Bengkalis.",null,"Pantai"],["Taman Nasional Zamrud","Wisata alam dan danau di kawasan konservasi.",null,"Alam"]],
  "Jambi":[["Candi Muaro Jambi","Kompleks percandian dan wisata sejarah.",null,"Sejarah"],["Kerinci & Danau Kaco","Wisata pegunungan, danau, dan alam Kerinci.",null,"Alam"],["Geopark Merangin","Wisata geologi dan bentang alam.",null,"Geopark"]],
  "Sumatera Selatan":[["Palembang & Jembatan Ampera","Wisata kota, Sungai Musi, dan kuliner Palembang.",null,"City tour"],["Pagar Alam","Panorama Gunung Dempo dan perkebunan teh.",null,"Pegunungan"],["Danau Ranau","Wisata danau dengan latar pegunungan.",null,"Alam"]],
  "Bengkulu":[["Benteng Marlborough","Wisata sejarah peninggalan kolonial di Bengkulu.",null,"Sejarah"],["Pantai Panjang","Wisata pesisir dan ruang rekreasi kota.",null,"Pantai"],["Danau Dendam Tak Sudah","Wisata alam dan kawasan danau.",null,"Alam"]],
  "Lampung":[["Pulau Pahawang","Wisata bahari dan aktivitas snorkeling.",null,"Bahari"],["Taman Nasional Way Kambas","Wisata konservasi dan edukasi satwa.",null,"Konservasi"],["Tanjung Setia","Wisata pantai dan pesisir barat Lampung.",null,"Pantai"]],
  "Kepulauan Bangka Belitung":[["Pantai Tanjung Tinggi","Pantai berpasir putih dan batu granit.",null,"Pantai"],["Pulau Lengkuas","Wisata pulau dan mercusuar bersejarah.",null,"Bahari"],["Danau Kaolin","Lanskap danau bekas tambang berwarna cerah.",null,"Alam"]],
  "Kepulauan Riau":[["Batam & Jembatan Barelang","Wisata kota, pesisir, dan ikon jembatan.",null,"City tour"],["Bintan","Wisata pantai, resort, dan laguna.",null,"Bahari"],["Kepulauan Anambas","Wisata bahari dan pulau-pulau tropis.",null,"Bahari"]],
  "Nusa Tenggara Barat":[["Mandalika","Wisata pantai dan kawasan sport tourism.",null,"Favorit"],["Gili Trawangan","Wisata bahari dan suasana pulau.",null,"Bahari"],["Gunung Rinjani","Wisata pendakian dan panorama pegunungan.",null,"Petualangan"]],
  "Nusa Tenggara Timur":[["Labuan Bajo & Komodo","Gerbang wisata bahari dan Taman Nasional Komodo.",null,"Ikonik"],["Danau Kelimutu","Wisata danau kawah tiga warna di Flores.",null,"Alam"],["Pulau Alor","Wisata bahari dan budaya kepulauan.",null,"Bahari"]],
  "Kalimantan Barat":[["Singkawang","Wisata kota, budaya, dan kuliner.",null,"Budaya"],["Tugu Khatulistiwa","Landmark garis khatulistiwa di Pontianak.",null,"Ikonik"],["Danau Sentarum","Wisata alam dan kawasan taman nasional.",null,"Alam"]],
  "Kalimantan Tengah":[["Tanjung Puting","Wisata susur sungai dan konservasi orangutan.",null,"Konservasi"],["Taman Nasional Sebangau","Wisata alam rawa gambut dan keanekaragaman hayati.",null,"Alam"],["Bukit Tangkiling","Wisata alam dan panorama sekitar Palangka Raya.",null,"Alam"]],
  "Kalimantan Selatan":[["Pasar Terapung Lok Baintan","Wisata sungai dan tradisi pasar terapung.",null,"Budaya"],["Loksado","Wisata alam Pegunungan Meratus dan budaya Dayak.",null,"Alam"],["Tahura Sultan Adam","Wisata hutan, waduk, dan panorama perbukitan.",null,"Alam"]],
  "Kalimantan Timur":[["Kepulauan Derawan","Wisata bahari dan pulau-pulau tropis.",null,"Bahari"],["Danau Labuan Cermin","Wisata danau dengan kejernihan air yang khas.",null,"Alam"],["Sungai Mahakam","Wisata susur sungai dan kehidupan tepian sungai.",null,"Susur sungai"]],
  "Kalimantan Utara":[["Taman Nasional Kayan Mentarang","Wisata alam dan ekowisata kawasan hutan.",null,"Alam"],["Pantai Amal Tarakan","Wisata pantai dan kuliner pesisir.",null,"Pantai"],["Long Bawan","Wisata dataran tinggi dan budaya pedalaman.",null,"Budaya"]],
  "Sulawesi Utara":[["Taman Laut Bunaken","Wisata bahari dan taman laut.",null,"Bahari"],["Likupang","Wisata pantai dan pesisir Sulawesi Utara.",null,"Pantai"],["Tomohon","Wisata dataran tinggi, danau, dan panorama gunung.",null,"Pegunungan"]],
  "Sulawesi Tengah":[["Kepulauan Togean","Wisata bahari dan pulau-pulau tropis.",null,"Bahari"],["Danau Poso","Wisata danau dan panorama pegunungan.",null,"Alam"],["Taman Nasional Lore Lindu","Wisata alam dan situs megalitikum.",null,"Alam"]],
  "Sulawesi Selatan":[["Tana Toraja","Wisata budaya, rumah adat, dan lanskap pegunungan.",null,"Budaya"],["Pantai Losari","Ikon wisata pesisir dan kuliner Makassar.",null,"City tour"],["Bantimurung","Wisata air terjun dan kawasan karst.",null,"Alam"]],
  "Sulawesi Tenggara":[["Wakatobi","Wisata bahari dan taman nasional laut.",null,"Bahari"],["Pulau Bokori","Wisata pulau dan pantai dekat Kendari.",null,"Pantai"],["Pantai Nambo","Wisata pesisir dan rekreasi keluarga.",null,"Pantai"]],
  "Gorontalo":[["Pantai Olele","Wisata bahari dan taman laut.",null,"Bahari"],["Botubarani","Wisata pesisir dan lokasi pengamatan hiu paus sesuai musim dan aturan.",null,"Bahari"],["Benteng Otanaha","Wisata sejarah dan panorama Danau Limboto.",null,"Sejarah"]],
  "Sulawesi Barat":[["Pantai Dato","Wisata pantai dan panorama laut Majene.",null,"Pantai"],["Pulau Karampuang","Wisata pulau dan bahari di Mamuju.",null,"Bahari"],["Air Terjun Indo Rannuang","Wisata alam dan air terjun.",null,"Alam"]],
  "Maluku":[["Banda Neira","Wisata sejarah rempah dan panorama kepulauan.",null,"Sejarah"],["Pantai Ora","Wisata pantai dan laut di Pulau Seram.",null,"Bahari"],["Taman Nasional Manusela","Wisata alam dan kawasan konservasi.",null,"Alam"]],
  "Maluku Utara":[["Ternate & Tidore","Wisata sejarah kesultanan, gunung, dan pesisir.",null,"Sejarah"],["Pulau Morotai","Wisata bahari dan sejarah Perang Dunia II.",null,"Bahari"],["Danau Tolire","Wisata alam dan panorama kawah danau.",null,"Alam"]],
  "Papua":[["Danau Sentani","Wisata danau, budaya, dan panorama Pegunungan Cycloop.",null,"Alam"],["Biak","Wisata pantai, pulau, dan sejarah.",null,"Bahari"],["Asmat","Wisata budaya dan seni ukir masyarakat Asmat.",null,"Budaya"]],
  "Papua Barat":[["Pegunungan Arfak","Wisata alam, danau, dan pengamatan burung.",null,"Alam"],["Teluk Doreri","Wisata pesisir dan sejarah sekitar Manokwari.",null,"Bahari"],["Pantai Pasir Putih Manokwari","Wisata pantai dan rekreasi pesisir.",null,"Pantai"]],
  "Papua Selatan":[["Taman Nasional Wasur","Wisata alam sabana dan kawasan konservasi.",null,"Alam"],["Merauke & Pantai Lampu Satu","Wisata kota dan pesisir selatan Papua.",null,"Pantai"],["Perbatasan Sota","Wisata kawasan perbatasan Indonesia–Papua Nugini.",null,"Budaya"]],
  "Papua Tengah":[["Nabire","Wisata pesisir dan gerbang menuju kawasan Teluk Cenderawasih.",null,"Bahari"],["Danau Paniai","Wisata danau dan panorama pegunungan.",null,"Alam"],["Pegunungan Carstensz","Ekspedisi pegunungan yang memerlukan persiapan dan izin khusus.",null,"Petualangan"]],
  "Papua Pegunungan":[["Lembah Baliem","Wisata alam dan budaya di sekitar Wamena.",null,"Budaya"],["Wamena","Wisata dataran tinggi dan gerbang Lembah Baliem.",null,"Pegunungan"],["Danau Habema","Wisata danau pegunungan dengan akses yang perlu direncanakan.",null,"Alam"]],
  "Papua Barat Daya":[["Raja Ampat","Wisata bahari dan kepulauan dengan ekosistem laut yang kaya.",null,"Ikonik"],["Misool","Wisata pulau, laguna, dan panorama karst.",null,"Bahari"],["Sorong","Gerbang perjalanan menuju destinasi Papua Barat Daya.",null,"Gerbang wisata"]]
});
const routeTourismIndex = {};
const tourProvinceAliases = {
  "Daerah Khusus Ibukota Jakarta": "DKI Jakarta",
  "Daerah Istimewa Yogyakarta": "DI Yogyakarta"
};
for (const provinceId of allowedProvinceIds) {
  const province = provinceNames.get(provinceId);
  const catalogKey = tourProvinceAliases[province] || province;
  routeTourismIndex[province] = (tourCatalog[catalogKey] || []).map(([name, description, _image, category]) => ({
    name,
    description,
    category
  }));
}
fs.writeFileSync(path.join(out, "assets", "route-tourism-index.json"), JSON.stringify(routeTourismIndex));

const tourSection = (region, from, to) => {
  const aliases = {"Daerah Khusus Ibukota Jakarta":"DKI Jakarta","Daerah Istimewa Yogyakarta":"DI Yogyakarta"};
  const items = tourCatalog[aliases[region]||region] || [["Jelajah "+region,"Konsultasikan destinasi, transportasi, dan itinerary lokal sesuai kebutuhan perjalanan.",null,"Wisata lokal"]];
  return '<section class="tour-section"><div class="section-heading"><span class="eyebrow">PAKET WISATA & DESTINASI</span><h2>Perjalanan bisa sekalian jadi pengalaman wisata.</h2><p>Ide destinasi di sekitar '+escapeHtml(region)+'. Minta admin menyusun rencana perjalanan, transportasi, durasi, dan penawaran sesuai kebutuhan. Destinasi bukan berarti tiket atau paket sudah termasuk.</p></div><div class="tour-grid">'+items.map((item,i)=>'<article class="tour-card reveal">'+('<div class="tour-photo"><img src="'+escapeHtml(item[2]||media.central)+'" alt="Foto ilustrasi destinasi '+escapeHtml(item[0])+'" loading="lazy"><span>'+escapeHtml(item[3])+'</span></div>')+'<div class="tour-copy"><h3>'+escapeHtml(item[0])+'</h3><p>'+escapeHtml(item[1])+'</p><a href="https://wa.me/62882019270163?text='+encodeURIComponent("Halo Mitra Abadi Transport, saya ingin konsultasi paket wisata "+item[0]+" untuk rute "+from+" ke "+to+". Mohon info itinerary dan penawaran.")+'" target="_blank" rel="noopener">Rancang wisata ini ↗</a></div></article>').join("")+'</div><p class="tour-disclaimer">Paket, itinerary, tiket masuk, penginapan, makan, durasi, dan harga disusun berdasarkan permintaan serta dikonfirmasi admin. Foto destinasi yang digunakan merupakan referensi ilustratif dari sumber terkait; foto tidak selalu menggambarkan lokasi secara persis.</p></section>';
};


const withContents = (html) => html;


function page({title,description,canonical,body,robots="index,follow"}) {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="${robots}"><link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#09231f"><meta name="author" content="PT MBAREP JAYA TRANS"><meta property="og:locale" content="id_ID"><meta property="og:type" content="website"><meta property="og:site_name" content="${brand}">
<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${canonical}">
<link rel="icon" href="${faviconDataUri}" type="image/png"><link rel="apple-touch-icon" href="${faviconDataUri}"><link rel="stylesheet" href="${css}">
<script defer src="${js}"></script><script defer src="/assets/image-navigation.js?v=20261213-2"></script>
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"TravelAgency","name":brand,"legalName":"PT MBAREP JAYA TRANS","url":domain,"email":"info@mitraabadi.biz.id","telephone":"+62882019270163","description":"Layanan konsultasi travel pulang-pergi, carter kendaraan, rental mobil, dan transportasi wisata dengan pilihan rute di Jabodetabek, Pulau Jawa, dan Bali.","address":{"@type":"PostalAddress","streetAddress":"Berta Kalibangkang RT 04/01, Susukan","addressLocality":"Banjarnegara","addressRegion":"Jawa Tengah","postalCode":"53475","addressCountry":"ID"},"areaServed":["Jabodetabek","Banten","Jawa Barat","Jawa Tengah","DI Yogyakarta","Jawa Timur","Bali"]})}</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-WHQ5HDN9');</script>
<!-- End Google Tag Manager -->
<script>
(function(){
  function trackWhatsAppClick(event){
    var target=event.target;
    var link=target&&target.closest?target.closest('a[href]'):null;
    if(!link)return;
    var href=link.getAttribute('href')||'';
    if(!/^https?:\\/\\/(?:wa\\.me|api\\.whatsapp\\.com|web\\.whatsapp\\.com|whatsapp\\.com)(?:[/:?#]|$)/i.test(href))return;
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'whatsapp_click',event_category:'lead',event_label:(link.getAttribute('aria-label')||link.textContent||'WhatsApp').trim().slice(0,120),link_url_host:(function(){try{return new URL(href,location.href).hostname}catch(e){return 'unknown'}})(),page_path:location.pathname,page_title:document.title});
  }
  document.addEventListener('click',trackWhatsAppClick,true);
})();
</script>
</head><body>
<div class="ota-topline"><span>PUSAT TRAVEL MURAH · Layanan perjalanan PP Pulau Jawa & Bali</span><span>Butuh bantuan? <a href="https://wa.me/62882019270163" target="_blank" rel="noopener">Hubungi kami</a></span></div><header class="site-header"><a class="brand brand-wordmark" href="/" aria-label="${brand}"><img class="brand-logo-img" src="${media.companyLogo}" alt="Logo Mitra Abadi Transport"><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></a>
<button class="menu-toggle" aria-label="Buka menu" aria-expanded="false">☰</button><div class="drawer-backdrop" data-menu-close></div>
<nav class="nav"><div class="drawer-brand brand-wordmark"><img class="brand-logo-img" src="${media.companyLogo}" alt="Logo Mitra Abadi Transport"><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></div><a href="/">Home</a><a href="/#rute">Rute</a><a href="/armada/">Armada</a><a href="/profil/">Tentang Kami</a><a href="/layanan/">Layanan</a><a href="/#paket-wisata">Paket Wisata</a><a href="/pembayaran/">Pembayaran</a><a href="/kontak/">Kontak</a><div class="drawer-share"><b>SHARE</b><a href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Ftravelbanjarnegara.my.id" target="_blank" rel="noopener">f</a><a href="https://wa.me/?text=https%3A%2F%2Ftravelbanjarnegara.my.id" target="_blank" rel="noopener">●</a><a href="https://t.me/share/url?url=https%3A%2F%2Ftravelbanjarnegara.my.id" target="_blank" rel="noopener">➤</a></div><a class="nav-cta" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20bertanya%20layanan%20travel%20PP." target="_blank" rel="noopener">Tanya via WhatsApp ↗</a></nav></header>
<main>${withContents(body)}</main><a class="whatsapp-float" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20konsultasi." target="_blank" rel="noopener" aria-label="Chat WhatsApp Mitra Abadi Transport">Chat WhatsApp · Booking</a>
<footer class="footer"><div><a class="brand footer-brand brand-wordmark" href="/" aria-label="Mitra Abadi Transport"><img class="brand-logo-img" src="${media.companyLogo}" alt="Logo Mitra Abadi Transport"><span><b>MITRA ABADI</b><small>TRANSPORT</small></span></a><p>Solusi Perjalanan Aman, Nyaman, dan Terpercaya.</p></div><div><b>Hubungi kami</b><p><a href="tel:+62882019270163">0882-0192-70163</a><br><a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a><br>Berta Kalibangkang RT 04/01, Susukan, Banjarnegara, Jawa Tengah 53475</p></div><div><b>Informasi</b><p><a href="/profil/">Profil perusahaan</a><br><a href="/layanan/">Semua layanan</a><br><a href="/armada/">Katalog armada</a><br><a href="/pembayaran/">Metode pembayaran</a><br><a href="/kontak/">Kontak resmi</a><br><a href="/#rute">Rute perjalanan PP</a><br><a href="/kebijakan-privasi/">Kebijakan Privasi</a></p></div><p class="copyright">© ${new Date().getFullYear()} PT MBAREP JAYA TRANS. Mitra Abadi Transport.</p><details class="photo-credits"><summary>Keterangan foto</summary><p>Foto armada pada katalog menggunakan berkas lokal yang tersedia di folder gambar-lokal. Jika foto kendaraan tertentu belum tersedia atau belum cocok, kartu tersebut tidak menampilkan foto pengganti. Foto poster dan destinasi ditampilkan terpisah dari foto armada.</p></details>
</footer>
</body></html>`;
}

const homeBody = `
<section class="home-slider" aria-label="Poster layanan Mitra Abadi Transport">
<div class="slider-track">
<article class="slide is-active" style="--slide-image:url('${media.hiace}')">
<div class="slide-copy"><span class="slide-kicker">MITRA ABADI TRANSPORT · PERJALANAN ANTARKOTA</span><p>Travel aman dan nyaman, rencana perjalanan lebih mudah.</p><h1>PUSAT TRAVEL MURAH <em>JAWA & BALI</em></h1><div class="slide-actions"><a href="#rute">Jelajahi rute <b>↗</b></a><a href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%2C%20saya%20ingin%20konsultasi%20travel." target="_blank" rel="noopener">Konsultasi WhatsApp</a></div></div>
<div class="slide-art"><span class="slide-orbit"></span><span class="slide-stamp">TRAVEL<br>DOOR TO DOOR</span><img class="slide-photo" src="${media.hiace}" alt="Toyota Hiace Commuter untuk perjalanan travel Mitra Abadi Transport" loading="eager"><span class="slide-caption">Rencanakan perjalanan Anda bersama kami</span></div><span class="slide-number">01 / 03</span></article>
<article class="slide" style="--slide-image:url('${media.premio}')">
<div class="slide-copy"><span class="slide-kicker">CARTER · RENTAL · PERJALANAN PRIVAT</span><p>Lebih leluasa untuk keluarga dan perjalanan bersama.</p><h2>CARTER & RENTAL <em>KENDARAAN</em></h2><div class="slide-actions"><a href="#armada">Lihat pilihan armada <b>↗</b></a><a href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%2C%20saya%20ingin%20konsultasi%20carter%20kendaraan." target="_blank" rel="noopener">Tanya ketersediaan</a></div></div>
<div class="slide-art"><span class="slide-orbit"></span><span class="slide-stamp">PILIHAN<br>ARMADA</span><img class="slide-photo" src="${media.premio}" alt="Toyota Hiace Premio untuk layanan carter dan perjalanan privat" loading="lazy"><span class="slide-caption">Jenis kendaraan mengikuti kebutuhan perjalanan</span></div><span class="slide-number">02 / 03</span></article>
<article class="slide" style="--slide-image:url('${media.bus}')">
<div class="slide-copy"><span class="slide-kicker">WISATA · ROMBONGAN · PERJALANAN KERJA</span><p>Susun kebutuhan perjalanan dalam satu konsultasi.</p><h2>WISATA & <em>ROMBONGAN</em></h2><div class="slide-actions"><a href="#paket-wisata">Lihat inspirasi wisata <b>↗</b></a><a href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%2C%20saya%20ingin%20konsultasi%20transportasi%20rombongan." target="_blank" rel="noopener">Rencanakan perjalanan</a></div></div>
<div class="slide-art"><span class="slide-orbit"></span><span class="slide-stamp">TRAVEL<br>BERSAMA</span><img class="slide-photo" src="${media.bus}" alt="Bus pariwisata 50 kursi Mitra Abadi Transport untuk rombongan" loading="lazy"><span class="slide-caption">Perjalanan keluarga, komunitas, dan kegiatan</span></div><span class="slide-number">03 / 03</span></article>
</div><div class="slider-controls"><div class="slider-dots"><button class="active" aria-label="Poster 1" data-slide-to="0"></button><button aria-label="Poster 2" data-slide-to="1"></button><button aria-label="Poster 3" data-slide-to="2"></button></div><div class="slider-arrows"><button type="button" data-slide-prev aria-label="Poster sebelumnya">‹</button><button type="button" data-slide-next aria-label="Poster berikutnya">›</button></div><span class="slider-auto-label">SLIDE OTOMATIS</span></div>
</section>
<section class="home-poster-showcase section" aria-label="Materi promosi Mitra Abadi Transport">
 <div class="section-heading"><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>Inspirasi perjalanan, dalam satu tampilan.</h2><p>Materi visual layanan yang dapat membantu Anda mengenali pilihan perjalanan dan kebutuhan transportasi.</p></div>
 <div class="home-poster-grid">
  <a class="home-poster-card" href="/layanan/"><img src="${media.heroPoster}" alt="Poster utama Mitra Abadi Transport" loading="lazy"><span>Kenali layanan perjalanan ↗</span></a>
  <a class="home-poster-card" href="/#rute"><img src="${media.travelPoster}" alt="Poster pusat travel murah Mitra Abadi Transport" loading="lazy"><span>Jelajahi pilihan rute ↗</span></a>
 </div>
</section>
<section class="ota-search-wrap" aria-label="Cari perjalanan">
<div class="ota-search-card">
<div class="ota-tabs"><span class="active">✦ Travel & Carter</span><a href="#paket-wisata">◎ Paket Wisata</a><a href="#armada">▣ Rental & Armada</a></div>
<form id="ota-search-form" class="ota-search-form">
<label><small>KOTA / AREA ASAL</small><input name="asal" type="search" list="indonesia-region-options" placeholder="Ketik nama kota / kabupaten" autocomplete="off" required></label>
<span class="ota-swap" role="button" tabindex="0" aria-label="Tukar asal dan tujuan">⇄</span>
<label><small>KOTA / AREA TUJUAN</small><input name="tujuan" type="search" list="indonesia-region-options" placeholder="Ketik kota tujuan di Jawa atau Bali" autocomplete="off" required></label>
<datalist id="indonesia-region-options"></datalist>
<label><small>TANGGAL BERANGKAT</small><input type="date" name="tanggal" required></label><label><small>TANGGAL KEMBALI (OPSIONAL)</small><input type="date" name="tanggal_kembali"></label>
<label><small>JUMLAH PENUMPANG</small><select name="penumpang"><option>1 orang</option><option>2 orang</option><option>3 orang</option><option>4 orang</option><option>5 orang</option><option>6–10 orang</option><option>11–15 orang</option><option>Lebih dari 15 orang</option></select></label>
<button type="submit">Cari perjalanan <span>→</span></button>
</form><p class="ota-search-note">Pencarian ini mengirim permintaan konsultasi. Jadwal, ketersediaan armada, rute layanan, dan harga dikonfirmasi admin.</p>
</div></section>

<section class="service-poster-slider" aria-label="Poster layanan Mitra Abadi Transport">
<div class="poster-slider-head"><span class="eyebrow">PILIH KEBUTUHAN PERJALANAN</span><h2>Satu layanan, banyak cara untuk berangkat.</h2><p>Geser poster untuk melihat pilihan layanan dan mulai konsultasi.</p></div>
<div class="poster-viewport"><div class="poster-track">
<a class="service-poster poster-travel" href="/layanan/travel-antarkota/"><img class="poster-image" src="${media.doorPoster}" alt="Poster layanan travel door-to-door" loading="lazy"><span class="poster-tag">PERJALANAN ANTARKOTA</span><strong>Travel <em>PP</em></strong><small>Rencanakan perjalanan pergi dan pulang sesuai kebutuhan.</small><b>Jelajahi layanan ↗</b><i class="poster-orbit"></i><i class="poster-road"></i></a>
<a class="service-poster poster-charter" href="/layanan/charter-mobil/"><img class="poster-image" src="${media.charterPoster}" alt="Poster layanan carter kendaraan" loading="lazy"><span class="poster-tag">PRIVAT & KELUARGA</span><strong>Carter <em>Kendaraan</em></strong><small>Pilihan perjalanan privat untuk keluarga, kerja, dan rombongan.</small><b>Jelajahi layanan ↗</b><i class="poster-orbit"></i><i class="poster-road"></i></a>
<a class="service-poster poster-fleet" href="/armada/"><img class="poster-image" src="${media.groupPoster}" alt="Poster transportasi rombongan" loading="lazy"><span class="poster-tag">PILIHAN KENDARAAN</span><strong>Hiace <em>& ELF</em></strong><small>Konsultasikan jenis armada dan kapasitas yang dibutuhkan.</small><b>Lihat pilihan armada ↗</b><i class="poster-orbit"></i><i class="poster-road"></i></a>
<a class="service-poster poster-tour" href="/layanan/transportasi-wisata/"><img class="poster-image" src="${media.tourismPoster}" alt="Poster layanan wisata Indonesia" loading="lazy"><span class="poster-tag">WISATA & ROMBONGAN</span><strong>Jelajah <em>Indonesia</em></strong><small>Susun kebutuhan transportasi untuk agenda wisata bersama.</small><b>Jelajahi layanan ↗</b><i class="poster-orbit"></i><i class="poster-road"></i></a>
</div></div>
<div class="poster-slider-controls"><button type="button" data-poster-prev aria-label="Poster sebelumnya">‹</button><span data-poster-count>01 / 04</span><button type="button" data-poster-next aria-label="Poster berikutnya">›</button></div>
</section>
<section class="section home-discovery-editorial" id="panduan-perjalanan">
 <div class="section-heading"><span class="eyebrow">PANDUAN MEMILIH PERJALANAN</span><h2>Travel antarkota, pulang-pergi, dan charter sesuai kebutuhan perjalanan.</h2>
 <p>Mitra Abadi Transport membantu menerima permintaan perjalanan dari wilayah Banjarnegara, Purbalingga, Banyumas, Cilacap, dan Kebumen menuju kota-kota di Jabodetabek, Banten, Jawa Barat, Jawa Tengah, DI Yogyakarta, Jawa Timur, serta Bali. Anda juga dapat mengajukan perjalanan dengan arah sebaliknya. Setiap permintaan diperiksa berdasarkan alamat jemput dan tujuan, tanggal, jumlah penumpang, akses jalan, serta kebutuhan kendaraan.</p></div>
 <div class="route-context-grid">
  <article><h3>Travel reguler dan perjalanan PP</h3><p>Sampaikan kota asal, kota tujuan, tanggal berangkat, dan tanggal kembali bila diperlukan. Admin akan memeriksa apakah permintaan dapat dilayani, termasuk titik temu yang memungkinkan dan waktu perjalanan.</p></article>
  <article><h3>Door-to-door dan charter privat</h3><p>Untuk permintaan penjemputan dari alamat tertentu atau penggunaan kendaraan secara privat, sertakan alamat lengkap, durasi, jumlah penumpang, serta barang bawaan. Akses dan biaya akhir dikonfirmasi sebelum persetujuan.</p></article>
  <article><h3>Perjalanan keluarga dan rombongan</h3><p>Pilihan yang dapat dikonsultasikan meliputi kendaraan keluarga, Hiace, ELF, Medium Bus, dan Big Bus. Kapasitas, fasilitas, penugasan unit, serta ketersediaan aktual harus dikonfirmasi admin.</p></article>
 </div>
 <div class="section-heading"><span class="eyebrow">DIREKTORI KEBERANGKATAN</span><h2>Pilih wilayah asal untuk menelusuri halaman rute.</h2><p>Direktori berikut menghubungkan ke daftar rute dari setiap wilayah asal utama. Buka halaman wilayah untuk melihat pilihan tujuan dan detail rute yang tersedia pada website.</p></div>
 <div class="corporate-directory-grid">
  <a href="/rute-dari/banjarnegara/"><span>JAWA TENGAH</span><b>Rute dari Banjarnegara</b><i>Jelajahi rute ↗</i></a>
  <a href="/rute-dari/purbalingga/"><span>JAWA TENGAH</span><b>Rute dari Purbalingga</b><i>Jelajahi rute ↗</i></a>
  <a href="/rute-dari/banyumas/"><span>JAWA TENGAH</span><b>Rute dari Banyumas</b><i>Jelajahi rute ↗</i></a>
  <a href="/rute-dari/cilacap/"><span>JAWA TENGAH</span><b>Rute dari Cilacap</b><i>Jelajahi rute ↗</i></a>
  <a href="/rute-dari/kebumen/"><span>JAWA TENGAH</span><b>Rute dari Kebumen</b><i>Jelajahi rute ↗</i></a>
 </div>
 <p class="area-disclaimer">Direktori rute merupakan sarana pencarian informasi, bukan jaminan jadwal, kursi, kendaraan, atau tarif. Semua detail perjalanan dan penawaran final dikonfirmasi admin Mitra Abadi Transport.</p>
</section>
<section class="ota-benefits section reveal">
 <div class="section-heading"><span class="eyebrow">PENGALAMAN PERJALANAN</span><h2>Mulai dari rencana, kami bantu sampai perjalanan siap.</h2><p>Alur konsultasi yang jelas untuk perjalanan pribadi, keluarga, dan rombongan.</p></div>
 <div class="benefit-grid">
  <article class="benefit-card"><img class="benefit-photo" src="${media.central}" alt="Foto ilustrasi pengalaman perjalanan" loading="lazy"><span class="benefit-icon">⌖</span><b>Rute lebih terarah</b><p>Pilih area asal dan tujuan, lalu konsultasikan titik jemput dan titik antar.</p></article>
  <article class="benefit-card"><img class="benefit-photo" src="${media.bali}" alt="Foto ilustrasi pengalaman perjalanan" loading="lazy"><span class="benefit-icon">◷</span><b>Rencana fleksibel</b><p>Ajukan tanggal pergi dan pulang, durasi, serta kebutuhan perjalanan.</p></article>
  <article class="benefit-card"><img class="benefit-photo" src="${media.hiaceReference}" alt="Foto ilustrasi pengalaman perjalanan" loading="lazy"><span class="benefit-icon">♧</span><b>Pilihan kendaraan</b><p>Konsultasikan mobil keluarga, Hiace, ELF, hingga bus pariwisata.</p></article>
  <article class="benefit-card"><img class="benefit-photo" src="${media.transfer}" alt="Foto ilustrasi petugas layanan pelanggan" loading="lazy"><span class="benefit-icon">♡</span><b>Bantuan personal</b><p>Diskusikan kebutuhan khusus langsung dengan admin sebelum menyetujui pesanan.</p></article>
 </div>
</section>
<section class="popular-section section reveal"><div class="section-heading"><span class="eyebrow">INSPIRASI PERJALANAN</span><h2>Jelajahi tujuan populer di Pulau Jawa dan Bali.</h2><p>Pilih inspirasi tujuan untuk mulai menyusun perjalanan Anda.</p></div>
<div class="popular-grid">
 <a class="popular-card" href="/rute-dari/banjarnegara/"><img src="${media.bandung}" alt="Perbukitan Lembang, Bandung Barat" loading="lazy"><span>JAWA BARAT</span><b>Bandung & Lembang</b><small>Wisata kota dan pegunungan ↗</small></a>
 <a class="popular-card" href="/layanan/transportasi-wisata/"><img src="${media.central}" alt="Lanskap dataran tinggi Dieng, Jawa Tengah" loading="lazy"><span>JAWA TENGAH</span><b>Dieng & Borobudur</b><small>Alam dan warisan budaya ↗</small></a>
 <a class="popular-card" href="/layanan/transportasi-wisata/"><img src="${media.east}" alt="Gunung Bromo, Jawa Timur" loading="lazy"><span>JAWA TIMUR</span><b>Bromo & Malang</b><small>Petualangan dan keluarga ↗</small></a>
 <a class="popular-card" href="/layanan/transportasi-wisata/"><img src="${media.tanahlot}" alt="Pura Tanah Lot, Bali" loading="lazy"><span>BALI</span><b>Ubud & Tanah Lot</b><small>Budaya dan panorama ↗</small></a>
</div></section>

<section class="area-showcase section reveal" id="area-layanan">
 <div class="section-heading"><span class="eyebrow">JANGKAUAN PERJALANAN</span><h2>Rencanakan perjalanan lintas kota dan provinsi.</h2><p>Jelajahi kawasan tujuan yang sering menjadi referensi konsultasi. Sebutkan kota asal, kota tujuan, tanggal, serta titik jemput agar admin dapat memeriksa kebutuhan perjalanan Anda.</p></div>
 <div class="area-editorial-grid">
  <a class="area-editorial-card area-wide" href="/rute-dari/banjarnegara/"><img src="${media.jakarta}" alt="Pemandangan kawasan Jakarta sebagai referensi perjalanan Jabodetabek" loading="lazy"><span class="area-shade"></span><span class="area-content"><small>KAWASAN METROPOLITAN</small><b>Jabodetabek</b><em>Jakarta · Bogor · Depok · Tangerang · Bekasi</em><strong>Jelajahi rute ↗</strong></span></a>
  <a class="area-editorial-card" href="/rute-dari/banjarnegara/"><img src="${media.bandung}" alt="Lanskap kawasan Bandung Jawa Barat" loading="lazy"><span class="area-shade"></span><span class="area-content"><small>JAWA BARAT</small><b>Bandung & sekitarnya</b><em>Cirebon · Garut · Tasikmalaya</em><strong>Jelajahi rute ↗</strong></span></a>
  <a class="area-editorial-card" href="/rute-dari/banjarnegara/"><img src="${media.central}" alt="Lanskap Jawa Tengah" loading="lazy"><span class="area-shade"></span><span class="area-content"><small>JAWA TENGAH</small><b>Banjarnegara & sekitarnya</b><em>Purwokerto · Semarang · Solo</em><strong>Jelajahi rute ↗</strong></span></a>
  <a class="area-editorial-card" href="/rute-dari/banjarnegara/"><img src="${media.yogyakarta}" alt="Kawasan Yogyakarta sebagai inspirasi tujuan perjalanan" loading="lazy"><span class="area-shade"></span><span class="area-content"><small>DAERAH ISTIMEWA YOGYAKARTA</small><b>Yogyakarta</b><em>Sleman · Bantul · Kulon Progo</em><strong>Jelajahi rute ↗</strong></span></a>
  <a class="area-editorial-card" href="/rute-dari/banjarnegara/"><img src="${media.surabaya}" alt="Kawasan Surabaya Jawa Timur" loading="lazy"><span class="area-shade"></span><span class="area-content"><small>JAWA TIMUR</small><b>Surabaya & Malang</b><em>Kediri · Madiun · Banyuwangi</em><strong>Jelajahi rute ↗</strong></span></a>
  <a class="area-editorial-card" href="/rute-dari/banjarnegara/"><img src="${media.bali}" alt="Pemandangan Pulau Bali sebagai referensi perjalanan" loading="lazy"><span class="area-shade"></span><span class="area-content"><small>PULAU BALI</small><b>Denpasar & sekitarnya</b><em>Badung · Gianyar · Tabanan</em><strong>Jelajahi rute ↗</strong></span></a>
 </div>
 <p class="area-disclaimer">Permintaan perjalanan travel pulang-pergi (PP) dapat diajukan setiap hari untuk wilayah dalam direktori. Jam keberangkatan, titik jemput, rute aktual, dan penugasan armada dikonfirmasi admin sebelum pesanan disetujui. Foto merupakan ilustrasi kawasan tujuan.</p>
</section>


<section class="trust-strip"><span>MITRA PERJALANAN ANDA</span><b>Antar kota</b><b>Antar provinsi</b><b>Travel PP</b><b>Carter & rental</b></section>
<section class="section" id="layanan"><div class="section-heading"><span class="eyebrow">LAYANAN KAMI</span><h2>Satu mitra untuk berbagai kebutuhan perjalanan.</h2><p>Ceritakan kebutuhan perjalanan Anda. Tim kami akan membantu memeriksa pilihan layanan, rute, jadwal, dan estimasi biaya.</p></div>
<div class="service-grid">
<article class="service-card"><img class="service-photo" src="${media.hiaceReference}" alt="Foto referensi Toyota Hiace Commuter untuk travel antarkota" loading="lazy"><span class="service-icon">↔</span><h3>Travel antar kota PP</h3><p>Permintaan perjalanan satu arah atau pulang-pergi dengan titik jemput dan antar yang dikonfirmasi.</p></article>
<article class="service-card"><img class="service-photo" src="${media.zenix}" alt="Foto referensi Toyota Innova Zenix untuk perjalanan privat" loading="lazy"><span class="service-icon">⌖</span><h3>Travel keluarga & privat</h3><p>Opsi kendaraan keluarga untuk perjalanan pribadi dan kebutuhan kerja.</p></article>
<article class="service-card"><img class="service-photo" src="${media.premio}" alt="Foto referensi Toyota Hiace Premio untuk carter" loading="lazy"><span class="service-icon">▣</span><h3>Carter & rental kendaraan</h3><p>Permintaan kendaraan beserta pengemudi sesuai tujuan dan durasi.</p></article>
<article class="service-card"><div class="service-photo-placeholder">Foto lokal ELF belum tersedia</div><span class="service-icon">▤</span><h3>Sewa Hiace & ELF</h3><p>Opsi kendaraan untuk perjalanan grup, wisata, sekolah, dan kegiatan bersama.</p></article>
<article class="service-card"><img class="service-photo" src="${media.bus}" alt="Foto referensi bus pariwisata Jetbus 5" loading="lazy"><span class="service-icon">⌁</span><h3>Bus pariwisata</h3><p>Big Bus dan Medium Bus melalui jaringan mitra sesuai kebutuhan rombongan.</p></article>
<article class="service-card"><img class="service-photo" src="${media.borobudur}" alt="Foto referensi destinasi wisata Borobudur" loading="lazy"><span class="service-icon">✧</span><h3>Wisata & rombongan</h3><p>Koordinasi transportasi untuk wisata keluarga, komunitas, dan perusahaan.</p></article>
<article class="service-card"><img class="service-photo" src="${media.plane}" alt="Foto ilustrasi pesawat mendarat di Bali untuk layanan tiket pesawat" loading="lazy"><span class="service-icon">✈</span><h3>Tiket pesawat</h3><p>Bantuan konsultasi kebutuhan tiket; jadwal dan harga mengikuti penyedia.</p></article>
<article class="service-card"><img class="service-photo" src="${media.ferry}" alt="Foto ilustrasi kapal penyeberangan penumpang" loading="lazy"><span class="service-icon">⌁</span><h3>Tiket kapal & penyeberangan</h3><p>Konsultasi kebutuhan tiket kapal dan penyeberangan sesuai rute serta jadwal operator.</p></article>
</div></section>

<section class="tour-section" id="paket-wisata"><div class="section-heading"><span class="eyebrow">INSPIRASI LIBURAN</span><h2>Berangkat untuk tujuan, pulang membawa cerita.</h2><p>Jelajahi ide paket wisata dan destinasi di berbagai wilayah. Minta penawaran transportasi dan susunan perjalanan sesuai rombongan Anda.</p></div><div class="tour-grid">
<article class="tour-card reveal"><div class="tour-photo"><img src="${media.central}" alt="Destinasi wisata Jawa Tengah" loading="lazy"><span>Jawa Tengah</span></div><div class="tour-copy"><h3>Dieng, Borobudur & Magelang</h3><p>Wisata alam pegunungan, candi, budaya, dan perjalanan keluarga.</p><a href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo, saya ingin konsultasi paket wisata Dieng dan Borobudur.")}" target="_blank" rel="noopener">Minta itinerary ↗</a></div></article>
<article class="tour-card reveal"><div class="tour-photo"><img src="${media.east}" alt="Pemandangan Gunung Bromo Jawa Timur" loading="lazy"><span>Jawa Timur</span></div><div class="tour-copy"><h3>Bromo, Malang & Batu</h3><p>Ide perjalanan alam, wisata keluarga, dan agenda rombongan.</p><a href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo, saya ingin konsultasi paket wisata Bromo Malang Batu.")}" target="_blank" rel="noopener">Minta itinerary ↗</a></div></article>
<article class="tour-card reveal"><div class="tour-photo"><img src="${media.bali}" alt="Pemandangan wisata Bali" loading="lazy"><span>Bali</span></div><div class="tour-copy"><h3>Eksplorasi Pulau Bali</h3><p>Wisata pantai, pura, budaya, dan panorama pulau dewata.</p><a href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo, saya ingin konsultasi paket wisata Bali.")}" target="_blank" rel="noopener">Minta itinerary ↗</a></div></article>
<article class="tour-card reveal"><div class="tour-photo"><img src="${media.west}" alt="Destinasi wisata Jawa Barat" loading="lazy"><span>Jawa Barat</span></div><div class="tour-copy"><h3>Bandung, Lembang & Pangandaran</h3><p>Wisata kota, kuliner, pegunungan, dan pantai.</p><a href="https://wa.me/62882019270163?text=${encodeURIComponent("Halo, saya ingin konsultasi paket wisata Jawa Barat.")}" target="_blank" rel="noopener">Minta itinerary ↗</a></div></article>
</div><p class="tour-disclaimer">Foto destinasi sebagai ilustrasi. Paket, tiket, akomodasi, jadwal, dan harga tidak otomatis termasuk; seluruh detail dikonfirmasi dalam penawaran admin.</p></section>
<section class="route-showcase" id="rute"><div class="route-showcase-head"><span class="eyebrow">ROUTE DISCOVERY · MITRA ABADI</span><h2>Temukan rute perjalanan Anda.</h2><p>Beberapa pilihan rute dari wilayah asal utama. Buka detail rute untuk membaca panduan dan mengirim permintaan konsultasi.</p></div><div class="route-feature-grid"><a class="route-feature-card" href="/rute/banjarnegara-ke-kota-administrasi-jakarta-pusat/"><div class="route-map-visual" aria-label="Ilustrasi peta rute Banjarnegara ke Jakarta"><img class="route-photo" src="${media.jakarta}" alt="Foto destinasi rute Banjarnegara ke Jakarta" loading="lazy"><span class="photo-route-tag">RUTE PP</span></div><div class="route-feature-copy"><div><small>RUTE PERJALANAN</small><h3>Banjarnegara <span>→</span> Jakarta</h3><p>Banjarnegara menuju Jakarta · Jakarta menuju Banjarnegara</p></div><strong>LIHAT RUTE <b>↗</b></strong></div></a><a class="route-feature-card" href="/rute/purbalingga-ke-kota-bandung/"><div class="route-map-visual" aria-label="Ilustrasi peta rute Purbalingga ke Bandung"><img class="route-photo" src="${media.bandung}" alt="Foto destinasi rute Purbalingga ke Bandung" loading="lazy"><span class="photo-route-tag">RUTE PP</span></div><div class="route-feature-copy"><div><small>RUTE PERJALANAN</small><h3>Purbalingga <span>→</span> Bandung</h3><p>Purbalingga menuju Bandung · Bandung menuju Purbalingga</p></div><strong>LIHAT RUTE <b>↗</b></strong></div></a><a class="route-feature-card" href="/rute/banyumas-ke-kota-yogyakarta/"><div class="route-map-visual" aria-label="Ilustrasi peta rute Banyumas ke Yogyakarta"><img class="route-photo" src="${media.yogyakarta}" alt="Foto destinasi rute Banyumas ke Yogyakarta" loading="lazy"><span class="photo-route-tag">RUTE PP</span></div><div class="route-feature-copy"><div><small>RUTE PERJALANAN</small><h3>Banyumas <span>→</span> Yogyakarta</h3><p>Banyumas menuju Yogyakarta · Yogyakarta menuju Banyumas</p></div><strong>LIHAT RUTE <b>↗</b></strong></div></a><a class="route-feature-card" href="/rute/cilacap-ke-kota-semarang/"><div class="route-map-visual" aria-label="Ilustrasi peta rute Cilacap ke Semarang"><img class="route-photo" src="${media.semarang}" alt="Foto destinasi rute Cilacap ke Semarang" loading="lazy"><span class="photo-route-tag">RUTE PP</span></div><div class="route-feature-copy"><div><small>RUTE PERJALANAN</small><h3>Cilacap <span>→</span> Semarang</h3><p>Cilacap menuju Semarang · Semarang menuju Cilacap</p></div><strong>LIHAT RUTE <b>↗</b></strong></div></a><a class="route-feature-card" href="/rute/kebumen-ke-kota-surabaya/"><div class="route-map-visual" aria-label="Ilustrasi peta rute Kebumen ke Surabaya"><img class="route-photo" src="${media.surabaya}" alt="Foto destinasi rute Kebumen ke Surabaya" loading="lazy"><span class="photo-route-tag">RUTE PP</span></div><div class="route-feature-copy"><div><small>RUTE PERJALANAN</small><h3>Kebumen <span>→</span> Surabaya</h3><p>Kebumen menuju Surabaya · Surabaya menuju Kebumen</p></div><strong>LIHAT RUTE <b>↗</b></strong></div></a><a class="route-feature-card" href="/rute/banjarnegara-ke-kota-denpasar/"><div class="route-map-visual" aria-label="Ilustrasi peta rute Banjarnegara ke Denpasar"><img class="route-photo" src="${media.bali}" alt="Foto destinasi rute Banjarnegara ke Denpasar" loading="lazy"><span class="photo-route-tag">RUTE PP</span></div><div class="route-feature-copy"><div><small>RUTE PERJALANAN</small><h3>Banjarnegara <span>→</span> Denpasar</h3><p>Banjarnegara menuju Denpasar · Denpasar menuju Banjarnegara</p></div><strong>LIHAT RUTE <b>↗</b></strong></div></a></div><div class="route-showcase-foot"><a href="/rute-dari/banjarnegara/">Jelajahi direktori rute lainnya <b>→</b></a><span>Estimasi total biaya tersedia pada halaman detail rute.</span></div></section>

<section class="section fleet-section" id="armada"><div class="section-heading"><span class="eyebrow">KATALOG PILIHAN KENDARAAN</span><h2>Temukan armada yang sesuai dengan perjalanan.</h2><p>Mulai dari kendaraan keluarga hingga transportasi rombongan. Foto adalah referensi model kendaraan, bukan dokumentasi unit yang dijamin akan ditugaskan. Unit dan ketersediaan dikonfirmasi admin.</p></div><div class="fleet-grid">
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">TRAVEL & CARTER</span><h3>Hiace Commuter</h3><p>Kapasitas referensi 14–15 penumpang untuk perjalanan antarkota dan rombongan.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">TRAVEL & CARTER</span><h3>Hiace Premio</h3><p>Kapasitas referensi 11–14 penumpang dengan kabin semi-bonnet.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">KELUARGA & PRIVAT</span><h3>Innova Zenix</h3><p>MPV keluarga untuk perjalanan privat dan kebutuhan bisnis.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">KELUARGA & PRIVAT</span><h3>Innova Reborn</h3><p>MPV untuk perjalanan keluarga dan antarkota.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">ROMBONGAN</span><h3>ELF Microbus</h3><p>Microbus untuk wisata, ziarah, kegiatan sekolah, dan grup.</p><b>Konfirmasi konfigurasi kursi</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">WISATA & GRUP</span><h3>Medium Bus</h3><p>Referensi bus medium kelas 31–35 kursi untuk kegiatan rombongan.</p><b>Melalui jaringan mitra</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">WISATA & GRUP</span><h3>Big Bus Pariwisata</h3><p>Pilihan bus Jetbus 5 kapasitas referensi hingga 50 seat.</p><b>Melalui jaringan mitra</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">KELUARGA</span><h3>Toyota Avanza</h3><p>MPV untuk perjalanan keluarga dan kebutuhan harian.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">KELUARGA</span><h3>Toyota Calya</h3><p>Kendaraan kompak untuk perjalanan ringan.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">MINIVAN</span><h3>Daihatsu Luxio</h3><p>Minivan keluarga dengan ruang kabin praktis.</p><b>Konfirmasi unit aktual</b></article>
<article class="fleet-card fleet-photo-card"><div class="fleet-no-photo">Foto model tersedia pada katalog armada</div><span class="fleet-type">MINIVAN</span><h3>Suzuki APV</h3><p>Kendaraan serbaguna untuk keluarga atau grup kecil.</p><b>Konfirmasi unit aktual</b></article>
</div><p class="fleet-note">Seluruh foto kendaraan di atas adalah referensi model. Armada aktual, tahun kendaraan, kapasitas kursi, fasilitas, status kepemilikan, dan ketersediaan wajib dikonfirmasi sebelum pemesanan.</p></section>

<section class="section fare-feature" id="tarif"><div class="section-heading"><span class="eyebrow">ESTIMASI TARIF PERJALANAN</span><h2>Hitung gambaran biaya sebelum konsultasi.</h2><p>Masukkan jarak sekali jalan, jumlah penumpang, dan jenis perjalanan untuk melihat estimasi total biaya.</p></div><div class="fare-layout"><div class="fare-copy"><span class="fare-kicker">ESTIMASI TOTAL</span><strong>Biaya untuk seluruh penumpang</strong><p>Perkiraan ditampilkan sebagai total untuk seluruh penumpang yang dipilih. Nilai akhir mengikuti alamat jemput/antar, tanggal, layanan, armada, dan konfirmasi admin.</p><ul><li>Estimasi dihitung dari jarak jalan dan jenis perjalanan yang dipilih.</li><li>Jumlah yang ditampilkan adalah total untuk jumlah penumpang yang dipilih.</li><li>Biaya tol, parkir, penyeberangan, waktu tunggu, dan kebutuhan khusus dibicarakan terpisah.</li></ul><a class="text-link" href="/rute-dari/banjarnegara/">Jelajahi direktori rute ↗</a></div><div class="fare-calc-card"><div class="fare-calc-fields"><label>Jarak sekali jalan (km)<input id="fare-distance" type="number" min="1" step="0.1" inputmode="decimal" placeholder="Contoh: 120"></label><label>Jumlah penumpang<select id="fare-passengers"><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="4">4 orang</option><option value="5">5 orang</option><option value="6">6 orang</option><option value="10">10 orang</option><option value="15">15 orang</option><option value="20">20 orang</option></select></label><label class="fare-trip-field">Jenis perjalanan<select id="fare-trip-type"><option value="oneway">Sekali jalan</option><option value="pp">Pulang-pergi (PP)</option></select></label></div><div class="fare-result" aria-live="polite"><small>ESTIMASI TOTAL BIAYA</small><strong id="fare-total">Masukkan jarak</strong><p id="fare-detail">Estimasi total untuk jumlah penumpang yang dipilih akan muncul di sini.</p></div><p class="fare-note">Hasil ini adalah estimasi total, bukan penawaran final. Tarif final mengikuti alamat jemput/antar, jarak aktual, tanggal, layanan, armada, dan konfirmasi admin.</p><a class="btn btn-primary fare-cta" href="#pemesanan">Lanjut konsultasi pemesanan ↗</a></div></div></section>
<section class="process-section"><div class="section-heading"><span class="eyebrow">CARA PEMESANAN</span><h2>Empat langkah merencanakan perjalanan.</h2><p>Proses konsultasi dibuat sederhana agar kebutuhan perjalanan dapat diperiksa sebelum ada konfirmasi.</p></div><div class="process-grid"><article><img class="process-photo" src="${media.transfer}" alt="Ilustrasi konsultasi perjalanan" loading="lazy"><span>01</span><h3>Kirim detail perjalanan</h3><p>Isi rute, tanggal pergi dan pulang, jumlah penumpang, serta titik jemput.</p></article><article><img class="process-photo" src="${media.hiaceReference}" alt="Ilustrasi proses perjalanan" loading="lazy"><span>02</span><h3>Admin memeriksa permintaan</h3><p>Tim memeriksa cakupan layanan, kebutuhan kendaraan, dan kemungkinan jadwal.</p></article><article><img class="process-photo" src="${media.central}" alt="Ilustrasi proses perjalanan" loading="lazy"><span>03</span><h3>Terima informasi tarif</h3><p>Admin menyampaikan estimasi atau penawaran sesuai detail perjalanan.</p></article><article><img class="process-photo" src="${media.hiaceReference}" alt="Ilustrasi proses perjalanan" loading="lazy"><span>04</span><h3>Konfirmasi pemesanan</h3><p>Pemesanan berlaku setelah detail, tarif, dan ketersediaan disepakati.</p></article></div></section>
<section class="section booking-section" id="pemesanan"><div class="section-heading"><span class="eyebrow">KONSULTASI PERJALANAN</span><h2>Ceritakan rute yang Anda butuhkan.</h2><p>Lengkapi informasi awal. Formulir akan menyiapkan pesan WhatsApp untuk dikirim kepada admin. Pengiriman pesan dan konfirmasi tetap dilakukan oleh Anda dan admin.</p></div><form class="booking-form" id="booking-form">
<label>Nama Anda<input name="nama" autocomplete="name" placeholder="Nama pemesan" required></label>
<label>Nomor WhatsApp<input name="telepon" inputmode="tel" autocomplete="tel" placeholder="Nomor yang bisa dihubungi" required></label>
<label>Asal perjalanan<input name="asal" type="search" list="indonesia-region-options" placeholder="Ketik kota / kabupaten asal" required></label>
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
<details><summary>Apakah semua rute di website pasti tersedia setiap hari?</summary><p>Permintaan perjalanan PP dapat diajukan setiap hari melalui kanal resmi. Jam keberangkatan, titik jemput, penugasan armada, dan perjalanan kembali tetap dikonfirmasi admin untuk tanggal yang diminta.</p></details>
<details><summary>Apakah bisa memesan perjalanan pulang-pergi?</summary><p>Bisa mengajukan permintaan perjalanan PP. Sampaikan tanggal pergi dan tanggal kembali agar admin dapat memeriksa permintaan tersebut.</p></details>
<details><summary>Apakah tersedia layanan jemput dari alamat rumah?</summary><p>Anda dapat mengajukan penjemputan dari alamat tertentu. Cakupan area dan kemungkinan penjemputan perlu dikonfirmasi terlebih dahulu.</p></details>
<details><summary>Bagaimana mengetahui harga perjalanan?</summary><p>Tarif bergantung pada rute, tanggal, jumlah penumpang, jenis kendaraan, dan titik layanan. Mintalah penawaran kepada admin untuk memperoleh harga final.</p></details>
<details><summary>Apakah bisa carter Hiace, ELF, atau bus?</summary><p>Anda dapat mengajukan kebutuhan carter atau rombongan. Jenis kendaraan, kapasitas, jadwal, dan ketersediaan akan dikonfirmasi admin.</p></details>
<details><summary>Apakah website ini menerima pembayaran langsung?</summary><p>Belum. Website ini menyiapkan konsultasi melalui WhatsApp. Ikuti instruksi pembayaran hanya setelah menerima konfirmasi resmi dari admin.</p></details>
</div></section>
<section class="section split-section" id="tentang"><div><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>Informasi jelas sebelum Anda berangkat.</h2></div><div><p>Kami mengutamakan komunikasi yang jelas sejak konsultasi. Sampaikan tanggal perjalanan, jumlah penumpang, kota asal, tujuan, serta kebutuhan perjalanan pulang-pergi.</p><p><b>Catatan pemesanan:</b> informasi rute di website merupakan referensi permintaan perjalanan, bukan jaminan keberangkatan atau ketersediaan armada. Jadwal, titik layanan, jenis kendaraan, dan harga final wajib dikonfirmasi oleh admin.</p><a class="text-link" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%2C%20saya%20ingin%20memastikan%20rute%20dan%20jadwal." target="_blank" rel="noopener">Tanyakan detail perjalanan ↗</a></div></section>
<section class="cta-section cta-with-image"><div class="cta-copy"><span class="eyebrow">SIAP MERENCANAKAN PERJALANAN?</span><h2>Ceritakan rute PP yang Anda butuhkan.</h2><p>Konsultasikan tanggal, jumlah penumpang, titik jemput, dan tujuan melalui WhatsApp.</p><a class="btn btn-light" href="https://wa.me/62882019270163?text=Halo%20Mitra%20Abadi%20Transport%2C%20saya%20ingin%20konsultasi%20rute%20travel%20PP." target="_blank" rel="noopener">Hubungi Mitra Abadi ↗</a></div><img class="cta-illustration" src="${media.bus}" alt="Foto referensi bus pariwisata untuk perjalanan rombongan" loading="lazy"></section>`;
fs.writeFileSync(path.join(out,"index.html"),page({title:"Pusat Travel Murah | Mitra Abadi Transport — Travel PP Jawa & Bali",description:"Pusat Travel Murah Mitra Abadi Transport. Konsultasi travel pulang-pergi (PP), rute kabupaten/kota dan kecamatan di Jabodetabek, seluruh Jawa, dan Bali.",canonical:domain+"/",body:homeBody}));

const routeUrls = [];
const routeIndex = {};
let routeTemplateMeta = null;
const makeRoutePage = (from, to, province) => {
  const routeSlug = slug(from+"-ke-"+to);
  const url = domain+"/rute/"+routeSlug+"/";
  if (routeIndex[routeSlug] && (routeIndex[routeSlug].from !== from || routeIndex[routeSlug].to !== to)) throw new Error("Route slug collision: " + routeSlug);
  if (routeUrls.includes(url)) return;
  routeUrls.push(url);
  const areaType = name => name.startsWith("Kecamatan ") ? "Kecamatan" : name.startsWith("Provinsi ") ? "Provinsi" : name.startsWith("Kabupaten ") ? "Kabupaten" : name.startsWith("Kota ") ? "Kota" : "Wilayah";
  routeIndex[routeSlug] = { from, to, province, photo: routePhotoFor(province), fromType: areaType(from), toType: areaType(to), reverseSlug: slug(to+"-ke-"+from) };
  if (routeUrls.length > 1) return;
  routeTemplateMeta = { from, to, province, slug: routeSlug, reverseSlug: slug(to+"-ke-"+from) };
  const title = "Travel PP "+from+" ↔ "+to+" | Mitra Abadi Transport";
  const description = "Informasi rute perjalanan pulang-pergi (PP) "+from+" dan "+to+", "+province+". Lihat peta rute, estimasi jarak jalan, kalkulator biaya perjalanan, pilihan armada, dan konsultasi Mitra Abadi Transport.";
  const whatsapp = encodeURIComponent("Halo Mitra Abadi Transport, saya ingin konsultasi perjalanan PP "+from+" ↔ "+to+". Mohon konfirmasi jarak, titik jemput/antar, jadwal, pilihan armada, dan penawaran final.");
  const body = [
    '<section class="route-hero"><img class="route-hero-photo" src="__ROUTE_HERO_IMAGE__" alt="Foto referensi destinasi '+escapeHtml(province)+'" loading="lazy"><a class="back-link" href="/#rute">← Kembali ke jaringan rute</a><span class="eyebrow">RUTE PERJALANAN PULANG-PERGI · JAWA & BALI</span><h1>Travel PP <em>'+escapeHtml(from)+' ↔ '+escapeHtml(to)+'</em></h1><p>Rencanakan perjalanan dua arah antara '+escapeHtml(from)+' dan '+escapeHtml(to)+'. Permintaan perjalanan PP untuk rute ini dapat diajukan setiap hari. Tentukan tanggal pergi dan kembali, titik jemput, tujuan, serta jumlah penumpang; admin akan mengonfirmasi jam keberangkatan dan penugasan armada.</p><div class="route-hero-actions"><a class="btn btn-primary" href="https://wa.me/62882019270163?text='+whatsapp+'" target="_blank" rel="noopener">Konsultasi rute ini ↗</a><a class="btn btn-ghost" href="/rute/'+slug(to+"-ke-"+from)+'/">Lihat halaman arah sebaliknya</a></div><div class="route-hero-proof"><span>PP setiap hari · sesuai konfirmasi</span><span>Peta rute jalan</span><span>Estimasi total perjalanan</span></div></section>',
    '<section class="route-map-section section" id="peta-rute"><div class="section-heading"><span class="eyebrow">PETA & JARAK PERJALANAN</span><h2>Lihat jalur perjalanan di peta.</h2><p>Peta mencari rute jalan berdasarkan pusat wilayah asal dan tujuan. Jarak aktual dapat berubah mengikuti alamat jemput, alamat antar, kondisi jalan, dan penyeberangan.</p></div><div class="route-map-layout"><div class="route-map-panel"><div id="route-map" class="route-map" role="img" aria-label="Peta rute perjalanan dari '+escapeHtml(from)+' ke '+escapeHtml(to)+'"></div><div class="route-address-fields"><label for="route-origin-address">Alamat/titik jemput yang lebih tepat</label><input id="route-origin-address" type="text" value="'+escapeHtml(from)+'" placeholder="Contoh: nama jalan, kecamatan, kota"><label for="route-destination-address">Alamat/titik tujuan yang lebih tepat</label><input id="route-destination-address" type="text" value="'+escapeHtml(to)+'" placeholder="Contoh: nama jalan, kecamatan, kota"></div><div class="map-actions"><button type="button" class="map-calculate-btn" id="calculate-route">Tampilkan peta & hitung jarak</button><a id="open-google-maps" href="https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(from)+'&destination='+encodeURIComponent(to)+'&travelmode=driving" target="_blank" rel="noopener">Buka petunjuk Google Maps ↗</a></div><p id="route-map-status" class="map-status" aria-live="polite">Tekan tombol untuk memuat peta dan menghitung jarak jalan perkiraan.</p></div>',
    '<aside class="route-estimator" id="kalkulator-tarif"><span class="eyebrow">KALKULATOR ESTIMASI</span><h2>Perkiraan biaya perjalanan.</h2><p>Kalkulator menghitung estimasi total perjalanan pulang-pergi berdasarkan jalur jalan pada peta dan jumlah penumpang yang dipilih.</p><label for="route-passengers">Jumlah penumpang</label><select id="route-passengers"><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="4">4 orang</option><option value="5">5 orang</option><option value="6">6 orang</option><option value="7">7 orang</option><option value="8">8 orang</option><option value="9">9 orang</option><option value="10">10 orang</option><option value="11">11 orang</option><option value="12">12 orang</option><option value="13">13 orang</option><option value="14">14 orang</option><option value="15">15 orang</option><option value="16">16 orang</option><option value="20">20 orang</option><option value="25">25 orang</option><option value="30">30 orang</option><option value="40">40 orang</option><option value="50">50 orang</option></select><p class="estimate-trip-note">Perhitungan otomatis untuk perjalanan pulang-pergi (pergi dan kembali).</p><div class="estimate-distance"><span>Jarak jalan sekali arah</span><b id="route-distance">Belum dihitung</b></div><div class="estimate-result"><small>ESTIMASI TOTAL UNTUK <span id="estimate-count">1 penumpang</span></small><strong id="estimate-total">—</strong></div><p class="estimate-disclaimer">Estimasi total dihitung dari jarak jalan PP pada peta dan jumlah penumpang yang dipilih. Nilai akhir mengikuti alamat jemput dan tujuan yang sebenarnya. Tol, parkir, penyeberangan, waktu tunggu, dan kebutuhan khusus dikonfirmasi admin sebelum pemesanan.</p><a class="estimate-whatsapp" id="estimate-whatsapp" href="https://wa.me/62882019270163?text='+whatsapp+'" target="_blank" rel="noopener">Kirim rincian perjalanan ↗</a></aside></div></section>',
    '<section class="section route-detail"><div class="route-detail-card"><span>RUTE PERGI</span><b>'+escapeHtml(from)+'</b><i>↔</i><span>RUTE PULANG</span><b>'+escapeHtml(to)+'</b><p class="route-card-note">Kedua arah dapat diminta dalam satu rencana perjalanan PP. Titik awal dan akhir perjalanan dapat disesuaikan setelah dikonfirmasi admin.</p></div><div class="route-detail-copy"><span class="eyebrow">INFORMASI LENGKAP RUTE</span><h2>Perjalanan dua arah yang direncanakan dengan jelas.</h2><p>Halaman ini membantu Anda memeriksa gambaran perjalanan antara '+escapeHtml(from)+' dan '+escapeHtml(to)+'. Anda bebas menentukan wilayah mana yang menjadi titik awal. Untuk layanan door-to-door, sampaikan alamat atau titik jemput dan tujuan yang lebih spesifik saat konsultasi.</p><h3>Hal yang dapat Anda konsultasikan</h3><ul><li>Tanggal dan perkiraan jam keberangkatan untuk perjalanan pergi maupun pulang.</li><li>Alamat penjemputan dan pengantaran, termasuk titik temu jika akses kendaraan terbatas.</li><li>Jumlah penumpang, ukuran bagasi, kebutuhan anak atau lansia, dan barang bawaan.</li><li>Pilihan layanan reguler, carter privat, kendaraan keluarga, Hiace, ELF, atau bus pariwisata untuk rombongan.</li><li>Kebutuhan perjalanan tambahan seperti wisata, singgah beberapa lokasi, atau perjalanan dengan durasi tertentu.</li></ul><h3>Area layanan dan akses</h3><p>Rute ini berada dalam direktori wilayah Jabodetabek, Banten, Jawa Barat, Jawa Tengah, DI Yogyakarta, Jawa Timur, dan Bali. Peta menampilkan jalur jalan perkiraan dari pusat wilayah; jangkauan penjemputan dan akses akhir tetap perlu diperiksa berdasarkan alamat sebenarnya.</p><h3>Pilihan armada</h3><p>Untuk perjalanan keluarga dan grup tersedia pilihan konsultasi kendaraan seperti Avanza, Calya, Luxio, APV, Innova Zenix/Reborn, Hiace Commuter, Hiace Premio, dan ELF Microbus. Bus pariwisata 50 seat Jetbus 5 serta medium bus terutama untuk kebutuhan wisata atau rombongan. Jenis unit, kapasitas, dan ketersediaan aktual harus dikonfirmasi sebelum pemesanan.</p><h3>Bagaimana proses pemesanan?</h3><ol><li>Isi kebutuhan perjalanan dan titik jemput/antar.</li><li>Admin memeriksa cakupan, akses, jadwal, serta ketersediaan kendaraan.</li><li>Anda menerima penawaran dan rincian ketentuan perjalanan.</li><li>Pesanan dilanjutkan setelah Anda menyetujui detail dan instruksi resmi.</li></ol><p><b>Informasi penting:</b> halaman ini bukan konfirmasi jadwal, kursi, atau kendaraan. Estimasi kalkulator bukan harga final dan dapat berubah setelah pemeriksaan alamat serta kebutuhan perjalanan.</p><a class="text-link" href="https://wa.me/62882019270163?text='+whatsapp+'" target="_blank" rel="noopener">Diskusikan kebutuhan perjalanan melalui WhatsApp ↗</a></div></section>',
    '<section class="section route-local-context" id="panduan-wilayah"><div class="section-heading"><span class="eyebrow">PANDUAN KHUSUS WILAYAH</span><h2>Panduan perjalanan '+escapeHtml(from)+' menuju '+escapeHtml(to)+'.</h2><p>Rute ini menghubungkan '+escapeHtml(from)+' dan '+escapeHtml(to)+' di kawasan '+escapeHtml(province)+'. Permintaan perjalanan pulang-pergi dapat diajukan setiap hari. Jarak, waktu tempuh, akses alamat, dan jam keberangkatan diperiksa berdasarkan peta serta detail perjalanan yang Anda kirim.</p></div><div class="route-context-grid"><article><h3>Karakter area tujuan</h3><p>Periksa karakter area tujuan dan akses alamat akhir sebelum memilih layanan.</p></article><article><h3>Pemeriksaan sebelum keberangkatan</h3><ul><li>Pastikan alamat jemput dan tujuan lengkap.</li><li>Konfirmasi tanggal, waktu, jumlah penumpang, dan bagasi.</li><li>Periksa akses jalan, titik temu, dan kemungkinan biaya tambahan.</li></ul></article><article><h3>Informasi untuk penawaran</h3><p>Admin perlu memeriksa cakupan layanan, jadwal, ketersediaan armada, dan harga final.</p></article></div></section>',
    '<section class="route-faq-section section"><div class="section-heading"><span class="eyebrow">PERTANYAAN UMUM</span><h2>Yang perlu diketahui sebelum berangkat.</h2></div><div class="faq-list"><details><summary>Apakah perjalanan ini benar-benar bisa PP?</summary><p>Permintaan perjalanan PP dapat diajukan setiap hari. Tanggal pergi dan kembali, jam keberangkatan, serta penugasan armada dikonfirmasi admin.</p></details><details><summary>Apakah saya harus berangkat dari Banjarnegara atau BRALINGMASCAKEB?</summary><p>Tidak. Anda dapat mengajukan wilayah asal dan tujuan sesuai cakupan layanan. Admin akan memeriksa titik jemput, titik antar, dan ketersediaan layanan.</p></details><details><summary>Berapa tarif perjalanan per rute?</summary><p>Kalkulator menampilkan estimasi total berdasarkan jarak jalan PP dan jumlah penumpang yang dipilih. Nilai akhir menyesuaikan alamat jemput dan tujuan yang sebenarnya; tol, parkir, penyeberangan, waktu tunggu, dan kebutuhan khusus dikonfirmasi admin.</p></details><details><summary>Apakah estimasi sudah termasuk tol, parkir, dan penyeberangan?</summary><p>Belum tentu. Komponen tambahan tersebut dibahas dan dikonfirmasi secara terpisah oleh admin sesuai rute serta kebutuhan perjalanan.</p></details><details><summary>Bagaimana memastikan armada dan jadwal?</summary><p>Hubungi admin dengan tanggal, jumlah penumpang, alamat, dan jenis layanan yang diinginkan. Jadwal serta unit hanya dianggap tersedia setelah mendapat konfirmasi.</p></details></div></section>',
    '<section class="tour-section" id="route-tourism-placeholder"><div class="section-heading"><span class="eyebrow">PAKET WISATA & DESTINASI</span><h2>Inspirasi tujuan sesuai wilayah perjalanan.</h2><p>Daftar destinasi disesuaikan dengan provinsi tujuan dan dapat dikonsultasikan bersama admin.</p></div></section>',
    '<section class="cta-section cta-visual"><div class="cta-visual-copy"><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>Siap Memulai Perjalanan Bersama Mitra Abadi Transport?</h2><p>Hubungi kami untuk pemesanan travel door to door, perjalanan PP, charter kendaraan, rental mobil, wisata, dan transportasi rombongan. Sampaikan tujuan, tanggal, serta jumlah penumpang untuk dibantu tim kami.</p><a class="btn btn-light" href="https://wa.me/62882019270163?text='+whatsapp+'" target="_blank" rel="noopener">☏ Hubungi Sekarang</a></div><div class="cta-visual-image"><div class="route-visual-placeholder" role="img" aria-label="Ilustrasi rute perjalanan"><span>PERJALANAN NYAMAN</span><strong>MITRA ABADI TRANSPORT</strong></div><span>Perjalanan nyaman dimulai dari sini</span></div></section>'
  ].join("");
  const templateBody = body
    // Replace visible HTML text before URL-encoded query values. For single-word
    // locations encodeURIComponent(value) equals the visible value; the previous
    // order incorrectly inserted %20 escapes into reverse-route headings.
    .replaceAll(escapeHtml(from), "__FROM__")
    .replaceAll(escapeHtml(to), "__TO__")
    .replaceAll(encodeURIComponent(from), "__FROM_ENCODED__")
    .replaceAll(encodeURIComponent(to), "__TO_ENCODED__")
    .replaceAll(escapeHtml(province), "__PROVINCE__")
    .replaceAll(slug(to+"-ke-"+from), "__REVERSE_SLUG__");
  const templateTitle = title.replaceAll(from, "__FROM__").replaceAll(to, "__TO__");
  const templateDescription = description.replaceAll(from, "__FROM__").replaceAll(to, "__TO__").replaceAll(province, "__PROVINCE__");
  fs.writeFileSync(path.join(out,"_route-template.html"),page({title:templateTitle,description:templateDescription,canonical:domain+"/rute/__ROUTE_SLUG__/",body:templateBody,robots:"noindex,nofollow"}));
};
for (const origin of origins) {
  for (const [destination,province,districtParent] of routeDestinations) {
    const normalizedDestination = destination.replace(/^Kabupaten |^Kota /,"");
    const normalizedParent = String(districtParent||"").replace(/^Kabupaten |^Kota /,"");
    const isOriginAlias = origins.some(item => item.toLowerCase() === normalizedDestination.toLowerCase());
    if (isOriginAlias || normalizedParent.toLowerCase() === origin.toLowerCase()) continue;
    makeRoutePage(origin, destination, province);
    makeRoutePage(destination, origin, "Jawa Tengah");
  }
}
for (let i=0;i<origins.length;i++) {
  for (let j=i+1;j<origins.length;j++) {
    makeRoutePage(origins[i],origins[j],"Jawa Tengah");
    makeRoutePage(origins[j],origins[i],"Jawa Tengah");
  }
}
for (const [routeSlug,route] of Object.entries(routeIndex)) {
  const reverse = routeIndex[route.reverseSlug];
  if (!reverse || reverse.from !== route.to || reverse.to !== route.from || reverse.reverseSlug !== routeSlug) {
    throw new Error("Missing or asymmetric reverse route: " + routeSlug);
  }
}
fs.writeFileSync(path.join(out,"assets","route-index.json"),JSON.stringify(routeIndex));
fs.writeFileSync(path.join(out,"assets","route-template-meta.json"),JSON.stringify(routeTemplateMeta));
const hubUrls = [];
const hubRouteLinks = new Set();
for (const origin of origins) {
  const hubSlug = slug(origin);
  const hubUrl = domain+"/rute-dari/"+hubSlug+"/";
  hubUrls.push(hubUrl);
  const originIndex = origins.findIndex(item => item.toLowerCase() === origin.toLowerCase());
  const eligibleDestinations = routeDestinations.filter(([destination,province,districtParent]) => {
    const destinationName = destination.replace(/^Kabupaten |^Kota /,"").toLowerCase();
    const parentName = String(districtParent||"").replace(/^Kabupaten |^Kota /,"").toLowerCase();
    const isOriginAlias = origins.some(item => item.toLowerCase() === destinationName);
    return !isOriginAlias && destinationName !== origin.toLowerCase() && parentName !== origin.toLowerCase();
  });
  const grouped = new Map();
  for (const [destination,province] of eligibleDestinations) {
    if (!grouped.has(province)) grouped.set(province, []);
    grouped.get(province).push(destination);
  }
  if (!grouped.has("Jawa Tengah")) grouped.set("Jawa Tengah", []);
  grouped.get("Jawa Tengah").push(...origins.slice(originIndex+1));
  const links = [...grouped.entries()].map(([province,names]) => {
    const items = [...new Set(names)].map(destination => {
      const out = "/rute/"+slug(origin+"-ke-"+destination)+"/";
      const back = "/rute/"+slug(destination+"-ke-"+origin)+"/";
      if (hubRouteLinks.has(out) || hubRouteLinks.has(back)) throw new Error("Duplicate route link across origin hubs: " + destination);
      hubRouteLinks.add(out); hubRouteLinks.add(back);
      return "<a href=\"" + out + "\">" + escapeHtml(origin) + " → " + escapeHtml(destination) + "</a><a href=\"" + back + "\">" + escapeHtml(destination) + " → " + escapeHtml(origin) + "</a>";
    }).join("");
    return '<section class="route-hub-group"><h2>' + escapeHtml(province) + '</h2><div class="route-links">' + items + '</div></section>';
  }).join("");
  const hubBody = '<section class="route-hero"><a class="back-link" href="/#rute">← Kembali</a><span class="eyebrow">DIREKTORI RUTE DUA ARAH</span><h1>Jaringan rute PP yang terhubung dengan <em>' + escapeHtml(origin) + '</em></h1><p>Direktori rute travel pulang-pergi (PP) yang dapat diajukan setiap hari dari wilayah ini maupun dari wilayah tujuan. Daftar disusun menurut provinsi dan mencakup kabupaten/kota, kecamatan, serta halaman provinsi. Buka halaman rute untuk memeriksa peta, panduan wilayah, estimasi perjalanan, dan mengirim permintaan tanggal pergi serta kembali. Jam dan penugasan armada dikonfirmasi admin.</p></section><section class="section"><div class="section-heading"><h2>Daftar seluruh rute berdasarkan provinsi.</h2><p>Gunakan daftar isi untuk menuju wilayah. Buka halaman rute untuk melihat estimasi total berdasarkan jarak jalan dan jumlah penumpang. Nilai akhir dikonfirmasi admin.</p></div>' + links + '</section>' + tourSection("Jawa Tengah",origin,"berbagai destinasi");
  const dir = path.join(out,"rute-dari",hubSlug); fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),page({title:"Jaringan Rute Travel PP "+origin+" dan Wilayah Lain | Mitra Abadi Transport",description:"Direktori rute travel pulang-pergi (PP) yang dapat diajukan setiap hari dari "+origin+" ke kabupaten, kota, kecamatan, dan provinsi di Jawa, Jabodetabek, serta Bali.",canonical:hubUrl,body:hubBody}));
}
const privacyBody = `<section class="route-hero"><span class="eyebrow">INFORMASI</span><h1>Kebijakan <em>Privasi</em></h1><p>Kami menghargai informasi yang Anda sampaikan saat menghubungi Mitra Abadi Transport.</p></section><section class="section prose"><h2>Informasi yang Anda berikan</h2><p>Jika Anda menghubungi kami melalui WhatsApp, telepon, atau email, Anda dapat menyampaikan nama, nomor kontak, detail perjalanan, dan informasi lain yang diperlukan untuk menanggapi permintaan Anda.</p><h2>Penggunaan informasi</h2><p>Informasi digunakan untuk menanggapi pertanyaan, memeriksa permintaan layanan, dan membantu proses pemesanan. Jangan mengirimkan informasi sensitif yang tidak diperlukan.</p><h2>Kontak</h2><p>PT MBAREP JAYA TRANS — <a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a>.</p></section>`;
fs.mkdirSync(path.join(out,"kebijakan-privasi"),{recursive:true});
fs.writeFileSync(path.join(out,"kebijakan-privasi","index.html"),page({title:"Kebijakan Privasi | Mitra Abadi Transport",description:"Kebijakan privasi Mitra Abadi Transport.",canonical:domain+"/kebijakan-privasi/",body:privacyBody}));
fs.writeFileSync(path.join(out,"404.html"),page({title:"Halaman tidak ditemukan | Mitra Abadi Transport",description:"Halaman yang Anda cari tidak ditemukan.",canonical:domain+"/404.html",robots:"noindex,follow",body:`<section class="route-hero"><span class="eyebrow">404</span><h1>Halaman tidak <em>ditemukan.</em></h1><p>Silakan kembali ke halaman utama untuk menemukan informasi layanan dan rute.</p><a class="btn btn-primary" href="/">Kembali ke beranda</a></section>`}));

const writeInfoPage = (slugName,title,description,body) => {
  const u=domain+"/"+slugName+"/"; const d=path.join(out,slugName);
  fs.mkdirSync(d,{recursive:true});
  fs.writeFileSync(path.join(d,"index.html"),page({title,description,canonical:u,body}));
};
const companyProfileBody = '<section class="route-hero"><span class="eyebrow">PT MBAREP JAYA TRANS · MITRA ABADI TRANSPORT</span><h1>Solusi perjalanan <em>aman, nyaman, dan terpercaya.</em></h1><p>Mitra Abadi Transport adalah brand layanan perjalanan yang dikelola PT MBAREP JAYA TRANS, berbasis di Banjarnegara, Jawa Tengah. Kami membantu kebutuhan travel antarkota, perjalanan keluarga, charter kendaraan, rental mobil, transportasi rombongan, dan wisata melalui armada operasional serta jaringan mitra yang dikonfirmasi sebelum layanan.</p><div class="route-hero-actions"><a class="btn btn-primary" href="https://wa.me/62882019270163" target="_blank" rel="noopener">Hubungi layanan resmi ↗</a><a class="btn btn-ghost" href="/kontak/">Lihat kontak & alamat</a></div></section><section class="profile-brand-visual"><div class="profile-brand-logo"><img src="/gambar-lokal/06_Logo_Transparan_Mitra_Abadi_Transport.png" alt="Logo Mitra Abadi Transport" loading="lazy"></div><div class="profile-brand-poster"><img src="/gambar-lokal/10-branding-perusahaan.png" alt="Materi visual branding Mitra Abadi Transport" loading="lazy"><p>Materi grafis identitas perusahaan. Elemen dekoratif pada poster bukan sertifikat, penilaian pihak ketiga, atau ulasan pelanggan.</p></div></section><section class="section route-detail"><div class="route-detail-copy"><span class="eyebrow">IDENTITAS PERUSAHAAN</span><h2>Profil badan usaha</h2><div class="company-facts"><p><b>Nama badan hukum</b><br>PT MBAREP JAYA TRANS</p><p><b>Brand komersial</b><br>Mitra Abadi Transport</p><p><b>Kantor operasional</b><br>Berta Kalibangkang RT 04/01, Susukan, Banjarnegara, Jawa Tengah 53475, Indonesia</p><p><b>Email resmi</b><br><a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a></p><p><b>WhatsApp & telepon</b><br><a href="https://wa.me/62882019270163">0882-0192-70163</a></p><p><b>NIB</b><br>0909250016272</p><p><b>Sertifikat pendaftaran perseroan</b><br>AHU-046941.AH.01.30.Tahun 2025</p><p><b>Bidang usaha terdaftar</b><br>KBLI 49221, 77100, 79121, 79129, dan 79990</p><p><b>Jam layanan</b><br>Permintaan dapat dikirim 24 jam melalui kanal resmi. Waktu respons, jadwal, dan ketersediaan layanan dikonfirmasi admin.</p></div><h2>Visi perusahaan</h2><p>Menjadi penyedia layanan transportasi darat dan perjalanan wisata dengan standar keselamatan, kenyamanan, pelayanan transparan, serta jaringan operasional yang dapat dikonfirmasi.</p><h2>Misi pelayanan</h2><ul><li>Membantu pelanggan memilih moda perjalanan sesuai jumlah penumpang dan kebutuhan.</li><li>Mengutamakan pemeriksaan kondisi kendaraan, kebersihan kabin, dan keselamatan perjalanan.</li><li>Menyampaikan secara jelas perbedaan armada operasional dan unit jaringan mitra.</li><li>Memberikan informasi pemesanan, biaya, dan ketentuan sebelum pelanggan menyetujui layanan.</li><li>Melayani kebutuhan individu, keluarga, sekolah, instansi, dan rombongan perusahaan.</li></ul><h2>Komitmen operasional</h2><ul><li><b>Kondisi kendaraan:</b> pemeriksaan ban, rem, lampu, AC, dokumen, dan kebersihan perlu dilakukan sebelum unit bertugas.</li><li><b>Pengemudi:</b> detail penugasan dan kesesuaian kebutuhan dibicarakan saat konfirmasi.</li><li><b>Transparansi unit:</b> armada perusahaan dan kendaraan mitra diinformasikan sesuai penugasan aktual.</li><li><b>Penjemputan:</b> alamat rumah, kantor, hotel, bandara, atau stasiun dapat diajukan untuk pemeriksaan akses.</li></ul></div></section><section class="cta-section"><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>Perjalanan Anda dimulai dari konsultasi yang jelas.</h2><p>Sampaikan kebutuhan, tanggal, jumlah penumpang, dan titik jemput kepada admin resmi.</p><a class="btn btn-light" href="https://wa.me/62882019270163" target="_blank" rel="noopener">Konsultasi sekarang ↗</a></section>';
const serviceItems = [
["Travel antar kota","Perjalanan antarkota dengan permintaan titik jemput dan antar sesuai cakupan yang dikonfirmasi."],
["Travel keluarga","Pilihan perjalanan untuk keluarga, anak-anak, dan lansia dengan kebutuhan khusus dibicarakan sebelum berangkat."],
["Travel antar-jemput alamat","Penjemputan dan pengantaran dari alamat yang disepakati setelah pemeriksaan akses kendaraan."],
["Travel antarkabupaten","Perjalanan antarkabupaten dan antarkota sesuai layanan yang dapat dikonfirmasi."],
["Rental mobil dengan pengemudi","Sewa kendaraan beserta pengemudi untuk kebutuhan pribadi, keluarga, dinas, atau bisnis."],
["Charter mobil","Penggunaan satu unit kendaraan secara privat untuk perjalanan sesuai jadwal dan tujuan."],
["Rental mobil harian","Permintaan sewa kendaraan berdasarkan durasi dan kebutuhan perjalanan."],
["Rental mobil tanpa pengemudi","Permintaan lepas kunci hanya dapat diproses setelah verifikasi syarat, dokumen, dan ketersediaan."],
["Sewa Toyota Hiace","Pilihan Hiace Commuter dan Hiace Premio untuk keluarga dan rombongan."],
["Sewa Isuzu ELF","Microbus untuk wisata, ziarah, kegiatan sekolah, dan rombongan."],
["Sewa bus pariwisata","Big Bus dan Medium Bus untuk wisata atau rombongan melalui jaringan mitra sesuai ketersediaan."],
["Sewa minibus","Pilihan kendaraan minibus sesuai jumlah penumpang dan bagasi."],
["Antar-jemput bandara","Transfer bandara dengan titik jemput, jadwal penerbangan, dan alamat tujuan yang dikonfirmasi."],
["Antar-jemput stasiun","Layanan penjemputan atau pengantaran menuju stasiun sesuai jadwal dan titik temu."],
["Transportasi wisata","Transportasi untuk wisata keluarga, sekolah, komunitas, dan perusahaan."],
["Paket perjalanan wisata","Rencana perjalanan dan itinerary disusun sesuai tujuan, durasi, dan kebutuhan pelanggan."],
["Pengiriman paket express antarkota","Permintaan pengiriman paket setelah pemeriksaan jenis barang, ukuran, tujuan, dan layanan."],
["Tiket pesawat","Bantuan konsultasi kebutuhan tiket pesawat; harga dan ketersediaan mengikuti konfirmasi penyedia."],
["Tiket kapal","Bantuan konsultasi kebutuhan tiket kapal dan penyeberangan sesuai jadwal penyedia."],
["Transportasi rombongan & korporasi","Koordinasi kebutuhan transportasi kegiatan kantor, sekolah, acara, dan perjalanan grup."]
];
const serviceHighlights = [
["Layanan door-to-door","Permintaan penjemputan dan pengantaran dari alamat yang disepakati setelah pemeriksaan akses.",media.doorPoster],
["Travel antar kota & PP","Perjalanan antarkota dengan titik jemput, tujuan, dan jadwal yang dikonfirmasi.",media.intercityPoster],
["Carter kendaraan","Pilihan kendaraan privat untuk keluarga, perjalanan dinas, dan agenda khusus.",media.charterPoster],
["Rental mobil","Permintaan sewa kendaraan dengan atau tanpa pengemudi sesuai konfirmasi admin.",media.rentalPoster],
["Wisata Indonesia","Konsultasi transportasi wisata keluarga, sekolah, komunitas, dan rombongan.",media.tourismPoster],
["Tiket pesawat & kapal","Bantuan konsultasi tiket pesawat dan kapal; harga serta ketersediaan mengikuti penyedia.",media.ticketPoster],
["Transportasi rombongan","Koordinasi kebutuhan perjalanan grup, kegiatan sekolah, wisata, dan acara perusahaan.",media.groupPoster]
];
const servicesBody = '<section class="route-hero"><span class="eyebrow">KATALOG LAYANAN RESMI</span><h1>Pilih layanan perjalanan <em>sesuai kebutuhan Anda.</em></h1><p>Setiap permintaan diperiksa berdasarkan tanggal, lokasi, jumlah penumpang, durasi, jenis kendaraan, dan ketersediaan armada atau mitra.</p></section><section class="section"><div class="section-heading"><span class="eyebrow">LAYANAN MITRA ABADI</span><h2>Beragam kebutuhan, satu kontak layanan.</h2><p>Berikut kategori utama yang dapat dikonsultasikan. Layanan dan unit tidak otomatis tersedia sebelum admin mengonfirmasi.</p></div><div class="service-grid">'+serviceHighlights.map((x,i)=>'<article class="service-card"><img class="service-photo" src="'+escapeHtml(x[2])+'" alt="Foto referensi '+escapeHtml(x[0])+'" loading="lazy"><span class="eyebrow">'+String(i+1).padStart(2,"0")+' · LAYANAN</span><h3>'+escapeHtml(x[0])+'</h3><p>'+escapeHtml(x[1])+'</p><a class="text-link" href="https://wa.me/62882019270163?text='+encodeURIComponent("Halo Mitra Abadi Transport, saya ingin konsultasi "+x[0]+". Mohon info layanan dan ketersediaan.")+'" target="_blank" rel="noopener">Konsultasi layanan ↗</a></article>').join("")+'</div><p class="tour-disclaimer">Foto pada katalog layanan adalah ilustrasi kategori layanan. Jadwal, tarif, operator, tiket, armada, dan ketersediaan dikonfirmasi admin atau penyedia terkait.</p></section>';
const fleetItems = [
["Toyota Hiace Commuter","14–15 penumpang","Armada perusahaan","Perjalanan antarkota dan rombongan dengan kabin lega."],
["Toyota Hiace Premio","11–14 penumpang","Armada perusahaan","Pilihan kabin premium untuk keluarga, dinas, dan wisata."],
["Toyota Innova Zenix","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","MPV modern untuk keluarga dan perjalanan bisnis."],
["Toyota Innova Reborn","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","MPV untuk perjalanan antarkota dan kebutuhan keluarga."],
["Isuzu ELF Microbus","Sesuai konfigurasi kursi","Sesuai unit terkonfirmasi","Microbus untuk wisata, sekolah, ziarah, dan rombongan."],
["Bus Pariwisata Jetbus 5","50 kursi","Jaringan mitra","Big Bus untuk wisata dan rombongan skala besar."],
["Medium Bus","31–35 kursi","Jaringan mitra","Transportasi rombongan wisata dan kegiatan."],
["Toyota Avanza","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","MPV keluarga untuk kebutuhan perjalanan kecil."],
["Toyota Calya","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","Kendaraan kompak untuk perjalanan ringan."],
["Daihatsu Luxio","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","Pilihan minivan keluarga sesuai kebutuhan."],
["Suzuki APV","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","Kendaraan serbaguna untuk keluarga atau grup kecil."],
["Daihatsu Xenia","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","MPV keluarga untuk kebutuhan perjalanan."],
["Honda BR-V","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","SUV keluarga untuk perjalanan privat."],
["Daihatsu Sigra","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","Kendaraan kompak untuk perjalanan keluarga."],
["Suzuki XL7","Sesuai konfigurasi unit","Sesuai unit terkonfirmasi","SUV keluarga untuk kebutuhan perjalanan privat."]
];
const fleetPhotoSet=["/gambar-lokal/hiace-commuter.webp","/gambar-lokal/hiace-premio.webp","/gambar-lokal/innova-zenix.webp","/gambar-lokal/innova-reborn.webp",null,"/gambar-lokal/01_Bus_Pariwisata_50_Seat_Mitra_Abadi_Transport.png",null,"/gambar-lokal/avanza.webp","/gambar-lokal/05_Toyota_Calya_Mitra_Abadi_Transport.png","/gambar-lokal/03_Daihatsu_Luxio_Mitra_Abadi_Transport.png","/gambar-lokal/04_Suzuki_APV_Mitra_Abadi_Transport.png","/gambar-lokal/daihatsu-xenia.webp","/gambar-lokal/honda-brv.webp","/gambar-lokal/sigra.webp","/gambar-lokal/suzuki-xl7.webp"];
const fleetImagePaths=fleetPhotoSet.filter(Boolean);
if(fleetImagePaths.some(src=>!src.startsWith("/gambar-lokal/"))) throw new Error("Armada images must come from GitHub local assets.");
if(new Set(fleetImagePaths).size!==fleetImagePaths.length) throw new Error("Duplicate image found in fleet catalog.");
const fleetBody = '<section class="route-hero"><span class="eyebrow">KATALOG ARMADA</span><h1>Pilihan kendaraan <em>untuk setiap perjalanan.</em></h1><p>Jenis kendaraan, kapasitas aktual, tahun unit, fasilitas, status armada, dan ketersediaan wajib dikonfirmasi admin untuk tanggal perjalanan Anda.</p></section><section class="section"><div class="fleet-grid">'+fleetItems.map((x,index)=>'<article class="fleet-card fleet-graphic-card">'+(fleetPhotoSet[index]?'<img class="fleet-photo" src="'+escapeHtml(fleetPhotoSet[index])+'" alt="Foto lokal GitHub untuk kategori '+escapeHtml(x[0])+'" loading="lazy">':'<div class="fleet-no-photo" role="img" aria-label="Foto kendaraan belum tersedia">Foto lokal belum tersedia</div>')+'<div><span class="eyebrow">'+escapeHtml(x[2])+'</span><h3>'+escapeHtml(x[0])+'</h3><b>'+escapeHtml(x[1])+'</b><p>'+escapeHtml(x[3])+'</p><a class="text-link" href="https://wa.me/62882019270163?text='+encodeURIComponent("Halo Mitra Abadi Transport, saya ingin cek ketersediaan "+x[0]+".")+'" target="_blank" rel="noopener">Cek ketersediaan ↗</a></div></article>').join("")+'</div><p class="tour-disclaimer">Foto kendaraan pada katalog adalah foto referensi/ilustrasi. Foto tidak menjamin unit yang akan ditugaskan sama persis. Unit dan fasilitas aktual dikonfirmasi admin.</p></section>';
const paymentBody = '<section class="route-hero"><span class="eyebrow">INFORMASI TRANSAKSI RESMI</span><h1>Metode pembayaran <em>Mitra Abadi Transport.</em></h1><p>Informasi pembayaran untuk domain ini harus diverifikasi langsung melalui kanal resmi sebelum transaksi. Jangan menggunakan nomor rekening, QRIS, atau akun pembayaran dari halaman atau domain lain tanpa konfirmasi tertulis admin.</p></section><section class="section prose"><h2>Prosedur pembayaran yang aman</h2><ol><li>Hubungi admin resmi dan minta rincian pesanan serta tagihan final.</li><li>Minta instruksi pembayaran yang secara khusus dikonfirmasi untuk pesanan Anda.</li><li>Periksa nama penerima, nomor rekening atau merchant, serta nominal pada aplikasi sebelum menyetujui transaksi.</li><li>Simpan bukti transaksi dan kirim kepada admin melalui percakapan resmi.</li><li>Tunggu konfirmasi bahwa pembayaran telah diterima dan diverifikasi.</li></ol><h2>Perlindungan pelanggan</h2><ul><li>Jangan transfer apabila nama penerima tidak cocok dengan instruksi terverifikasi.</li><li>Jangan membagikan PIN, OTP, kata sandi, atau kode keamanan.</li><li>Jangan membayar ke rekening pribadi atau pihak ketiga yang tidak dikonfirmasi admin.</li><li>Jika menerima perubahan rekening mendadak, hubungi admin melalui nomor resmi yang sudah Anda kenal.</li></ul><h2>Konfirmasi pembayaran</h2><p>Halaman ini tidak menampilkan nomor rekening atau QRIS agar tidak terjadi penggunaan data lama atau data yang berasal dari proyek/domain lain. Mintalah rincian yang berlaku langsung kepada admin.</p><a class="btn btn-primary" href="https://wa.me/62882019270163?text='+encodeURIComponent("Halo Mitra Abadi Transport, mohon kirimkan instruksi pembayaran resmi untuk pesanan saya.")+'" target="_blank" rel="noopener">Minta instruksi pembayaran resmi ↗</a></section>';
const contactBody = '<section class="route-hero"><span class="eyebrow">KONTAK RESMI · PT MBAREP JAYA TRANS</span><h1>Hubungi tim <em>Mitra Abadi Transport.</em></h1><p>Untuk konsultasi travel, charter, rental, armada wisata, pengiriman paket, tiket, atau konfirmasi pembayaran, gunakan saluran resmi berikut.</p></section><section class="section"><div class="contact-grid"><article class="contact-card"><h3>WhatsApp & Telepon</h3><p><a href="https://wa.me/62882019270163">0882-0192-70163</a></p><a class="btn btn-primary" href="https://wa.me/62882019270163" target="_blank" rel="noopener">Chat WhatsApp ↗</a></article><article class="contact-card"><h3>Email resmi</h3><p><a href="mailto:info@mitraabadi.biz.id">info@mitraabadi.biz.id</a></p><a class="text-link" href="mailto:info@mitraabadi.biz.id">Kirim email ↗</a></article><article class="contact-card"><h3>Alamat operasional</h3><p>Berta Kalibangkang RT 04/01, Susukan, Banjarnegara, Jawa Tengah 53475, Indonesia</p><p>Plus Code: GC6Q+FHR</p><a class="text-link" href="https://www.google.com/maps/search/?api=1&query=GC6Q%2BFHR%20Berta%20Kalibangkang%20Banjarnegara" target="_blank" rel="noopener">Lihat lokasi di Maps ↗</a></article><article class="contact-card"><h3>Jam layanan</h3><p>Permintaan konsultasi dan pemesanan dapat dikirim 24 jam setiap hari. Respons admin, jadwal, dan ketersediaan kendaraan mengikuti konfirmasi.</p></article></div></section>';
const faqItems = [
["Bagaimana cara memesan?","Hubungi admin melalui WhatsApp resmi atau formulir konsultasi. Sampaikan layanan, tanggal, jumlah penumpang, titik jemput, tujuan, dan kebutuhan khusus. Pesanan berlaku setelah detail dan ketersediaan dikonfirmasi."],
["Apakah layanan tersedia 24 jam?","Permintaan dapat dikirim kapan saja melalui kanal resmi. Waktu respons, jadwal perjalanan, dan ketersediaan unit tetap dikonfirmasi admin."],
["Apakah semua kendaraan milik perusahaan?","Tidak selalu. Ada layanan yang menggunakan armada operasional dan ada yang dikoordinasikan melalui jaringan mitra. Status unit diinformasikan sesuai penugasan."],
["Apakah bisa jemput dari rumah, kantor, hotel, bandara, atau stasiun?","Titik jemput dapat diajukan. Admin perlu memeriksa alamat, akses kendaraan, lokasi berhenti, dan cakupan layanan."],
["Apakah harga kalkulator merupakan harga final?","Bukan. Kalkulator rute adalah estimasi awal berdasarkan jarak jalan. Harga final disampaikan admin setelah memeriksa alamat, kebutuhan, jadwal, armada, dan kemungkinan biaya tambahan."],
["Bagaimana cara membayar?","Bayar hanya setelah menerima rincian tagihan dan instruksi admin. Gunakan metode pembayaran di halaman Pembayaran dan pastikan nama penerima sesuai."],
["Apakah boleh membayar langsung kepada pengemudi?","Tidak. Ikuti prosedur pemesanan dan pembayaran resmi perusahaan. Jangan melakukan pembayaran langsung kepada pengemudi di luar instruksi admin."],
["Apakah foto armada menunjukkan kendaraan yang pasti datang?","Tidak selalu. Sebagian foto merupakan referensi/ilustrasi. Unit, fasilitas, dan status kepemilikan aktual dikonfirmasi sebelum pemesanan."],
["Apakah bisa meminta paket wisata?","Bisa. Tujuan, tanggal, durasi, jumlah peserta, dan kebutuhan itinerary dibahas terlebih dahulu. Paket dan harga disusun sesuai permintaan dan dikonfirmasi admin."]
];
const faqBody = '<section class="route-hero"><span class="eyebrow">PUSAT BANTUAN</span><h1>Pertanyaan umum <em>pelanggan.</em></h1><p>Informasi sebelum konsultasi, pemesanan, pembayaran, dan perjalanan.</p></section><section class="section"><div class="faq-list">'+faqItems.map(x=>'<details><summary>'+escapeHtml(x[0])+'</summary><p>'+escapeHtml(x[1])+'</p></details>').join("")+'</div></section>';
writeInfoPage("profil","Profil Perusahaan | PT MBAREP JAYA TRANS — Mitra Abadi Transport","Profil, identitas badan usaha, visi, misi, dan komitmen pelayanan PT MBAREP JAYA TRANS.",companyProfileBody);
writeInfoPage("layanan","Katalog Layanan | Mitra Abadi Transport","Daftar layanan travel antarkota, door-to-door, carter, rental, wisata, tiket, dan transportasi rombongan.",servicesBody);
writeInfoPage("armada","Katalog Armada | Mitra Abadi Transport","Pilihan Toyota Hiace, Innova, ELF, MPV, minibus, dan bus pariwisata.",fleetBody);
writeInfoPage("pembayaran","Metode Pembayaran Resmi | Mitra Abadi Transport","Informasi rekening bank, dompet digital, QRIS, panduan dan keamanan pembayaran.",paymentBody);
writeInfoPage("kontak","Kontak Resmi | Mitra Abadi Transport","WhatsApp, email, alamat operasional, dan informasi layanan PT MBAREP JAYA TRANS.",contactBody);
writeInfoPage("faq","FAQ & Bantuan | Mitra Abadi Transport","Pertanyaan umum tentang layanan, pemesanan, armada, dan pembayaran.",faqBody);

// Company profile and knowledge architecture: dedicated editorial pages, not landing-page fragments.
const editorialPage = (eyebrow, heading, intro, sections, pathName) => {
  const visual = pathName.startsWith("profil/") ? {src:media.companyPoster,alt:"Poster identitas dan branding Mitra Abadi Transport"} : ({
    "layanan/travel-antarkota":{src:media.intercityPoster,alt:"Poster layanan travel antarkota"},
    "layanan/travel-door-to-door":{src:media.doorPoster,alt:"Poster layanan penjemputan door-to-door"},
    "layanan/charter-mobil":{src:media.charterPoster,alt:"Poster layanan carter kendaraan"},
    "layanan/rental-mobil-driver":{src:media.rentalPoster,alt:"Poster layanan rental mobil"},
    "layanan/sewa-hiace":{src:media.hiace,alt:"Foto Toyota Hiace untuk layanan sewa Hiace"},
    "layanan/sewa-elf":{src:media.groupPoster,alt:"Poster layanan transportasi rombongan dan microbus"},
    "layanan/bus-pariwisata":{src:media.bus,alt:"Foto bus pariwisata Jetbus 5"},
    "layanan/transportasi-wisata":{src:media.tourismPoster,alt:"Poster layanan wisata Indonesia"},
    "layanan/tiket-pesawat":{src:media.ticketPoster,alt:"Poster layanan tiket pesawat dan kapal"},
    "layanan/tiket-kapal":{src:media.ticketPoster,alt:"Poster layanan tiket pesawat dan kapal"},
    "layanan/pengiriman-paket":{src:media.groupPoster,alt:"Poster layanan transportasi dan pengiriman rombongan"},
    "layanan/transportasi-korporasi":{src:media.companyPoster,alt:"Poster identitas perusahaan Mitra Abadi Transport"}
  })[pathName] || {src:media.heroPoster,alt:"Poster utama Mitra Abadi Transport"};
  const body = '<section class="route-hero corporate-hero"><span class="eyebrow">'+escapeHtml(eyebrow)+'</span><h1>'+heading+'</h1><p>'+escapeHtml(intro)+'</p></section>' +
    '<section class="editorial-image-panel"><img src="'+escapeHtml(visual.src)+'" alt="'+escapeHtml(visual.alt)+'" loading="lazy"><div><span class="eyebrow">MITRA ABADI TRANSPORT</span><h2>'+escapeHtml(heading.replace(/<[^>]*>/g," "))+'</h2><p>'+escapeHtml(intro)+'</p></div></section>' +
    '<section class="section corporate-intro"><div class="corporate-prose"><span class="eyebrow">PENJELASAN RESMI</span><h2>'+escapeHtml(sections[0][0])+'</h2><p>'+escapeHtml(sections[0][1])+'</p></div></section>' +
    sections.slice(1).map((item,index)=>'<section class="section corporate-section"><div class="corporate-section-index">'+String(index+2).padStart(2,"0")+'</div><div class="corporate-prose"><span class="eyebrow">'+escapeHtml(eyebrow)+'</span><h2>'+escapeHtml(item[0])+'</h2><p>'+escapeHtml(item[1])+'</p>'+(item[2]?'<p>'+escapeHtml(item[2])+'</p>':'')+'</div></section>').join('') +
    '<section class="corporate-endnote"><span>PT MBAREP JAYA TRANS</span><p>Mitra Abadi Transport · Informasi layanan dan permintaan perjalanan dikonfirmasi melalui kanal resmi.</p><a href="/kontak/">Kontak perusahaan ↗</a></section>';
  const title=heading.replace(/<[^>]*>/g," ")+" | Mitra Abadi Transport";
  const description=intro.slice(0,155);
  writeInfoPage(pathName,title,description,body);
};
const profileTopics = [
  ["sejarah-dan-latar-belakang","LATAR BELAKANG PERUSAHAAN","Sejarah dan latar belakang Mitra Abadi Transport","Mitra Abadi Transport merupakan brand layanan perjalanan yang dikelola PT MBAREP JAYA TRANS. Halaman ini menjelaskan identitas brand, hubungan dengan badan usaha, dan ruang lingkup informasi perusahaan tanpa mencampurkan merek lain.","Identitas badan usaha", "PT MBAREP JAYA TRANS merupakan nama badan usaha yang menaungi brand Mitra Abadi Transport. Identitas legal perusahaan dan identitas brand publik memiliki fungsi berbeda: nama badan usaha digunakan pada informasi legal dan administrasi, sedangkan Mitra Abadi Transport digunakan untuk komunikasi layanan perjalanan.","Fokus layanan perjalanan","Informasi perusahaan disusun untuk membantu pelanggan memahami layanan transportasi, konsultasi perjalanan, pilihan kendaraan, dan alur konfirmasi. Informasi operasional yang dapat berubah tidak dianggap sebagai janji ketersediaan sebelum diperiksa admin.","Pemisahan informasi dan konfirmasi","Profil ini menjadi sumber informasi umum perusahaan. Penawaran, jadwal, kendaraan, serta rincian layanan tertentu hanya dinyatakan berlaku setelah ada konfirmasi khusus untuk permintaan pelanggan."],
  ["visi-misi-dan-nilai","ARAH PERUSAHAAN","Visi, misi, dan nilai pelayanan","Arah pelayanan Mitra Abadi Transport bertumpu pada kejelasan informasi, keselamatan perjalanan, kenyamanan penumpang, dan proses pemesanan yang dapat dipahami.","Visi perusahaan","Menjadi penyedia layanan transportasi dan perjalanan yang mengutamakan keselamatan, kenyamanan, komunikasi yang jelas, serta koordinasi layanan yang bertanggung jawab.","Misi pelayanan","Membantu pelanggan memahami pilihan perjalanan; mengomunikasikan detail layanan sebelum persetujuan; memperhatikan kebutuhan penumpang; serta menyampaikan status armada dan mitra secara transparan.","Nilai yang dijaga","Integritas berarti tidak menjanjikan hal yang belum dikonfirmasi. Kepedulian berarti mendengarkan kebutuhan penumpang. Tanggung jawab berarti menjelaskan batas layanan dan perubahan yang mungkin terjadi."],
  ["tata-kelola-perusahaan","TATA KELOLA","Tata kelola dan tanggung jawab perusahaan","Tata kelola perusahaan menjelaskan bagaimana informasi, komunikasi pelanggan, dan konfirmasi layanan dikelola secara tertib.","Identitas dan akuntabilitas","PT MBAREP JAYA TRANS adalah identitas badan usaha. Setiap komunikasi terkait layanan publik menggunakan brand Mitra Abadi Transport, sementara kebutuhan administrasi mengikuti identitas badan usaha yang sesuai.","Pengelolaan permintaan","Permintaan pelanggan perlu mencantumkan layanan, tanggal, titik jemput, tujuan, jumlah penumpang, dan kebutuhan khusus agar dapat diperiksa dengan tepat.","Keterbukaan informasi","Informasi estimasi dibedakan dari penawaran final. Ketersediaan armada dan jadwal tidak dinyatakan pasti sebelum ada konfirmasi. Perubahan penting perlu disampaikan kepada pelanggan."],
  ["komitmen-keselamatan","KESELAMATAN","Komitmen keselamatan perjalanan","Keselamatan merupakan pertimbangan utama dalam perencanaan perjalanan. Informasi berikut menjelaskan hal-hal yang perlu diperiksa sebelum kendaraan digunakan.","Pemeriksaan kendaraan","Kondisi ban, rem, lampu, sabuk keselamatan, kebersihan kabin, dan kelengkapan kendaraan merupakan aspek yang perlu diperhatikan sebelum perjalanan. Pemeriksaan unit aktual dilakukan sesuai penugasan kendaraan.","Kesiapan pengemudi dan perjalanan","Kebutuhan pengemudi, durasi, waktu istirahat, serta rencana perjalanan perlu dibicarakan saat konfirmasi, terutama untuk perjalanan jarak jauh dan rombongan.","Peran pelanggan","Pelanggan sebaiknya menyampaikan jumlah penumpang yang benar, kebutuhan anak atau lansia, barang bawaan, serta kondisi akses lokasi agar rencana perjalanan dapat diperiksa."],
  ["standar-pelayanan","STANDAR PELAYANAN","Standar komunikasi dan pelayanan pelanggan","Standar pelayanan membantu pelanggan memahami informasi apa yang perlu disiapkan dan apa yang akan dikonfirmasi sebelum pesanan disetujui.","Informasi awal","Admin memerlukan asal, tujuan, tanggal, waktu yang diinginkan, jumlah penumpang, jenis layanan, dan titik jemput/antar. Informasi yang lengkap membantu pemeriksaan kebutuhan.","Kejelasan penawaran","Penawaran perlu menjelaskan layanan yang diminta, jenis kendaraan yang direncanakan, biaya yang dikonfirmasi, komponen tambahan jika ada, dan ketentuan perjalanan.","Konfirmasi akhir","Pesanan dianggap siap setelah pelanggan menerima dan menyetujui rincian yang telah dikonfirmasi. Pesan permintaan atau simulasi estimasi bukan bukti pemesanan final."],
  ["armada-dan-jaringan-mitra","ARMADA & MITRA","Armada perusahaan dan jaringan mitra","Katalog kendaraan mencakup beberapa kategori kendaraan untuk perjalanan pribadi, keluarga, dan rombongan. Status unit aktual harus dikonfirmasi sebelum pemesanan.","Kategori kendaraan","Pilihan yang dapat dikonsultasikan meliputi MPV keluarga, Innova, Hiace Commuter, Hiace Premio, ELF Microbus, Medium Bus, dan Big Bus pariwisata.","Transparansi penugasan","Kendaraan dapat berasal dari unit yang dikelola langsung atau jaringan mitra sesuai kebutuhan dan ketersediaan. Status penugasan perlu dijelaskan sebelum pelanggan menyetujui layanan.","Kapasitas dan fasilitas","Kapasitas, konfigurasi kursi, fasilitas, tahun kendaraan, serta kondisi unit dapat berbeda. Informasi pada katalog merupakan gambaran kategori dan bukan jaminan spesifikasi unit yang akan ditugaskan."],
  ["kebijakan-pemesanan","PROSEDUR","Kebijakan dan alur pemesanan","Halaman ini menjelaskan tahapan umum pemesanan agar pelanggan mengetahui kapan permintaan diperiksa dan kapan detail menjadi kesepakatan.","Pengajuan kebutuhan","Pelanggan menyampaikan rencana perjalanan, titik jemput dan tujuan, tanggal, jumlah penumpang, layanan, serta kebutuhan tambahan melalui kanal resmi.","Pemeriksaan dan penawaran","Admin memeriksa cakupan layanan, akses, jadwal, armada, dan biaya. Jika ada bagian yang belum dapat dipastikan, hal tersebut perlu disampaikan sebelum persetujuan.","Persetujuan dan perubahan","Pelanggan membaca rincian penawaran dan ketentuan sebelum menyetujui. Perubahan tanggal, rute, jumlah penumpang, atau lokasi dapat memerlukan pemeriksaan dan penawaran ulang."],
  ["transparansi-tarif","TRANSPARANSI","Transparansi estimasi dan tarif","Informasi harga perlu dibedakan antara simulasi, estimasi awal, dan penawaran final yang sudah diperiksa admin.","Estimasi bukan harga final","Kalkulator atau informasi perkiraan hanya membantu memahami kisaran kebutuhan. Hasilnya dapat berubah karena alamat rinci, jalur, durasi, kendaraan, tol, parkir, penyeberangan, dan kebutuhan tambahan.","Komponen biaya","Sebelum menyetujui pesanan, pelanggan dapat meminta penjelasan komponen biaya yang relevan untuk rute dan layanan yang diajukan.","Konfirmasi pembayaran","Pembayaran dilakukan hanya berdasarkan instruksi resmi yang dikonfirmasi untuk pesanan terkait. Jangan mengandalkan detail rekening atau QRIS dari sumber yang tidak terverifikasi."],
  ["layanan-pelanggan","HUBUNGAN PELANGGAN","Hubungan pelanggan dan penanganan pertanyaan","Komunikasi yang jelas membantu menyelaraskan kebutuhan pelanggan dengan cakupan layanan dan kemampuan operasional yang dapat dikonfirmasi.","Saluran komunikasi","Pelanggan dapat menghubungi kanal WhatsApp, telepon, atau email yang tercantum pada halaman kontak resmi. Sampaikan detail permintaan secara ringkas dan jelas.","Koreksi informasi","Jika terdapat perubahan rencana atau informasi yang kurang tepat, sampaikan koreksi sebelum penawaran disetujui agar pemeriksaan dapat dilakukan kembali.","Masukan pelanggan","Masukan mengenai komunikasi, kejelasan penawaran, dan pengalaman perjalanan dapat disampaikan melalui kontak resmi untuk ditinjau."],
  ["kemitraan-dan-korporasi","KEMITRAAN","Layanan kemitraan dan kebutuhan korporasi","Kebutuhan transportasi perusahaan, sekolah, komunitas, dan penyelenggara kegiatan dapat diajukan untuk diperiksa berdasarkan skala dan rencana kegiatan.","Kebutuhan organisasi","Permintaan dapat mencakup perjalanan dinas, antar-jemput kegiatan, transportasi acara, perjalanan studi, atau wisata rombongan.","Informasi untuk penawaran","Sertakan tanggal, lokasi, jumlah peserta, pola perjalanan, durasi, kebutuhan beberapa kendaraan, dan kontak koordinator kegiatan.","Koordinasi dan konfirmasi","Rencana operasional, kendaraan, pengemudi, biaya, serta ketentuan perlu dikonfirmasi untuk setiap kegiatan. Pengajuan kebutuhan belum berarti layanan telah dipesan."],
  ["tanggung-jawab-lingkungan","TANGGUNG JAWAB","Tanggung jawab lingkungan dan perjalanan","Perencanaan perjalanan yang baik dapat membantu penggunaan kendaraan lebih terarah dan mengurangi perubahan rencana yang tidak perlu.","Perencanaan penumpang","Jumlah penumpang dan bagasi yang akurat membantu menentukan kategori kendaraan yang sesuai serta menghindari kapasitas berlebih.","Rute dan pemberhentian","Rencana rute dan titik singgah sebaiknya disampaikan sejak awal agar waktu, akses, dan kebutuhan perjalanan dapat diperiksa.","Kebiasaan perjalanan bertanggung jawab","Penumpang diharapkan menjaga kebersihan kabin, mematuhi arahan keselamatan, dan menghormati aturan di lokasi tujuan."],
  ["identitas-brand","IDENTITAS BRAND","Identitas Mitra Abadi Transport","Mitra Abadi Transport merupakan brand publik untuk layanan perjalanan di bawah PT MBAREP JAYA TRANS. Halaman ini membantu membedakan brand layanan dari nama badan usaha.","Nama dan penggunaan","Gunakan nama PT MBAREP JAYA TRANS untuk penyebutan badan usaha dan Mitra Abadi Transport untuk nama brand layanan perjalanan.","Cakupan komunikasi","Materi layanan perjalanan, informasi armada, rute, dan konsultasi pelanggan menggunakan identitas Mitra Abadi Transport.","Keaslian kanal","Pastikan komunikasi dan instruksi pembayaran berasal dari kanal resmi yang tercantum pada halaman kontak website ini."]
];
const extraProfileUrls=[];
for (const [pathName,eyebrow,heading,intro,h2,p1,h22,p2,h23,p3] of profileTopics) {
  const urlPath="profil/"+pathName;
  const sections=[[h2,p1],[h22,p2],[h23,p3]];
  editorialPage(eyebrow,heading,intro,sections,urlPath);
  extraProfileUrls.push(urlPath);
}
const serviceDetails = [
["travel-antarkota","Travel Antarkota","Perjalanan antarkota membantu menghubungkan kebutuhan pribadi, keluarga, dan kegiatan kerja. Rute, jadwal, titik jemput, dan titik antar diperiksa berdasarkan permintaan.","Informasi perjalanan","Sampaikan kota asal, tujuan, tanggal, jumlah penumpang, dan apakah perjalanan satu arah atau pulang-pergi. Alamat yang lebih spesifik membantu pemeriksaan akses.","Kebutuhan penumpang","Informasikan jumlah anak, lansia, bagasi, dan kebutuhan khusus. Hal tersebut dapat memengaruhi pilihan kendaraan dan rencana perjalanan.","Konfirmasi layanan","Cakupan rute, waktu keberangkatan, kendaraan, serta tarif harus dikonfirmasi admin sebelum pemesanan."],
["travel-door-to-door","Travel Door to Door","Permintaan door-to-door berfokus pada penjemputan dan pengantaran sesuai alamat yang disepakati. Layanan bergantung pada akses kendaraan dan cakupan operasional.","Alamat jemput dan antar","Cantumkan alamat lengkap, patokan, nomor kontak yang dapat dihubungi, serta informasi akses seperti jalan sempit atau pembatasan kendaraan.","Titik temu alternatif","Jika kendaraan tidak dapat mencapai alamat, pelanggan dan admin dapat membahas titik temu yang lebih aman dan memungkinkan.","Pemeriksaan sebelum berangkat","Pastikan kembali lokasi, waktu, jumlah penumpang, dan barang bawaan sebelum detail perjalanan disetujui."],
["charter-mobil","Charter Mobil Privat","Charter kendaraan ditujukan untuk pelanggan yang membutuhkan penggunaan kendaraan secara privat sesuai rencana perjalanan.","Rencana perjalanan","Jelaskan tujuan, tanggal, durasi, rute, dan apakah terdapat beberapa lokasi singgah. Perubahan rute dapat memerlukan penyesuaian penawaran.","Pilihan kendaraan","Kategori kendaraan dipilih berdasarkan jumlah penumpang dan bagasi. Unit aktual dan fasilitas harus dikonfirmasi.","Biaya dan ketentuan","Minta penjelasan durasi penggunaan, biaya tambahan yang mungkin berlaku, serta ketentuan perjalanan sebelum menyetujui."],
["rental-mobil-driver","Rental Mobil dengan Pengemudi","Permintaan rental dengan pengemudi dapat diajukan untuk kebutuhan keluarga, bisnis, perjalanan dinas, atau agenda wisata.","Durasi penggunaan","Sampaikan waktu mulai dan selesai, lokasi penggunaan, serta pola perjalanan agar kebutuhan dapat diperiksa.","Kesesuaian kendaraan","Pilihan kendaraan mengikuti jumlah penumpang, bagasi, dan ketersediaan unit. Jangan menganggap foto katalog sebagai unit yang pasti ditugaskan.","Konfirmasi pemesanan","Rincian biaya, batas penggunaan, dan kebutuhan tambahan dijelaskan dalam penawaran admin."],
["sewa-hiace","Sewa Hiace Commuter dan Premio","Hiace dapat menjadi pilihan untuk keluarga besar atau rombongan kecil. Kapasitas dan konfigurasi kursi perlu dipastikan untuk unit yang tersedia.","Perbedaan kategori","Hiace Commuter dan Hiace Premio merupakan kategori kendaraan berbeda. Pelanggan dapat menyebut preferensi tipe saat mengajukan permintaan.","Jumlah penumpang dan bagasi","Sampaikan jumlah orang dan barang bawaan agar admin dapat menilai kesesuaian kapasitas.","Kebutuhan perjalanan","Jelaskan tujuan, tanggal, durasi, dan apakah memerlukan perjalanan pulang-pergi atau beberapa titik kunjungan."],
["sewa-elf","Sewa ELF Microbus","ELF Microbus dapat dikonsultasikan untuk perjalanan grup, wisata, kegiatan sekolah, dan kebutuhan rombongan.","Kebutuhan rombongan","Sampaikan jumlah peserta, bagasi, serta kebutuhan ruang tambahan sebelum menentukan kendaraan.","Rencana kegiatan","Jelaskan jadwal, tujuan, titik kumpul, dan lokasi akhir. Jika ada beberapa titik penjemputan, sebutkan sejak awal.","Ketersediaan kendaraan","Tipe unit, konfigurasi kursi, fasilitas, dan ketersediaan dikonfirmasi admin untuk tanggal yang diminta."],
["bus-pariwisata","Sewa Bus Pariwisata","Bus pariwisata ditujukan untuk kebutuhan wisata dan rombongan. Kategori Big Bus dan Medium Bus dapat dikonsultasikan berdasarkan jumlah peserta.","Kapan memilih bus","Pertimbangkan jumlah peserta, barang bawaan, akses lokasi, serta kebutuhan perjalanan selama kegiatan.","Data kegiatan","Siapkan tanggal, tujuan, titik kumpul, itinerary sementara, jumlah peserta, dan kontak koordinator.","Penugasan dan fasilitas","Unit, kapasitas kursi, fasilitas, pengemudi, serta biaya perlu dikonfirmasi sebelum kesepakatan."],
["antar-jemput-bandara","Antar Jemput Bandara","Layanan transfer bandara perlu direncanakan berdasarkan jadwal penerbangan, terminal, titik temu, dan alamat tujuan.","Informasi penerbangan","Sampaikan tanggal, nomor penerbangan jika tersedia, jam kedatangan atau keberangkatan, terminal, dan jumlah penumpang.","Titik temu","Tentukan titik penjemputan yang jelas dan nomor kontak aktif untuk koordinasi apabila terjadi perubahan jadwal.","Konfirmasi perjalanan","Waktu tunggu, biaya tambahan, akses bandara, dan ketersediaan kendaraan harus dijelaskan admin."],
["antar-jemput-stasiun","Antar Jemput Stasiun","Transfer stasiun membantu menghubungkan perjalanan kereta dengan alamat tujuan atau titik keberangkatan berikutnya.","Data kereta","Sampaikan nama stasiun, tanggal, jadwal kedatangan atau keberangkatan, dan jumlah penumpang.","Lokasi pertemuan","Pilih titik temu yang mudah dikenali dan sesuai aturan area stasiun.","Perubahan jadwal","Jika jadwal kereta berubah, segera sampaikan kepada admin untuk memeriksa ulang koordinasi."],
["transportasi-wisata","Transportasi Wisata","Transportasi wisata dapat diajukan untuk perjalanan keluarga, sekolah, komunitas, dan perusahaan.","Rencana destinasi","Susun daftar tujuan, tanggal, durasi, dan titik kumpul. Perubahan itinerary perlu dibicarakan sebelum penawaran final.","Kendaraan rombongan","Jumlah peserta dan bagasi menjadi dasar untuk membahas kategori kendaraan yang sesuai.","Koordinasi perjalanan","Tentukan koordinator rombongan dan satu kontak yang aktif selama persiapan."],
["tiket-pesawat","Bantuan Tiket Pesawat","Pelanggan dapat mengajukan konsultasi kebutuhan tiket pesawat. Harga dan ketersediaan mengikuti sistem serta konfirmasi penyedia tiket.","Data penumpang","Siapkan nama sesuai identitas perjalanan, rute, tanggal, jumlah penumpang, dan kebutuhan bagasi.","Pilihan jadwal","Bandingkan jadwal, transit, ketentuan bagasi, dan perubahan sebelum menyetujui pembelian.","Konfirmasi penerbitan","Tiket dianggap terbit setelah proses penyedia dan bukti penerbitan dikonfirmasi."],
["tiket-kapal","Bantuan Tiket Kapal","Konsultasi tiket kapal atau penyeberangan perlu mengikuti jadwal, operator, pelabuhan, dan ketentuan penyedia.","Rute dan tanggal","Sampaikan pelabuhan asal dan tujuan, tanggal, jumlah penumpang, serta kendaraan jika relevan.","Ketentuan operator","Periksa waktu check-in, dokumen, aturan kendaraan, dan perubahan jadwal dari penyedia.","Konfirmasi tiket","Ketersediaan dan penerbitan tiket tidak dijamin sebelum konfirmasi resmi."],
["pengiriman-paket","Permintaan Pengiriman Paket","Permintaan pengiriman paket antarkota perlu diperiksa berdasarkan jenis barang, ukuran, tujuan, dan ketentuan layanan.","Informasi barang","Jelaskan isi paket secara benar, ukuran, berat, kemasan, serta apakah barang mudah pecah atau memerlukan penanganan khusus.","Barang yang dibatasi","Barang berbahaya, terlarang, atau yang tidak diterima oleh operator tidak dapat diproses. Minta pemeriksaan sebelum menyerahkan paket.","Serah terima","Alamat, kontak penerima, biaya, waktu, dan bukti serah terima perlu dikonfirmasi."],
["transportasi-korporasi","Transportasi Korporasi","Kebutuhan transportasi perusahaan dapat direncanakan untuk perjalanan dinas, kegiatan kantor, kunjungan, dan acara organisasi.","Ruang lingkup kegiatan","Sampaikan jumlah peserta, lokasi, tanggal, durasi, dan apakah kendaraan diperlukan secara bersamaan atau bergiliran.","Koordinator dan administrasi","Tentukan penanggung jawab, kebutuhan dokumen, serta format penawaran yang diperlukan.","Penjadwalan","Jadwal dan unit ditetapkan setelah pemeriksaan ketersediaan dan persetujuan rincian layanan."]
];
const extraServiceUrls=[];
for (const [slugName,name,intro,h1,p1,h2,p2,h3,p3] of serviceDetails) {
  const pathName="layanan/"+slugName;
  editorialPage("KATALOG LAYANAN",name,intro,[[h1,p1],[h2,p2],[h3,p3]],pathName);
  extraServiceUrls.push(pathName);
}

const profileDirectory = '<section class="section corporate-directory"><div class="section-heading"><span class="eyebrow">PUSAT INFORMASI PERUSAHAAN</span><h2>Jelajahi profil dan tata kelola perusahaan.</h2><p>Informasi perusahaan disusun dalam halaman khusus agar setiap topik mudah dibaca dan dirujuk.</p></div><div class="corporate-directory-grid">'+profileTopics.map(item=>'<a href="/profil/'+item[0]+'/"><span>'+escapeHtml(item[1])+'</span><b>'+escapeHtml(item[2])+'</b><i>↗</i></a>').join('')+'</div></section>';
writeInfoPage("profil","Profil Perusahaan | PT MBAREP JAYA TRANS — Mitra Abadi Transport","Profil perusahaan, identitas badan usaha, visi misi, tata kelola, komitmen keselamatan, standar pelayanan, dan kebijakan Mitra Abadi Transport.",companyProfileBody+profileDirectory);
const serviceDirectory = '<section class="section corporate-directory"><div class="section-heading"><span class="eyebrow">PUSAT INFORMASI LAYANAN</span><h2>Telusuri setiap kategori layanan.</h2><p>Setiap layanan memiliki panduan tersendiri mengenai informasi yang perlu disiapkan dan hal yang harus dikonfirmasi.</p></div><div class="corporate-directory-grid">'+serviceDetails.map(item=>'<a href="/layanan/'+item[0]+'/"><span>KATEGORI LAYANAN</span><b>'+escapeHtml(item[1])+'</b><i>↗</i></a>').join('')+'</div></section>';
writeInfoPage("layanan","Layanan Transportasi & Perjalanan | Mitra Abadi Transport","Katalog layanan travel antarkota, door-to-door, charter, rental, Hiace, ELF, bus pariwisata, wisata, tiket, dan kebutuhan korporasi.",servicesBody+serviceDirectory);

const extraInfoUrls=[...extraProfileUrls,...extraServiceUrls].map(x=>domain+"/"+x+"/");


const infoUrls = [...['profil','layanan','armada','pembayaran','kontak','faq'].map(x=>domain+'/'+x+'/'),...extraInfoUrls];
const urls = [domain+"/",domain+"/kebijakan-privasi/",...infoUrls,...hubUrls,...routeUrls];
if (new Set(routeUrls).size !== routeUrls.length) throw new Error("Duplicate route URLs detected.");
if (new Set(urls).size !== urls.length) throw new Error("Duplicate sitemap URLs detected.");
fs.writeFileSync(path.join(out,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(out,"robots.txt"),`User-agent: *\nAllow: /\nSitemap: ${domain}/sitemap.xml\n`);
fs.writeFileSync(path.join(out,"_headers"),`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_route-template.html
  X-Robots-Tag: noindex, nofollow

/assets/route-index.json
  X-Robots-Tag: noindex, nofollow

/assets/route-template-meta.json
  X-Robots-Tag: noindex, nofollow

/assets/route-tourism-index.json
  X-Robots-Tag: noindex, nofollow

/assets/indonesia-regions.json
  X-Robots-Tag: noindex, nofollow
`);

const walkFiles = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry => {
  const full=path.join(dir,entry.name);
  return entry.isDirectory()?walkFiles(full):[full];
});
const referencedLocalImages = new Set();
const missingLocalImages = new Set();
const localImagePattern = /\/gambar-lokal\/[A-Za-z0-9._-]+/g;
for (const file of walkFiles(out).filter(file => /\.(html|css|js)$/i.test(file))) {
  const source=fs.readFileSync(file,"utf8");
  for (const match of source.matchAll(localImagePattern)) {
    const urlPath=match[0].split(/[?#]/,1)[0];
    const relativePath=decodeURIComponent(urlPath.replace(/^\//,""));
    const imageName=path.basename(relativePath);
    referencedLocalImages.add(imageName);
    if (!fs.existsSync(path.join(out,relativePath))) missingLocalImages.add(urlPath);
  }
}
if (missingLocalImages.size) {
  throw new Error("Missing local image assets: "+[...missingLocalImages].join(", "));
}
const intentionallyExcludedImages = new Set(["02_Isuzu_ELF_Mitra_Abadi_Transport.png"]);
const unusedLocalImages = imageFiles.filter(name => !referencedLocalImages.has(name) && !intentionallyExcludedImages.has(name));
if (unusedLocalImages.length) throw new Error("Unplaced local image assets: "+unusedLocalImages.join(", "));
console.log("Verified "+referencedLocalImages.size+" referenced local image assets; no broken /gambar-lokal/ paths.");

console.log(`Built ${urls.length} indexable URLs into dist/.`);
