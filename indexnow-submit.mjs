import fs from "node:fs";
import path from "node:path";

const host = "travelbanjarnegara.my.id";
const base = "https://" + host;
const key = fs.readFileSync(path.join("public", "mitraabadi-indexnow-20261213-7f3c91a2.txt"), "utf8").trim();
const keyLocation = base + "/mitraabadi-indexnow-20261213-7f3c91a2.txt";
const sitemapUrl = base + "/sitemap.xml";
const endpoint = "https://api.indexnow.org/indexnow";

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

const urls = [...new Set(await getSitemapUrls(sitemapUrl))];
if (urls.some(url => !url.startsWith(base + "/"))) throw new Error("Ada URL di luar host utama.");
const batches = [];
for (let i = 0; i < urls.length; i += 10000) batches.push(urls.slice(i, i + 10000));

let accepted = 0;
for (let i = 0; i < batches.length; i++) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation,
      urlList: batches[i]
    })
  });
  const message = await response.text();
  if (response.status !== 200 && response.status !== 202) {
    throw new Error("IndexNow batch " + (i + 1) + " ditolak: HTTP " + response.status + " " + message);
  }
  accepted += batches[i].length;
  console.log("IndexNow batch " + (i + 1) + "/" + batches.length + " diterima: " + batches[i].length + " URL; HTTP " + response.status + ".");
}
console.log("IndexNow accepted " + accepted + " URLs for participating search engines. This does not submit URLs to Google.");
