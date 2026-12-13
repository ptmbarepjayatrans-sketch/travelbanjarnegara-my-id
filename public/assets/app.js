const toggle=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");
const backdrop=document.querySelector("[data-menu-close]");
const more=document.querySelector(".bottom-more");
function setMobileMenu(open){
  if(!nav) return;
  nav.classList.toggle("open",open);
  document.body.classList.toggle("menu-open",open);
  if(toggle){toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰";}
}
if(toggle&&nav) toggle.addEventListener("click",()=>setMobileMenu(!nav.classList.contains("open")));
if(backdrop) backdrop.addEventListener("click",()=>setMobileMenu(false));
if(more) more.addEventListener("click",()=>setMobileMenu(true));
if(nav) nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMobileMenu(false)));
document.addEventListener("keydown",event=>{if(event.key==="Escape")setMobileMenu(false);});
const bookingForm=document.querySelector("#booking-form");
if(bookingForm){
  bookingForm.addEventListener("submit",event=>{
    event.preventDefault();
    if(!bookingForm.reportValidity()) return;
    const data=new FormData(bookingForm);
    const value=name=>(String(data.get(name)||"").trim()||"-");
    const message=[
      "Halo Mitra Abadi Transport, saya ingin konsultasi perjalanan.",
      "",
      "Nama: "+value("nama"),
      "Nomor WhatsApp: "+value("telepon"),
      "Asal: "+value("asal"),
      "Tujuan: "+value("tujuan"),
      "Tanggal berangkat: "+value("pergi"),
      "Tanggal kembali: "+value("pulang"),
      "Jumlah penumpang: "+value("penumpang"),
      "Layanan: "+value("layanan"),
      "Titik jemput/alamat tujuan: "+value("lokasi"),
      "Catatan: "+value("catatan"),
      "",
      "Mohon informasi cakupan layanan, jadwal, ketersediaan armada, dan tarif. Terima kasih."
    ].join("\n");
    const url="https://wa.me/62882019270163?text="+encodeURIComponent(message);
    window.open(url,"_blank","noopener,noreferrer");
  });
}

const header=document.querySelector(".site-header");
const syncHeader=()=>{if(header)header.classList.toggle("scrolled",window.scrollY>12)};
syncHeader();
window.addEventListener("scroll",syncHeader,{passive:true});
const revealItems=document.querySelectorAll(".tour-card,.fleet-card,.service-card,.process-grid article,.benefit-card,.popular-card,.steps-grid article,.ota-benefits,.popular-section,.booking-steps");
revealItems.forEach((item,index)=>{item.classList.add("reveal");item.style.setProperty("--reveal-delay",(index%4)*85+"ms")});
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12,rootMargin:"0px 0px -35px 0px"});
  revealItems.forEach(item=>observer.observe(item));
}else{
  revealItems.forEach(item=>item.classList.add("is-visible"));
}

const otaSearch=document.querySelector("#ota-search-form");
if(otaSearch){
  otaSearch.addEventListener("submit",event=>{
    event.preventDefault();
    if(!otaSearch.reportValidity())return;
    const d=new FormData(otaSearch);
    const msg=[
      "Halo Mitra Abadi Transport, saya ingin mencari perjalanan.",
      "Asal: "+d.get("asal"),
      "Tujuan: "+d.get("tujuan"),
      "Tanggal berangkat: "+d.get("tanggal"),
      "Tanggal kembali: "+(d.get("tanggal_kembali")||"Belum ditentukan"),
      "Jumlah penumpang: "+d.get("penumpang"),
      "Mohon informasi rute, jadwal, ketersediaan, dan penawaran harga."
    ].join("\n");
    window.open("https://wa.me/62882019270163?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer");
  });
}

const returnDate=document.querySelector('#ota-search-form input[name="tanggal_kembali"]');
const departDate=document.querySelector('#ota-search-form input[name="tanggal"]');
if(returnDate&&departDate){
  departDate.addEventListener("change",()=>{returnDate.min=departDate.value;if(returnDate.value&&returnDate.value<departDate.value)returnDate.value=""});
  returnDate.addEventListener("change",()=>{if(returnDate.value&&departDate.value&&returnDate.value<departDate.value){returnDate.setCustomValidity("Tanggal kembali tidak boleh sebelum tanggal berangkat.");returnDate.reportValidity()}else{returnDate.setCustomValidity("")}});
}
const routeSelect=document.querySelector('#ota-search-form input[name="asal"]');
const destinationSelect=document.querySelector('#ota-search-form input[name="tujuan"]');
const swapButton=document.querySelector(".ota-swap");
if(routeSelect&&destinationSelect&&swapButton){
  swapButton.addEventListener("click",()=>{const a=routeSelect.value;routeSelect.value=destinationSelect.value;destinationSelect.value=a;routeSelect.dispatchEvent(new Event("input",{bubbles:true}));destinationSelect.dispatchEvent(new Event("input",{bubbles:true}));});
  swapButton.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();swapButton.click();}});
}

/* Nationwide searchable destination directory (514 kabupaten/kota). */
const regionInputs=document.querySelectorAll('input[list="indonesia-region-options"]');
const regionList=document.querySelector("#indonesia-region-options");
if(regionInputs.length&&regionList){
  let regionData=[];
  const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("id");
  const fillOptions=query=>{
    const q=normalize(query);
    const matches=q
      ? regionData.filter(item=>normalize(item.name).includes(q)||normalize(item.localName).includes(q)||normalize(item.parent).includes(q)||normalize(item.province).includes(q))
      : regionData.filter(item=>item.type==="Provinsi"||(["Jawa Tengah","Jawa Barat","DKI Jakarta","Banten","Jawa Timur","Bali"].includes(item.province)&&item.type==="Kabupaten/Kota"));
    const rank=item=>{
      const local=normalize(item.localName||item.name);
      if(local===q)return 0;
      if(local.startsWith(q))return 1;
      if(normalize(item.name).includes(q))return 2;
      if(normalize(item.parent).includes(q))return 3;
      return 4;
    };
    if(q)matches.sort((a,b)=>rank(a)-rank(b));
    regionList.replaceChildren();
    matches.slice(0,100).forEach(item=>{
      const option=document.createElement("option");
      option.value=item.name;
      option.label=(item.type||"Wilayah")+" · "+item.province;
      regionList.appendChild(option);
    });
  };
  fetch("/assets/indonesia-regions.json")
    .then(response=>{if(!response.ok)throw new Error("Region data unavailable");return response.json()})
    .then(data=>{regionData=Array.isArray(data)?data:[];fillOptions("");})
    .catch(()=>{regionInputs.forEach(input=>input.setAttribute("placeholder","Ketik nama kota atau kabupaten"));});
  regionInputs.forEach(input=>input.addEventListener("input",()=>fillOptions(input.value)));
}


/* Route maps and PP fare estimator. Road distance is requested only after visitor action. */
const routeMapElement=document.querySelector("#route-map");
if(routeMapElement){
  let routeFrom=routeMapElement.getAttribute("data-from")||document.querySelector(".route-detail-card b")?.textContent?.trim()||"";
  let routeTo=routeMapElement.getAttribute("data-to")||document.querySelectorAll(".route-detail-card b")[1]?.textContent?.trim()||"";
  const originAddressInput=document.querySelector("#route-origin-address");
  const destinationAddressInput=document.querySelector("#route-destination-address");
  const googleMapsLink=document.querySelector("#open-google-maps");
  const mapButton=document.querySelector("#calculate-route");
  const status=document.querySelector("#route-map-status");
  const distanceOutput=document.querySelector("#route-distance");
  const personOutput=document.querySelector("#estimate-person");
  const totalOutput=document.querySelector("#estimate-total");
  const countOutput=document.querySelector("#estimate-count");
  const passengerSelect=document.querySelector("#route-passengers");
  const whatsappLink=document.querySelector("#estimate-whatsapp");
  let mapInstance=null,routeDistanceKm=null,leafletPromise=null;
  const rupiah=value=>"Rp"+Math.round(value).toLocaleString("id-ID");
  const setStatus=message=>{if(status)status.textContent=message};
  const loadLeaflet=()=>{
    if(window.L)return Promise.resolve(window.L);
    if(leafletPromise)return leafletPromise;
    leafletPromise=new Promise((resolve,reject)=>{
      if(!document.querySelector("#leaflet-css")){
        const css=document.createElement("link");css.id="leaflet-css";css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);
      }
      const script=document.createElement("script");script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.async=true;
      script.onload=()=>window.L?resolve(window.L):reject(new Error("Pustaka peta tidak dapat dimuat."));
      script.onerror=()=>reject(new Error("Pustaka peta gagal dimuat. Periksa koneksi internet."));
      document.head.appendChild(script);
    });
    return leafletPromise;
  };
  const geocode=async place=>{
    const url="https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=id&q="+encodeURIComponent(place+", Indonesia");
    const response=await fetch(url,{headers:{Accept:"application/json"}});
    if(!response.ok)throw new Error("Pencarian lokasi belum dapat dilakukan ("+response.status+").");
    const data=await response.json();
    if(!data.length)throw new Error("Lokasi "+place+" belum ditemukan. Coba gunakan nama kota atau kabupaten yang lebih lengkap.");
    return {lat:Number(data[0].lat),lon:Number(data[0].lon),label:data[0].display_name};
  };
  const renderEstimate=()=>{
    if(!Number.isFinite(routeDistanceKm))return;
    const passengers=Math.max(1,Number(passengerSelect?.value||1));
    const roundTripKm=routeDistanceKm*2;
    /* Tarif dasar final untuk seluruh rute: Rp650 per km per penumpang. */
    const perPerson=Math.round(roundTripKm*650);
    const groupTotal=perPerson*passengers;
    if(distanceOutput)distanceOutput.textContent=routeDistanceKm.toLocaleString("id-ID",{maximumFractionDigits:1})+" km sekali arah · "+roundTripKm.toLocaleString("id-ID",{maximumFractionDigits:1})+" km PP";
    if(personOutput)personOutput.textContent=rupiah(perPerson);
    if(totalOutput)totalOutput.textContent=rupiah(groupTotal);
    if(countOutput)countOutput.textContent=passengers+" penumpang";
    if(whatsappLink){
      const message="Halo Mitra Abadi Transport, saya ingin memesan perjalanan PP "+routeFrom+" ↔ "+routeTo+". Tarif dasar final Rp650 per km per penumpang. Jarak peta perkiraan sekali arah: "+routeDistanceKm.toFixed(1)+" km (PP "+roundTripKm.toFixed(1)+" km). Jumlah penumpang: "+passengers+". Tarif dasar per penumpang PP: "+rupiah(perPerson)+". Total tarif dasar: "+rupiah(groupTotal)+". Mohon hitungkan kembali berdasarkan alamat jemput/antar lengkap dan informasikan biaya tambahan seperti tol, parkir, atau penyeberangan sebelum saya menyetujui pesanan.";
      whatsappLink.href="https://wa.me/62882019270163?text="+encodeURIComponent(message);
    }
  };
  passengerSelect?.addEventListener("change",renderEstimate);
  mapButton?.addEventListener("click",async()=>{
    routeFrom=originAddressInput?.value.trim()||routeFrom;
    routeTo=destinationAddressInput?.value.trim()||routeTo;
    if(!routeFrom||!routeTo){setStatus("Isi lokasi asal dan tujuan terlebih dahulu.");return;}
    if(googleMapsLink)googleMapsLink.href="https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(routeFrom)+"&destination="+encodeURIComponent(routeTo)+"&travelmode=driving";
    mapButton.disabled=true;mapButton.textContent="Memuat peta dan mencari rute…";
    setStatus("Sedang mencari lokasi asal, tujuan, dan jalur jalan. Mohon tunggu sebentar.");
    try{
      const L=await loadLeaflet();
      if(!mapInstance){
        mapInstance=L.map(routeMapElement,{scrollWheelZoom:false}).setView([-7.3,110.2],6);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(mapInstance);
      }
      const origin=await geocode(routeFrom);
      await new Promise(resolve=>setTimeout(resolve,1100));
      const destination=await geocode(routeTo);
      const routeUrl="https://router.project-osrm.org/route/v1/driving/"+origin.lon+","+origin.lat+";"+destination.lon+","+destination.lat+"?overview=full&geometries=geojson&steps=false";
      const routeResponse=await fetch(routeUrl);
      if(!routeResponse.ok)throw new Error("Layanan pencarian jalur jalan sedang tidak tersedia.");
      const routeData=await routeResponse.json();
      if(routeData.code!=="Ok"||!routeData.routes?.length)throw new Error("Jalur kendaraan untuk pasangan wilayah ini belum ditemukan. Gunakan Google Maps untuk memeriksa pilihan jalur dan hubungi admin.");
      const route=routeData.routes[0];
      routeDistanceKm=route.distance/1000;
      if(window.routePolyline)mapInstance.removeLayer(window.routePolyline);
      if(window.routeMarkers)window.routeMarkers.forEach(marker=>mapInstance.removeLayer(marker));
      window.routePolyline=L.geoJSON(route.geometry,{style:{color:"#0b6fae",weight:6,opacity:.88,renderer:L.canvas()}}).addTo(mapInstance);
      window.routeMarkers=[
        L.marker([origin.lat,origin.lon]).addTo(mapInstance).bindPopup("Asal: "+routeFrom),
        L.marker([destination.lat,destination.lon]).addTo(mapInstance).bindPopup("Tujuan: "+routeTo)
      ];
      mapInstance.fitBounds(window.routePolyline.getBounds(),{padding:[28,28]});
      setTimeout(()=>mapInstance.invalidateSize(),100);
      renderEstimate();
      setStatus("Rute jalan berhasil ditemukan. Jarak dan biaya adalah estimasi antar pusat wilayah, bukan pengukuran alamat jemput dan antar.");
    }catch(error){
      routeDistanceKm=null;
      if(distanceOutput)distanceOutput.textContent="Belum tersedia";
      if(personOutput)personOutput.textContent="—";
      if(totalOutput)totalOutput.textContent="—";
      setStatus(error.message||"Peta gagal dimuat. Silakan coba lagi atau buka petunjuk Google Maps.");
    }finally{
      mapButton.disabled=false;mapButton.textContent="Muat ulang peta & jarak";
    }
  });
}

// Tombol salin rekening pada halaman pembayaran.
document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const value = button.getAttribute("data-copy") || "";
  if (!value) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const field = document.createElement("textarea");
      field.value = value; field.setAttribute("readonly", "");
      field.style.position = "fixed"; field.style.opacity = "0";
      document.body.appendChild(field); field.select();
      const copied = document.execCommand("copy"); field.remove();
      if (!copied) throw new Error("Salin otomatis tidak tersedia");
    }
    const previous = button.textContent;
    button.textContent = "Tersalin ✓";
    button.classList.add("copied");
    window.setTimeout(() => { button.textContent = previous; button.classList.remove("copied"); }, 1800);
  } catch (_) {
    button.textContent = "Tekan lama untuk menyalin";
  }
});


/* Accessible rotating homepage poster slider */
const slides=[...document.querySelectorAll(".home-slider .slide")];
if(slides.length){
 let active=0, timer=null;
 const dots=[...document.querySelectorAll("[data-slide-to]")];
 const show=index=>{
   active=(index+slides.length)%slides.length;
   slides.forEach((slide,i)=>slide.classList.toggle("is-active",i===active));
   dots.forEach((dot,i)=>{dot.classList.toggle("active",i===active);dot.setAttribute("aria-current",i===active?"true":"false")});
 };
 const stop=()=>{if(timer)window.clearInterval(timer);timer=null};
 const start=()=>{stop();timer=window.setInterval(()=>show(active+1),6000)};
 dots.forEach((dot,i)=>dot.addEventListener("click",()=>{show(i);start()}));
 document.querySelector("[data-slide-prev]")?.addEventListener("click",()=>{show(active-1);start()});
 document.querySelector("[data-slide-next]")?.addEventListener("click",()=>{show(active+1);start()});
 const slider=document.querySelector(".home-slider");
 slider?.addEventListener("mouseenter",stop);
 slider?.addEventListener("mouseleave",start);
 slider?.addEventListener("focusin",stop);
 slider?.addEventListener("focusout",start);
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 show(0);start();
}


/* Accessible poster carousel: manual navigation plus gentle auto-advance. */
(()=>{
 const track=document.querySelector(".poster-track");
 const cards=track?[...track.querySelectorAll(".service-poster")]:[];
 const count=document.querySelector("[data-poster-count]");
 const prev=document.querySelector("[data-poster-prev]");
 const next=document.querySelector("[data-poster-next]");
 if(!track||cards.length<2)return;
 let active=0,timer=null;
 const update=()=>{
   const left=track.scrollLeft;
   active=cards.reduce((best,card,i)=>Math.abs(card.offsetLeft-track.offsetLeft-left)<Math.abs(cards[best].offsetLeft-track.offsetLeft-left)?i:best,0);
   if(count)count.textContent=String(active+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
 };
 const go=step=>{active=(active+step+cards.length)%cards.length;track.scrollTo({left:cards[active].offsetLeft-track.offsetLeft,behavior:"smooth"});if(count)count.textContent=String(active+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0")};
 const stop=()=>{if(timer)clearInterval(timer);timer=null};
 const start=()=>{stop();timer=setInterval(()=>go(1),6500)};
 prev?.addEventListener("click",()=>{go(-1);start()});
 next?.addEventListener("click",()=>{go(1);start()});
 track.addEventListener("scroll",()=>{if(!timer)update()},{passive:true});
 track.addEventListener("mouseenter",stop);
 track.addEventListener("mouseleave",start);
 track.addEventListener("focusin",stop);
 track.addEventListener("focusout",start);
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 update();start();
})();


/* Homepage fare estimator: transparent base tariff, Rp650/km/passenger. */
(()=>{
 const distance=document.querySelector("#fare-distance");
 const passengers=document.querySelector("#fare-passengers");
 const trip=document.querySelector("#fare-trip-type");
 const total=document.querySelector("#fare-total");
 const detail=document.querySelector("#fare-detail");
 if(!distance||!passengers||!trip||!total||!detail)return;
 const money=value=>"Rp"+Math.round(value).toLocaleString("id-ID");
 const update=()=>{
  const km=Number(distance.value);
  const pax=Math.max(1,Number(passengers.value||1));
  if(!Number.isFinite(km)||km<=0){
   total.textContent="Masukkan jarak";
   detail.textContent="Isi jarak sekali jalan untuk menghitung estimasi tarif dasar.";
   return;
  }
  const multiplier=trip.value==="pp"?2:1;
  const distanceTotal=km*multiplier;
  const perPerson=Math.round(distanceTotal*650);
  const groupTotal=perPerson*pax;
  total.textContent=money(groupTotal);
  detail.textContent=distanceTotal.toLocaleString("id-ID",{maximumFractionDigits:1})+" km total · "+pax+" penumpang · "+money(perPerson)+" per penumpang.";
 };
 [distance,passengers,trip].forEach(control=>control.addEventListener("input",update));
 [passengers,trip].forEach(control=>control.addEventListener("change",update));
 update();
})();

/* Keep booking return date on or after departure date. */
(()=>{
 const departure=document.querySelector('#booking-form input[name="pergi"]');
 const returning=document.querySelector('#booking-form input[name="pulang"]');
 if(!departure||!returning)return;
 const sync=()=>{
  const now=new Date();
  const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
  departure.min=today;
  returning.min=departure.value||today;
  if(returning.value&&departure.value&&returning.value<departure.value){
   returning.value="";
   returning.setCustomValidity("Tanggal kembali tidak boleh sebelum tanggal berangkat.");
  }else returning.setCustomValidity("");
 };
 departure.addEventListener("change",sync);
 returning.addEventListener("change",sync);
})();
