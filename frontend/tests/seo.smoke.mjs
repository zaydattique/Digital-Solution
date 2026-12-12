import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const origin = "http://127.0.0.1:39477";
const configured = "https://seo-ci.example.test";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "39477"], {
  cwd: process.cwd(),
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, PORT: "39477" },
});
let logs = "";
for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => { logs += String(chunk); });
async function get(path) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(12000) });
  return { response, body: await response.text() };
}
async function waitForServer() {
  for (let i = 0; i < 35; i++) {
    try {
      const result = await get("/");
      if (result.response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error("Next.js preview did not start:\n" + logs.slice(-4000));
}
try {
  await waitForServer();
  const [home, detail, sitemap, robots, llms, checkout] = await Promise.all([
    get("/"),
    get("/services/marketing-seo/technical-seo"),
    get("/sitemap.xml"),
    get("/robots.txt"),
    get("/llms.txt"),
    get("/checkout"),
  ]);
  for (const [label, result] of Object.entries({ home, detail, sitemap, robots, llms })) {
    assert.equal(result.response.status, 200, label);
  }
  assert.ok(home.body.includes('rel="canonical" href="https://seo-ci.example.test"') || home.body.includes('rel="canonical" href="https://seo-ci.example.test/"'), "home canonical should use configured origin");
  assert.match(home.body, /schema\.org/);
  assert.match(detail.body, /BreadcrumbList/);
  assert.match(detail.body, /Service/);
  assert.match(sitemap.body, /https:\/\/seo-ci\.example\.test\/services\/marketing-seo\/technical-seo/);
  assert.doesNotMatch(sitemap.body, /<loc>[^<]*\/(?:checkout|services\/software-tools(?:\/[^<]*)?)<\/loc>/);
  // Discover canonical URLs from the actual rendered XML, never from a duplicate route list.
  const publicUrls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
  assert.equal(new Set(publicUrls.map(url=>url.href)).size,publicUrls.length,"No duplicate sitemap entries");
  assert.ok(publicUrls.every(url=>!url.pathname.startsWith("/admin")&&!url.pathname.startsWith("/api/")&&!url.search&&!url.hash),"Only public canonical pages belong in sitemap");
  assert.ok(publicUrls.length >= 35, "Core pages, engineering service details, insights and guides must be included");
  assert.doesNotMatch(sitemap.body,/ai-automation|ai-product-development|ai-content-systems|performance-marketing/);
  assert.equal(publicUrls.filter(url=>url.pathname.startsWith("/guides/")).length,24);
  for(const path of ["/tools/spreadsheet-replacement-assessment","/tools/website-development-scope-planner","/tools/build-versus-buy-software-assessment"])assert.ok(publicUrls.some(url=>url.pathname===path),`Missing canonical planning tool ${path}`);
  const ard=await get("/.well-known/ard.json");assert.equal(ard.response.status,200);const ardManifest=JSON.parse(ard.body);assert.ok(ardManifest.entries.every(entry=>Array.isArray(entry.representativeQueries)&&entry.representativeQueries.length>=2));assert.ok(home.response.headers.get("link")?.includes('rel="ard"'));
  const discovered = new Set(["/"]);
  const outgoing = new Map();
  const titles=new Set(), descriptions=new Set();
  for (const url of publicUrls) {
    assert.equal(url.origin, configured, "Sitemap origin must match the canonical site");
    const page = await get(url.pathname);
    assert.equal(page.response.status, 200, `Sitemap route ${url.pathname}`);
    assert.match(page.body, /<h1[\s>]/i, `Missing h1: ${url.pathname}`);
    assert.match(page.body, /<meta name="description"/, `Missing description: ${url.pathname}`);
    if(url.pathname.startsWith("/guides/")){const main=page.body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]||"";assert.ok(main,"Guide main content missing");assert.doesNotMatch(main,/needs review|needs verification|pending approval|unverified content|draft content|coming soon/i,"Public guide must not contain internal publishing labels");const title=page.body.match(/<title>([^<]+)<\/title>/)?.[1];const description=page.body.match(/<meta name="description" content="([^"]+)"/)?.[1];assert.ok(title&&description,`Missing guide metadata ${url.pathname}`);assert.ok(!titles.has(title),`Duplicate guide title: ${title}`);assert.ok(!descriptions.has(description),`Duplicate guide description: ${description}`);titles.add(title);descriptions.add(description);}
    assert.doesNotMatch(page.body, /<meta name="robots" content="[^"]*noindex/i, `Unexpected noindex at ${url.pathname}`);
    if(url.pathname.startsWith("/guides/")){assert.match(page.body, /"@type":"Article"/, "Guide Article schema");assert.match(page.body,/hx-guide-answer/,"Guide direct answer");assert.match(page.body,/from=/,"Contextual guide enquiry");assert.match(page.body, /href="\/services\/(?:development|design)\//, "Guide links to development service");}
    outgoing.set(url.pathname,[...page.body.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)"/g)].map(match=>match[1]));
    // Inspect the canonical link itself, not any matching navigation or metadata URL.
    const canonicals = [...page.body.matchAll(/<link\b[^>]*>/gi)]
      .map(match => match[0])
      .filter(tag => /\brel=["']canonical["']/i.test(tag))
      .map(tag => tag.match(/\bhref=["']([^"']+)["']/i)?.[1]);
    assert.equal(canonicals.length, 1, `Expected one canonical at ${url.pathname}`);
    assert.ok(canonicals[0], `Canonical href missing at ${url.pathname}`);
    assert.equal(new URL(canonicals[0]).href, url.href, `Canonical mismatch at ${url.pathname}`);
    assert.doesNotMatch(page.response.headers.get("x-robots-tag") ?? "", /noindex/i, `HTTP noindex at ${url.pathname}`);
    if (url.pathname.startsWith("/guides/")) {
      const quoteLinks = [...page.body.matchAll(/href="(\/book-a-demo\?[^"]+)"/g)]
        .map(match => new URL(match[1].replace(/&amp;/g, "&"), configured));
      const slug = url.pathname.split("/").at(-1);
      assert.ok(quoteLinks.some(link => link.searchParams.get("from") === slug && link.searchParams.get("service") && link.searchParams.get("focus")), `Missing matching guide quote context: ${url.pathname}`);
    }
  }
  for(let changed=true;changed;){changed=false;for(const path of [...discovered])for(const href of outgoing.get(path)||[])if(!discovered.has(href)){discovered.add(href);changed=true;}}
  for(const url of publicUrls)assert.ok(discovered.has(url.pathname),"Orphan sitemap page: "+url.pathname);
  for(const url of publicUrls.filter(u=>u.pathname.startsWith("/guides/"))){const related=(outgoing.get(url.pathname)||[]).filter(href=>href.startsWith("/services/")&&outgoing.get(href)?.includes(url.pathname));assert.ok(related.length,`Missing reciprocal service link: ${url.pathname}`);}

  const catalogue=await get("/api/public/capabilities");
  assert.equal(catalogue.response.status,200);
  const capabilities=JSON.parse(catalogue.body);
  assert.ok(capabilities.services.length>=12);
  assert.equal(capabilities.guides.length,24);
  assert.ok(capabilities.guides.every(guide=>typeof guide.serviceUrl==="string"&&guide.serviceUrl.startsWith(configured+"/services/")));
  assert.doesNotMatch(catalogue.body,/FORMSUBMIT|INTERNAL_CMS_TOKEN|adminPassword/i);
  const apiSpec=await get("/api/public/openapi.json");
  assert.equal(apiSpec.response.status,200);
  assert.ok(JSON.parse(apiSpec.body).paths["/api/public/capabilities"].get);
  const manifest=await get("/.well-known/ai-catalog.json");
  assert.equal(manifest.response.status,200);
  assert.equal(JSON.parse(manifest.body).entries[0].url,configured+"/api/public/openapi.json");
  assert.match(robots.body, /Disallow: \/checkout/);
  assert.match(robots.body, /Sitemap: https:\/\/seo-ci\.example\.test\/sitemap\.xml/);
  assert.match(llms.body, /software development/i);
  const disallows=[...robots.body.matchAll(/^Disallow:\s*(\S+)/gm)].map(m=>m[1]);
  for(const url of publicUrls)assert.ok(!disallows.some(path=>url.pathname.startsWith(path)),`Sitemap URL blocked by robots: ${url.pathname}`);
  for(const url of publicUrls.filter(url=>url.pathname!=="/"))assert.ok(llms.body.includes(`](${url.href})`),`Sitemap URL missing from llms.txt: ${url.pathname}`);
  assert.match(checkout.body, /Checkout link unavailable/);
  assert.match(checkout.response.headers.get("x-robots-tag") ?? "", /noindex/);
  assert.match(checkout.response.headers.get("cache-control") ?? "", /no-store/);
  const forbidden = await fetch(origin + "/api/v1/site", { signal: AbortSignal.timeout(12000) });
  assert.equal(forbidden.status, 404, "Internal site content API must not be public");
  const missing = await fetch(origin + "/api/v1/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Only name" }),
  });
  assert.equal(missing.status, 400, "Proxy must validate fields before invoking a private backend");
  const crossorigin = await fetch(origin + "/api/v1/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://untrusted.example" },
    body: JSON.stringify({
      name: "Test Person", email: "test@example.com", phone: "+1 5555555555",
      company: "Test", service: "Design", subService: "UX", message: "Test inquiry",
    }),
  });
  assert.equal(crossorigin.status, 403, "Cross-origin browser contact requests must be denied");
  const valid = await fetch(origin + "/api/v1/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Person", email: "test@example.com", phone: "+1 5555555555",
      company: "Test", service: "Design", subService: "UX", message: "Test inquiry",
    }),
  });
  assert.equal(valid.status, 503, "Local production server without a binding must fail closed");
  console.info("SEO and private-service HTTP smoke: canonicals, engineering pages and guides, no public CMS, restricted contact proxy OK");
} finally {
  server.kill("SIGTERM");
}
