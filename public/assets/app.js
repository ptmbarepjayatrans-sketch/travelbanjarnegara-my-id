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
