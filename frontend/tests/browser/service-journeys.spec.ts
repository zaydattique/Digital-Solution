import { expect, test } from "@playwright/test";

test("homepage has a usable engineering inquiry path", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('a[href="/book-a-demo"]:visible').first()).toBeVisible();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /software development/i);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://seo-ci.example.test");
});

test("service-detail inquiry preselects the correct existing catalog option", async ({ page }) => {
  await page.goto("/services/marketing-seo/technical-seo");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Technical SEO");
  await expect(page.locator("html.ds-motion-ready")).toHaveCount(1);
  const inquiry = page.locator('a[href*="/book-a-demo?service="]').first();
  await expect(inquiry).toBeVisible();
  await inquiry.click();
  await expect(page).toHaveURL(/\/book-a-demo\?service=marketing-seo/);
  await expect(page.locator('select[name="service"]')).toHaveValue("Marketing & SEO");
  await expect(page.locator('select[name="subService"]')).toHaveValue("Technical SEO");
});

test("service pages link to sibling services and other approved categories", async ({ page }) => {
  await page.goto("/services/marketing-seo/technical-seo");
  await expect(page.locator('a[href="/services/marketing-seo/performance-marketing"]:visible').first()).toBeVisible();
  await expect(page.locator('a[href="/services/design"]:visible').first()).toBeVisible();
});

test("unlisted checkout rejects unsigned price and product changes", async ({ page }) => {
  const response = await page.goto("/checkout?product=chatgpt-plus&price=1");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Checkout link unavailable" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
});

test("visible pages avoid horizontal overflow at supported widths", async ({ page }) => {
  for (const path of ["/", "/services/marketing-seo", "/book-a-demo"]) {
    await page.goto(path);
    const widths = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect.soft(widths.document, `Horizontal scroll on ${path}`).toBeLessThanOrEqual(widths.viewport + 2);
  }
});

test("contact form displays errors without submitting incomplete data", async ({ page }) => {
  await page.goto("/book-a-demo");
  await page.getByRole("button", { name: /send request/i }).click();
  await expect(page.locator(".ds-booking-form-message--error")).toContainText("name");
});


const serviceRoutes = {
  "marketing-seo": ["technical-seo","ai-content-systems","performance-marketing","crm-lifecycle-automation","analytics-attribution"],
  design: ["product-strategy","ux-ui-design","design-systems","rapid-prototyping","conversion-experience-design"],
  development: ["web-app-engineering","ai-product-development","api-systems-integration","cloud-devops","quality-automation","custom-website-development","mobile-app-development","custom-software-development","saas-mvp-development","ecommerce-development","cms-admin-systems","crm-erp-development","software-maintenance"],
  "ai-automation": ["ai-workflow-automation","ai-agents-copilots","process-intelligence","document-intelligence","governance-observability"],
};
test("all public marketing routes render with the shared navbar, footer and no page exceptions", async ({ page }) => {
  test.setTimeout(180000);
  const paths = ["/","/book-a-demo","/privacy-policy","/terms-of-service","/reviews",
    ...Object.keys(serviceRoutes).map(group => `/services/${group}`),
    ...Object.entries(serviceRoutes).flatMap(([group, slugs]) => slugs.map(slug => `/services/${group}/${slug}`))];
  const exceptions: string[] = [];
  page.on("pageerror", error => exceptions.push(error.message));
  for (const path of paths) {
    exceptions.length = 0;
    const response = await page.goto(path, {waitUntil:"domcontentloaded"});
    expect.soft(response?.status(), path).toBe(200);
    await expect.soft(page.locator("h1").first(), path).toBeVisible();
    await expect.soft(page.locator("header.hx-nav"), path).toHaveCount(1);
    await expect.soft(page.locator("footer.hx-footer"), path).toHaveCount(1);
    expect.soft(exceptions, `JS errors at ${path}`).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    expect.soft(overflow, `Horizontal overflow at ${path}`).toBe(false);
  }
});


test("shared navigation exposes all service categories and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const mobileMenu = page.getByRole("button", { name: "Open navigation" });
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  const trigger = page.getByRole("button", { name: /services/i });
  await expect(trigger).toHaveAttribute("aria-expanded","false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded","true");
  const mega = page.locator("#hx-service-menu");
  await expect(mega.getByRole("link", {name:/Marketing & SEO/i})).toHaveCount(0);
  await expect(mega.getByRole("link", {name:/Design & Experience/i})).toBeVisible();
  await expect(mega.getByRole("link", {name:/Web & Development/i})).toBeVisible();
  await expect(mega.getByRole("link", {name:/Automation & AI/i})).toHaveCount(0);
  await page.keyboard.press("Escape");
  if (await mobileMenu.isVisible()) {
    await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded","false");
  } else {
    await expect(trigger).toHaveAttribute("aria-expanded","false");
  }
});


test("primary navigation and footer typography stay consistent between public templates", async ({ page }) => {
  const paths=["/","/services/marketing-seo","/services/marketing-seo/technical-seo","/book-a-demo","/privacy-policy","/terms-of-service","/reviews"];
  let baseline: {font:string;headerColor:string;footerColor:string}|undefined;
  for(const route of paths){
    await page.goto(route,{waitUntil:"domcontentloaded"});
    const appearance=await page.evaluate(()=>{
      const header=document.querySelector("header.hx-nav")!;
      const footer=document.querySelector("footer.hx-footer")!;
      return {font:getComputedStyle(header).fontFamily,headerColor:getComputedStyle(header).backgroundColor,footerColor:getComputedStyle(footer).backgroundColor};
    });
    if(!baseline)baseline=appearance;
    expect.soft(appearance.font,`header font at ${route}`).toBe(baseline.font);
    expect.soft(appearance.headerColor,`header surface at ${route}`).toBe(baseline.headerColor);
    expect.soft(appearance.footerColor,`footer surface at ${route}`).toBe(baseline.footerColor);
  }
});


test("editorial layouts withstand lengthy content without overflow or clipped headings", async ({ page }) => {
  for (const route of ["/", "/services/marketing-seo", "/services/marketing-seo/technical-seo", "/book-a-demo", "/privacy-policy"]) {
    await page.goto(route, {waitUntil:"domcontentloaded"});
    const state = await page.evaluate(() => {
      const title = document.querySelector("h1");
      if (!title) return {overflow:true, clipped:true};
      title.textContent = "Strategic design and development for ambitious companies in complicated industries ".repeat(5);
      const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
      const rect = title.getBoundingClientRect();
      const style = getComputedStyle(title);
      return {overflow, clipped:rect.width <= 0 || rect.height <= 0 || style.visibility === "hidden"};
    });
    expect.soft(state.overflow, `Long title overflow: ${route}`).toBe(false);
    expect.soft(state.clipped, `Long title invisible: ${route}`).toBe(false);
  }
});


test("contact form and legal pages use the same dark design surfaces", async ({ page }) => {
  await page.goto("/book-a-demo");
  await expect(page.locator(".ds-booking-page")).toHaveCSS("background-color", "rgb(11, 11, 11)");
  await expect(page.locator(".ds-booking-form")).toHaveCSS("background-color", "rgb(32, 32, 32)");
  await expect(page.locator(".ds-booking-form input[name='email']")).toHaveCSS("background-color", "rgb(32, 32, 32)");
  for (const route of ["/privacy-policy", "/terms-of-service"]) {
    await page.goto(route);
    await expect(page.locator(".ds-legal-page")).toHaveCSS("background-color", "rgb(11, 11, 11)");
    await expect(page.locator(".ds-legal-contact")).toHaveCSS("background-color", "rgb(32, 32, 32)");
  }
});

test("service FAQs expand and its tags render as deliberate chips", async ({ page }) => {
  await page.goto("/services/marketing-seo/technical-seo");
  const item = page.locator("details.ds-service-faq-item").first();
  await expect(item).toBeVisible();
  await item.locator("summary").click();
  await expect(item).toHaveAttribute("open", "");
  await expect(item.locator(".ds-service-faq-answer")).toBeVisible();
  const tag = page.locator(".hx-service-detail .hx-tags span").first();
  await expect(tag).toHaveCSS("border-top-style", "solid");
});

test("global navigation stays sticky and mobile drawer locks scrolling", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("header.hx-nav")).toHaveCSS("position", "sticky");
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  }
});

test("contact API rejects malformed payload before private backend forwarding", async ({ request }) => {
  const response = await request.post("/api/v1/contact", {
    data: { name: "Testing", unexpectedField: "should not be forwarded" },
  });
  expect(response.status()).toBe(400);
  const payload = await response.json();
  expect(payload.success).toBe(false);
});


test("footer Back to top stays on the current service page", async ({ page }) => {
  await page.goto("/services/marketing-seo/technical-seo");
  await page.locator("footer.hx-footer").scrollIntoViewIfNeeded();
  const urlBefore = page.url();
  await page.getByRole("button", { name: /back to top/i }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  expect(page.url()).toBe(urlBefore);
});


test("unknown routes use the same branded header, footer and real HTTP 404", async ({ page }) => {
  const response = await page.goto("/a-service-that-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.locator("header.hx-nav")).toHaveCount(1);
  await expect(page.locator("footer.hx-footer")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("That page");
  await expect(page.getByText("Digital Solutions")).toHaveCount(0);
  await expect(page.locator(".ds-not-found-page")).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  expect(overflow).toBe(false);
});

test("contact form accepts valid data and confirms success after the API responds", async ({ page }) => {
  await page.route("**/api/v1/contact", (route) => route.fulfill({
    status: 201,
    contentType: "application/json",
    body: JSON.stringify({ success: true, data: { message: "Request received" } }),
  }));
  await page.goto("/book-a-demo");
  await page.locator('input[name="name"]').fill("Sample Client");
  await page.locator('input[name="email"]').fill("client@example.com");
  await page.locator('input[name="phone"]').fill("3001234567");
  await page.locator('input[name="company"]').fill("Client Studio");
  await page.locator('select[name="service"]').selectOption("Web & Development");
  await page.locator('select[name="subService"]').selectOption("Custom Website Development");
  await page.locator('textarea[name="message"]').fill("Please review our website redesign proposal.");
  await page.getByRole("button", { name: /Send request/i }).click();
  await expect(page.getByRole("status")).toContainText("Request received");
  await expect(page.locator('input[name="name"]')).toHaveValue("");
});

test("retired software tools listing redirects to the contact page", async ({ page }) => {
  const response = await page.goto("/services/software-tools", { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);
  await expect.poll(() => new URL(page.url()).pathname).toBe("/book-a-demo");
  await expect(page.locator("header.hx-nav")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("project");
});


test("engineering pages, portfolio profiles and insights render", async ({ page }) => {
  test.setTimeout(90_000);
  for (const route of ["/about","/services","/portfolio","/portfolio/d-square-clinic","/portfolio/alooverse","/portfolio/teg-cleaning","/process","/technologies","/industries","/insights","/insights/planning-a-custom-software-project","/insights/what-makes-a-website-ready-for-launch"]) {
    const response=await page.goto(route,{waitUntil:"domcontentloaded"});
    expect.soft(response?.status(),route).toBe(200);
    await expect.soft(page.getByRole("heading",{level:1}),route).toBeVisible();
    expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),route).toBe(true);
  }
  await page.goto("/portfolio");
  await expect(page.getByRole("link",{name:/D Square Clinic/i})).toBeVisible();
  await expect(page.getByRole("link",{name:/Alooverse/i})).toBeVisible();
  await expect(page.getByRole("link",{name:/T.E.G Cleaning/i})).toBeVisible();
});
test("contact aliases route to the existing enquiry form",async({page})=>{
  for(const route of ["/contact","/request-a-quote"]){
    await page.goto(route);
    await expect(page).toHaveURL(/\/book-a-demo$/);
    await expect(page.locator('input[name="phone"]')).not.toHaveAttribute("required","");
    await expect(page.locator('select[name="budget"]')).toBeVisible();
    await expect(page.locator('select[name="timeline"]')).toBeVisible();
  }
});


test("approved brand artwork loads and share cards are declared", async ({page}) => {
  await page.goto("/");
  const logo=page.locator(".hx-nav .hx-brand img").first();
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("src",/\/assets\/brand\/web\/logo-horizontal-dark\.png$/);
  await expect.poll(()=>logo.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content",/\/assets\/brand\/web\/social-share-1200x630\.jpg$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content","summary_large_image");
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content",/\/assets\/brand\/web\/social-share-1200x630\.jpg$/);
  const icon=await page.request.get("/favicon.ico");
  expect(icon.ok()).toBe(true);
});


test("responsive navigation keeps service entries usable and country search distinguishes UK and US",async({page})=>{
 test.setTimeout(90_000);
 await page.goto("/");
 for(const width of [320,360,375,390,414,430,768,1024,1366,1920]){
   await page.setViewportSize({width,height:width<600?640:768});
   const toggle=page.getByRole("button",{name:"Open navigation"});
   if(await toggle.isVisible())await toggle.click();
   await page.getByRole("button",{name:"Services",exact:true}).click();
   const mega=page.locator("#hx-service-menu");
   await expect(mega.getByRole("link",{name:"Custom Website Development",exact:true})).toBeVisible();
   await expect(mega.getByRole("link",{name:"Design & Experience",exact:true})).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
   await page.keyboard.press("Escape");
 }
 await page.goto("/book-a-demo");
 await page.getByRole("button",{name:/Country code: United Kingdom/}).click();
 await page.getByRole("searchbox",{name:"Search countries"}).fill("United States");
 await page.getByRole("button",{name:"United States +1",exact:true}).click();
 await expect(page.getByRole("button",{name:/Country code: United States/})).toBeVisible();
});
test("guide filters and guided enquiry preserve entered details until provider response",async({page})=>{
 test.setTimeout(60_000);
 await page.goto("/guides");
 await page.getByLabel("Market",{exact:true}).selectOption("UK");
 await expect(page.locator(".hx-guide-row")).toHaveCount(12);
 await page.getByLabel("Market",{exact:true}).selectOption("US");
 await expect(page.locator(".hx-guide-row")).toHaveCount(12);
 await page.goto("/");
 await page.getByRole("button",{name:"Let’s talk"}).click();
 const panel=page.locator("#hx-enquiry-assistant");
 await panel.getByLabel("What would you like to build?").selectOption("Custom Website Development");
 await panel.getByRole("button",{name:"Continue"}).click();
 await panel.getByLabel("Tell us about the project").fill("A service company website.");
 await panel.getByRole("button",{name:"Continue"}).click();
 await panel.getByLabel("Name",{exact:true}).fill("Test Person");
 await panel.getByLabel("Email",{exact:true}).fill("test@example.com");
 await panel.getByLabel("Company",{exact:true}).fill("Example");
 await page.route("**/api/v1/contact",route=>route.fulfill({status:503,contentType:"application/json",body:JSON.stringify({success:false,error:{message:"Temporary outage"}})}));
 await panel.getByRole("button",{name:"Send project enquiry"}).click();
 await expect(panel.getByRole("alert")).toContainText("Temporary outage");
 await expect(panel.getByLabel("Name",{exact:true})).toHaveValue("Test Person");
});


test("published guides use a compact reading layout without review notices",async({page})=>{
  await page.goto("/guides");
  await expect(page.locator(".hx-guide-row")).toHaveCount(24);
  const href=await page.locator(".hx-guide-row").first().getAttribute("href");
  expect(href).toBeTruthy();
  await page.goto(href!);
  await expect(page.locator("main .hx-reading-content")).toBeVisible();
  await expect(page.locator("main .hx-reading-content")).toHaveCSS("background-color","rgb(255, 255, 255)");
  await expect(page.getByRole("navigation",{name:"In this guide"})).toBeVisible();
  await expect(page.locator("main .hx-subcta")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/needs review|needs verification|pending approval|unverified content|draft content|coming soon/i);
  for(const width of [320,390,768,1366]){
    await page.setViewportSize({width,height:width<600?680:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
  }
});


test("all canonical sitemap pages fit narrow and tablet layouts",async({page,browserName},testInfo)=>{
 test.skip(browserName!=="chromium"||testInfo.project.name!=="desktop-chromium","Dedicated viewport matrix runs once");
 test.setTimeout(240000);
 const response=await page.request.get("/sitemap.xml");expect(response.ok()).toBeTruthy();const xml=await response.text();const paths=[...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>new URL(match[1]).pathname))];expect(paths.length).toBeGreaterThan(35);
 const widths=[320,390,768,1024];
 for(const path of paths){await page.setViewportSize({width:390,height:844});const result=await page.goto(path,{waitUntil:"domcontentloaded"});expect.soft(result?.status(),path).toBe(200);await expect.soft(page.locator("h1").first(),path).toBeVisible();for(const width of widths){await page.setViewportSize({width,height:width===320?568:width===390?844:900});const state=await page.evaluate(()=>{const h=document.querySelector("h1")!;const r=h.getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>window.innerWidth+2,headingFits:r.left>=-2&&r.right<=window.innerWidth+2,headingVisible:r.height>0};});expect.soft(state.overflow,path+" at "+width).toBe(false);expect.soft(state.headingFits,path+" heading at "+width).toBe(true);expect.soft(state.headingVisible,path+" visibility at "+width).toBe(true);}}
});

test("capture representative mobile and desktop layouts for visual review",async({page,browserName},testInfo)=>{
 test.skip(browserName!=="chromium"||testInfo.project.name!=="desktop-chromium","Capture one browser");test.setTimeout(120000);
 for(const [label,path] of [["home","/"],["service","/services/development/custom-website-development"],["portfolio","/portfolio"],["guide","/guides/london-trades-website-quote-system"],["contact","/book-a-demo"]]){for(const width of [390,1440]){await page.setViewportSize({width,height:width===390?844:900});await page.goto(path,{waitUntil:"domcontentloaded"});await page.locator("h1").first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:testInfo.outputPath("responsive-"+label+"-"+width+".png"),animations:"disabled",fullPage:false});}}
});

 test("buyer-problem guide opens the quote with correct service and market",async({page})=>{await page.goto("/guides/cleaning-company-online-quote-calculator");await expect(page.getByRole("heading",{name:"Can a cleaning website calculate a reliable quote?"})).toBeVisible();await page.getByRole("link",{name:"Request a project quote",exact:true}).first().click();await expect(page).toHaveURL(/from=cleaning-company-online-quote-calculator/);await expect(page.locator('select[name="service"]')).toHaveValue("Web & Development");await expect(page.locator('select[name="subService"]')).toHaveValue("Custom Website Development");await expect(page.locator('select[name="currency"]')).toHaveValue("GBP");});


test("US guide quote keeps service and currency aligned even with conflicting query parameters", async ({ page }) => {
  await page.goto("/guides/connect-website-orders-to-quickbooks-without-duplicates");
  await page.getByRole("link", { name: "Request a project quote", exact: true }).first().click();
  await expect(page.locator('select[name="subService"]')).toHaveValue("API & Systems Integration");
  await expect(page.locator('select[name="currency"]')).toHaveValue("USD");
  await expect(page.locator(".hx-quote-context a")).toHaveAttribute("href", "/guides/connect-website-orders-to-quickbooks-without-duplicates");
  await page.goto("/book-a-demo?service=development&focus=Custom%20Website%20Development&from=connect-website-orders-to-quickbooks-without-duplicates");
  await expect(page.locator('select[name="subService"]')).toHaveValue("API & Systems Integration");
  await expect(page.locator('select[name="currency"]')).toHaveValue("USD");
  await page.goto("/book-a-demo?service=development&focus=Custom%20Website%20Development&from=nonexistent-guide");
  await expect(page.locator('select[name="subService"]')).toHaveValue("Custom Website Development");
  await expect(page.locator(".hx-quote-context")).toHaveCount(0);
});

test("guide enquiry submits bounded structured context and retains it on a failed request",async({page})=>{
 await page.goto("/book-a-demo?from=connect-website-orders-to-quickbooks-without-duplicates");
 await page.locator('input[name="name"]').fill("Test Person");
 await page.locator('input[name="email"]').fill("test@example.com");
 await page.locator('input[name="company"]').fill("Example");
 await page.locator('textarea[name="message"]').fill("Reconcile orders");
 await page.locator('select[name="budget"]').selectOption("1,000–5,000");
 await page.locator('select[name="timeline"]').selectOption("Flexible");
 await page.route("**/api/v1/contact",async route=>{
  const body=route.request().postDataJSON();
  expect(body.message).toBe("Reconcile orders");
  expect(body.context).toEqual({channel:"quote",guide:"connect-website-orders-to-quickbooks-without-duplicates",guideMarket:"US",country:"US",currency:"USD",budget:"1,000–5,000",timeline:"Flexible"});
  await route.fulfill({status:503,contentType:"application/json",body:JSON.stringify({success:false,error:{message:"Temporary outage"}})});
 });
 await page.getByRole("button",{name:/send request/i}).click();
 await expect(page.locator(".ds-booking-form").getByRole("alert")).toContainText("Temporary outage");
 await expect(page.locator('textarea[name="message"]')).toHaveValue("Reconcile orders");
 await expect(page.locator('select[name="budget"]')).toHaveValue("1,000–5,000");
});
