import {expect,test} from "@playwright/test";
test("owner edits content, publishes a private draft, archives it and revokes the session",async({page})=>{
const password=process.env.ADMIN_PASSWORD;if(!password)throw Error("CI administrator password unavailable");
test.setTimeout(90000);
await page.goto("/admin/services");await expect(page).toHaveURL(/\/admin\/login/);
await page.getByLabel("Password",{exact:true}).fill(password);await page.getByRole("button",{name:"Sign in"}).click();await expect(page).toHaveURL(/\/admin$/);
const nav=page.getByRole("navigation",{name:"Administration",exact:true});const baseline=await nav.locator("a").allTextContents();expect(baseline.length).toBeGreaterThan(12);
for(const route of ["/admin/enquiries","/admin/audit","/admin/accounts","/admin/guides","/admin/content?kind=project","/admin/media","/admin/seo"]){
await page.goto(route);expect(await nav.locator("a").allTextContents()).toEqual(baseline);await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);expect(await page.locator("h1").evaluate(el=>getComputedStyle(el).fontFamily)).toMatch(/Manrope/i);}
await page.setViewportSize({width:390,height:844});await page.goto("/admin/enquiries");expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);await page.setViewportSize({width:1440,height:900});
await page.goto("/admin/content?kind=faq");
await page.locator('input[name="slug"]').fill("cms-browser-test");await page.locator('input[name="question"]').fill("CMS browser integration question");await page.locator('textarea[name="answer"]').fill("This answer is only used in an isolated CI database.");
await page.getByRole("button",{name:"Save draft"}).click();await expect(page.getByRole("status")).toContainText("Content updated");
await page.goto("/admin/preview/faq/cms-browser-test");await expect(page.getByRole("heading",{name:"CMS browser integration question"})).toBeVisible();await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content",/noindex/);await page.goto("/");await expect(page.getByText("CMS browser integration question",{exact:true})).toHaveCount(0);
await page.goto("/admin/content?kind=faq&slug=cms-browser-test");await page.getByRole("button",{name:"Publish saved draft"}).click();await expect(page.getByRole("status")).toContainText("Content updated");
await page.goto("/");await expect(page.getByText("CMS browser integration question",{exact:true})).toBeVisible();
await page.goto("/admin/content?kind=faq&slug=cms-browser-test");await page.getByRole("button",{name:"Archive entry"}).click();await expect(page.getByRole("status")).toContainText("Content updated");await page.goto("/");await expect(page.getByText("CMS browser integration question",{exact:true})).toHaveCount(0);
await page.goto("/admin/pages?group=about");const form=page.locator('form').filter({has:page.locator('input[name="field"][value="title"]')});await form.locator('textarea[name="value"]').fill("CMS integration about heading");await form.getByRole("button",{name:"Save field"}).click();await expect(page.getByRole("status")).toContainText("Page copy saved");await page.goto("/about");await expect(page.getByRole("heading",{level:1})).toHaveText("CMS integration about heading");
await page.goto("/admin/redirects");await page.locator('input[name="source"]').first().fill("/cms-browser-retired");await page.locator('select[name="destination"]').first().selectOption("/about");await page.getByRole("button",{name:"Save redirects"}).click();await expect(page.getByRole("status")).toContainText("Redirect rules saved");await page.goto("/cms-browser-retired");await expect(page).toHaveURL(/\/about$/);
await page.goto("/admin/redirects");await page.getByRole("button",{name:"Sign out"}).click();await expect(page).toHaveURL(/\/admin\/login/);await page.goto("/admin/content");await expect(page).toHaveURL(/\/admin\/login/);await page.goto("/admin/preview/faq/cms-browser-test");await expect(page).toHaveURL(/\/admin\/login/);
});
