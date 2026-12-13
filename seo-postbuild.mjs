import fs from "node:fs";
import path from "node:path";

const dist = path.join(process.cwd(), "dist");
const sitemapPath = path.join(dist, "sitemap.xml");
const domain = "https://travelbanjarnegara.my.id";
const maxUrls = 40000;
const maxBytes = 50 * 1024 * 1024;

if (!fs.existsSync(sitemapPath)) {
  throw new Error("Build SEO: sitemap.xml tidak ditemukan di dist/.");
}

const source = fs.readFileSync(sitemapPath, "utf8");
const found = [...source.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].trim());
if (!found.length) throw new Error("Build SEO: sitemap tidak berisi URL.");

const urls = [...new Set(found)].sort();
if (urls.length !== found.length) throw new Error("Build SEO: ditemukan URL duplikat di sitemap.");

for (const url of urls) {
  let parsed;
  try { parsed = new URL(url); } catch { throw new Error("Build SEO: URL tidak dapat diparse: " + url); }
  if (parsed.protocol !== "https:" || parsed.hostname !== "travelbanjarnegara.my.id") {
    throw new Error("Build SEO: URL harus memakai HTTPS dan domain utama: " + url);
  }
  if (parsed.search || parsed.hash || parsed.username || parsed.password) {
    throw new Error("Build SEO: URL sitemap tidak boleh berisi query, fragment, atau kredensial: " + url);
  }
  if (/[\\s<>]/.test(url)) throw new Error("Build SEO: URL tidak valid: " + url);
  if (parsed.pathname !== "/" && !parsed.pathname.endsWith("/")) {
    throw new Error("Build SEO: URL harus memakai format path kanonis dengan garis miring akhir: " + url);
  }
}

const lastmod = new Date().toISOString().slice(0, 10);
const xmlEscape = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const makeUrlset = items => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  items.map(url => '  <url><loc>' + xmlEscape(url) + '</loc></url>').join("\n") +
  '\n</urlset>\n';

for (const name of fs.readdirSync(dist)) {
  if (/^sitemap-routes-\d+\.xml$/.test(name)) fs.rmSync(path.join(dist, name), { force: true });
}

const oneFile = makeUrlset(urls);
if (urls.length <= 50000 && Buffer.byteLength(oneFile, "utf8") <= maxBytes) {
  fs.writeFileSync(sitemapPath, oneFile);
  console.log("SEO sitemap valid: " + urls.length + " unique canonical HTTPS URLs in one sitemap.");
} else {
  const chunks = [];
  let current = [];
  for (const url of urls) {
    const candidate = [...current, url];
    if (current.length && (candidate.length > maxUrls || Buffer.byteLength(makeUrlset(candidate), "utf8") > maxBytes)) {
      chunks.push(current);
      current = [url];
    } else {
      current = candidate;
    }
  }
  if (current.length) chunks.push(current);

  const sitemapEntries = [];
  chunks.forEach((chunk, index) => {
    const name = "sitemap-routes-" + (index + 1) + ".xml";
    fs.writeFileSync(path.join(dist, name), makeUrlset(chunk));
    sitemapEntries.push('  <sitemap><loc>' + domain + '/' + name + '</loc><lastmod>' + lastmod + '</lastmod></sitemap>');
  });
  const indexXml = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemapEntries.join("\n") + '\n</sitemapindex>\n';
  fs.writeFileSync(sitemapPath, indexXml);
  console.log("SEO sitemap index valid: " + urls.length + " unique canonical HTTPS URLs split into " + chunks.length + " files.");
}

if (fs.statSync(sitemapPath).size > maxBytes) throw new Error("Build SEO: sitemap.xml melebihi 50 MB.");
