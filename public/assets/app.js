const toggle=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");
if(toggle&&nav){
  toggle.addEventListener("click",()=>{
    const open=nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded",String(open));
  });
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded","false");
  }));
}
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
