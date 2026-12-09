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
const revealItems=document.querySelectorAll(".tour-card,.fleet-card,.service-card,.process-grid article");
revealItems.forEach(item=>item.classList.add("reveal"));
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
      "Jumlah penumpang: "+d.get("penumpang"),
      "Mohon informasi rute, jadwal, ketersediaan, dan penawaran harga."
    ].join("\n");
    window.open("https://wa.me/62882019270163?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer");
  });
}
