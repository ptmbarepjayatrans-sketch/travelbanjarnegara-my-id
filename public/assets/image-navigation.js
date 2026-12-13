(() => {
  "use strict";
  const ready = (fn) => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, {once:true}) : fn();
  ready(() => {
    const serviceTargets = {
      "travel antar kota": "/layanan/travel-antarkota/",
      "travel keluarga": "/layanan/travel-antarkota/",
      "travel door-to-door": "/layanan/travel-door-to-door/",
      "layanan door-to-door": "/layanan/travel-door-to-door/",
      "travel antar kota pp": "/layanan/travel-antarkota/",
      "carter kendaraan": "/layanan/charter-mobil/",
      "rental mobil": "/layanan/rental-mobil-driver/",
      "wisata indonesia": "/layanan/transportasi-wisata/",
      "tiket pesawat & kapal": "/layanan/tiket-pesawat/",
      "transportasi rombongan": "/layanan/transportasi-korporasi/"
    };
    const chooseTarget = (img, card) => {
      if (card?.matches(".service-card")) {
        const heading = card.querySelector("h2,h3");
        return serviceTargets[(heading?.textContent || "").trim().toLowerCase()] || "/layanan/";
      }
      if (card?.matches(".fleet-card")) {
        const name = (card.querySelector("h2,h3")?.textContent || "").toLowerCase();
        if (name.includes("hiace")) return "/layanan/sewa-hiace/";
        if (name.includes("elf")) return "/layanan/sewa-elf/";
        if (name.includes("bus")) return "/layanan/bus-pariwisata/";
        return "/layanan/charter-mobil/";
      }
      if (card?.matches(".editorial-image-panel")) return window.location.pathname.startsWith("/profil/") ? "/profil/" : "/layanan/";
      if (card?.matches(".profile-brand-logo")) return "/#tentang";
      if (card?.matches(".profile-brand-poster")) return "/layanan/";
      if (card?.matches(".tour-card")) return "/layanan/transportasi-wisata/";
      if (card?.matches(".process-grid article,.benefit-card")) return "/layanan/";
      if (card?.matches(".route-hero,.route-detail")) return "/#rute";
      if (card?.matches(".cta-section")) return "/kontak/";
      if (card?.matches(".service-poster")) return "/layanan/";
      return "/layanan/";
    };
    document.querySelectorAll("img").forEach((img) => {
      if (img.closest("a") || img.closest("svg") || img.dataset.noNavigation === "true") return;
      const card = img.closest(".service-card,.fleet-card,.tour-card,.process-grid article,.benefit-card,.editorial-image-panel,.profile-brand-logo,.profile-brand-poster,.route-hero,.route-detail,.cta-section,.service-poster");
      const heading = card?.querySelector("h1,h2,h3,h4,b,strong");
      const label = (heading?.textContent || img.alt || "Lihat informasi gambar").trim().replace(/\s+/g," ");
      if (!img.alt) img.alt = label;
      const link = document.createElement("a");
      link.className = "image-next-link";
      link.href = chooseTarget(img, card);
      link.setAttribute("aria-label", "Buka halaman " + label);
      link.title = label;
      img.parentNode.insertBefore(link, img);
      link.appendChild(img);
      if (!heading && img.alt) {
        const caption = document.createElement("span");
        caption.className = "image-link-caption";
        caption.textContent = img.alt;
        link.appendChild(caption);
      }
    });
    document.querySelectorAll(".slide").forEach((slide, index) => {
      const photo = slide.querySelector(".slide-photo");
      if (!photo || photo.closest("a")) return;
      const link = document.createElement("a");
      link.className = "hero-image-link";
      link.href = ["/layanan/","/armada/","/layanan/transportasi-wisata/"][index] || "/layanan/";
      link.setAttribute("aria-label", ["Lihat layanan travel","Lihat katalog armada","Lihat layanan wisata dan rombongan"][index] || "Lihat layanan");
      photo.parentNode.insertBefore(link, photo);
      link.appendChild(photo);
    });
  });
})();