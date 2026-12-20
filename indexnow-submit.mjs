import fs from "node:fs";
import path from "node:path";

const host = "travelbanjarnegara.my.id";
const base = "https://" + host;
const key = fs.readFileSync(path.join("public", "62948625f54743999120114220c3f5e4.txt"), "utf8").trim();
const keyLocation = base + "/62948625f54743999120114220c3f5e4.txt";
const sitemapUrl = base + "/sitemap.xml";
const endpoint = "https://api.indexnow.org/indexnow";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function getSitemapUrls(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Tidak dapat membaca sitemap " + url + ": HTTP " + response.status);
  const xml = await response.text();
  const locations = [...xml.matchAll(new RegExp("<loc>([^<]+)</loc>", "g"))].map(match => match[1].trim());
  if (!locations.length) throw new Error("Sitemap kosong atau format tidak dikenali: " + url);
  if (xml.includes("<sitemapindex")) {
    const nested = await Promise.all(locations.map(getSitemapUrls));
    return nested.flat();
  }
  return locations;
}

let keyVerified = false;
for (let attempt = 1; attempt <= 6; attempt++) {
  const response = await fetch(keyLocation, { cache: "no-store" });
  const content = response.ok ? (await response.text()).trim() : "";
  if (response.ok && content === key) {
    keyVerified = true;
    console.log("IndexNow key file reachable and matches the published key.");
    break;
  }
  console.log("Waiting for public key file propagation: attempt " + attempt + "/6; HTTP " + response.status + ".");
  await wait(10000);
}
if (!keyVerified) throw new Error("IndexNow key file is not reachable or its contents do not match.");

const allSitemapUrls = [...new Set(await getSitemapUrls(sitemapUrl))];
if (allSitemapUrls.some(url => !url.startsWith(base + "/"))) throw new Error("Ada URL di luar host utama.");
// The homepage and all route hubs/detail pages changed with the route-template and estimator update.
// Leave unrelated service, fleet and policy pages out of this IndexNow submission.
const urls = allSitemapUrls.filter(url => {
  const pathname = new URL(url).pathname;
  return pathname === "/" || pathname.startsWith("/rute/") || pathname.startsWith("/rute-dari/");
});
if (!urls.length) throw new Error("Tidak ada URL beranda atau rute yang berubah di sitemap.");
console.log("Submitting " + urls.length + " updated homepage and route URLs; skipped " + (allSitemapUrls.length - urls.length) + " unchanged URLs.");
const batches = [];
for (let i = 0; i < urls.length; i += 10000) batches.push(urls.slice(i, i + 10000));

let accepted = 0;
for (let i = 0; i < batches.length; i++) {
  let success = false;
  for (let attempt = 1; attempt <= 6; attempt++) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList: batches[i] })
    });
    const message = await response.text();
    if (response.status === 200 || response.status === 202) {
      accepted += batches[i].length;
      console.log("IndexNow batch " + (i + 1) + "/" + batches.length + " accepted: " + batches[i].length + " URLs; HTTP " + response.status + ".");
      success = true;
      break;
    }
    if (response.status === 403 && message.includes("SiteVerificationNotCompleted") && attempt < 6) {
      console.log("IndexNow is still verifying site ownership; retry " + attempt + "/6.");
      await wait(15000);
      continue;
    }
    throw new Error("IndexNow batch " + (i + 1) + " ditolak: HTTP " + response.status + " " + message);
  }
  if (!success) throw new Error("IndexNow batch " + (i + 1) + " belum diterima.");
}
console.log("IndexNow accepted " + accepted + " URLs for participating search engines. This does not submit URLs to Google.");
