import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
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
if (urls.length !== found.length) {
  throw new Error("Build SEO: ditemukan URL duplikat di sitemap.");
}
for (const url of urls) {
  if (!url.startsWith(domain + "/")) {
    throw new Error("Build SEO: URL di luar domain utama: " + url);
  }
  if (/[\\s<>]/.test(url)) {
    throw new Error("Build SEO: URL tidak valid: " + url);
  }
}

const lastmod = new Date().toISOString().slice(0, 10);
const xmlEscape = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const makeUrlset = items => \`<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n\${items.map(url => \`  <url><loc>\${xmlEscape(url)}</loc><lastmod>\${lastmod}</lastmod></url>\`).join("\\n")}\\n</urlset>\\n\`;

for (const name of fs.readdirSync(dist)) {
  if (/^sitemap-routes-\\d+\\.xml$/.test(name)) fs.rmSync(path.join(dist, name), { force: true });
}

const oneFile = makeUrlset(urls);
if (urls.length <= 50000 && Buffer.byteLength(oneFile, "utf8") <= maxBytes) {
  fs.writeFileSync(sitemapPath, oneFile);
  console.log(\`SEO sitemap valid: \${urls.length} unique URLs, one sitemap, lastmod \${lastmod}.\`);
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
    const name = \`sitemap-routes-\${index + 1}.xml\`;
    fs.writeFileSync(path.join(dist, name), makeUrlset(chunk));
    sitemapEntries.push(\`  <sitemap><loc>\${domain}/\${name}</loc><lastmod>\${lastmod}</lastmod></sitemap>\`);
  });
  fs.writeFileSync(sitemapPath, \`<?xml version="1.0" encoding="UTF-8"?>\\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n\${sitemapEntries.join("\\n")}\\n</sitemapindex>\\n\`);
  console.log(\`SEO sitemap index valid: \${urls.length} unique URLs split into \${chunks.length} files, lastmod \${lastmod}.\`);
}

const sitemapBytes = fs.statSync(sitemapPath).size;
if (sitemapBytes > maxBytes) throw new Error("Build SEO: sitemap.xml melebihi 50 MB.");
