import { readFile } from "node:fs/promises";

const origin = "https://havocxagency.site";
const key = "d461d4310d9e905d1564b9b08742e000";
const args = process.argv.slice(2);
if (!args.length || args.length > 100) throw Error("Supply 1–100 added or updated public paths. Do not resubmit unchanged URLs.");
const urlList = [...new Set(args.map(path => {
  const url = new URL(path, origin);
  if (url.origin !== origin || url.search || url.hash || url.username || url.password) throw Error("Only canonical public HavocX URLs are permitted.");
  return url.href;
}))];
const request = async url => fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
const keyLocation = origin + "/" + key + ".txt";
const [keyResponse,sitemapResponse] = await Promise.all([request(keyLocation),request(origin + "/sitemap.xml")]);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key || !sitemapResponse.ok) throw Error("Live key or sitemap could not be verified. Deploy first.");
const local = await readFile(new URL("../frontend/public/" + key + ".txt", import.meta.url), "utf8");
if (local.trim() !== key) throw Error("Local key mismatch");
const sitemap = await sitemapResponse.text();
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
for (const url of urlList) {
  if (!listed.has(url) && !(url === origin + "/" && listed.has(origin))) throw Error("URL absent from live sitemap: " + url);
  const page = await request(url);
  if (!page.ok || /noindex/i.test(page.headers.get("x-robots-tag") || "")) throw Error("Nonindexable URL: " + url);
  const html = await page.text();
  if (/<meta\b[^>]*name=["'](?:robots|bingbot)["'][^>]*content=["'][^"']*noindex/i.test(html)) throw Error("Nonindexable URL: " + url);
}
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList }),
  signal: AbortSignal.timeout(20000),
});
console.log("IndexNow HTTP " + response.status + "; " + urlList.length + " URL(s)");
if (response.status !== 200 && response.status !== 202) throw Error("IndexNow did not accept the request: " + (await response.text()).slice(0, 300));
console.log("Notification accepted; crawling and indexing are not guaranteed.");
