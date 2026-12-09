import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(path.join(root,file),"utf8");
test("one Manrope Google font powers the agency without additional Google font imports", async () => {
  const layout = await read("app/layout.tsx");
  assert.match(layout,/import \{ Manrope \} from "next\/font\/google"/);
  assert.doesNotMatch(layout,/Nunito_Sans|Translucent_Sans/);
  assert.match(layout,/home\/styles\/home\.css/);
  assert.doesNotMatch(layout,/editorial\.css/);
});
test("reconstructed homepage preserves working inquiry path and CMS hero media", async () => {
  const home = await read("src/features/home/components/HomePage.tsx");
  assert.match(home,/home\.heroVideoUrl/);
  assert.match(home,/home\.heroImageUrl/);
  assert.match(home,/getServiceItemHref/);
  assert.match(home,/href="\/book-a-demo"/);
  assert.match(home,/ProjectGallery/);
  assert.match(await read("src/features/content/collections.ts"),/getProjects/);
  assert.doesNotMatch(home,/Digital Solutions|Nunito_Sans/);
});
test("editorial service hubs preserve all service detail routes and inquiry context", async () => {
  const hub=await read("src/features/services/components/ServiceHubView.tsx");
  assert.match(hub,/services\.map/);
  assert.match(hub,/book-a-demo\?service=/);
  assert.match(hub,/hx-capability/);
});
test("admin editable hero video, legal content and projects have server contracts", async()=>{
  const [defaults,admin,legal] = await Promise.all([read("src/lib/site.ts"),read("app/admin/page.tsx"),read("src/features/legal/components/LegalPage.tsx")]);
  for(const key of ["home.heroVideoUrl","legal.privacyBody","legal.termsBody"]){
    assert.ok(defaults.includes(key),key);
    assert.ok(admin.includes(key),key);
  }
  assert.match(admin,/Portfolio &amp; case studies/);
  assert.match(legal,/legal\.privacyBody/);
  assert.match(legal,/legal\.termsBody/);
});

test("homepage requires approved project data and removes abstract glow artwork", async () => {
  const home = await read("src/features/home/components/HomePage.tsx");
  assert.match(home, /Built to work\. Engineered to last\./);
  assert.match(await read("src/features/projects/data.ts"), /approved/);
  assert.doesNotMatch(home, /D Square Clinic|Alooverse|T\.E\.G Cleaning|hx-orbit|hx-cta-glow/);
});

test("FormSubmit remains configurable and rejected responses never count as success", async()=>{
  const client=await read("src/lib/api/contact.ts");
  const page=await read("app/book-a-demo/page.tsx");
  assert.match(page,/resolveFormSubmitRecipient/);
  assert.match(await read("src/lib/formSubmit.ts"),/FORMSUBMIT_RECIPIENT/);
  assert.match(client,/formsubmit\.co\/ajax/);
  assert.match(client,/result\.success !== "true"/);
  assert.match(client,/fetch\("\/api\/v1\/contact"/);
});


test("approved logo, favicon and social artwork are present and connected to metadata", async () => {
  const [assets, layout, seo, brand, admin] = await Promise.all([read("src/components/brand/assets.ts"),read("app/layout.tsx"),read("src/lib/seo.ts"),read("src/components/brand/Brand.tsx"),read("app/admin/page.tsx")]);
  for (const file of ["logo/HavocX_Monogram_Square.png","logo/HavocX_Logo_Horizontal.png","web/logo-horizontal-dark.png","web/logo-horizontal-light.png","web/social-share-1200x630.jpg","favicon/favicon.ico","favicon/apple-touch-icon.png","covers/X_Header_1500x500.png","covers/Facebook_Cover_1702x630.png","covers/LinkedIn_Company_Cover_1512x256.png","covers/Instagram_Pinned_Post_1080x1350.png","covers/WhatsApp_Business_Cover_1211x681.png"]) {
    const bytes=await readFile(path.join(root,"public/assets/brand",file));
    assert.ok(bytes.length>0,file);
    assert.ok(assets.includes(file),file);
  }
  assert.match(brand,/brandAssets\.logoDark/);
  assert.match(layout,/brandIcons/);
  assert.match(layout,/summary_large_image/);
  assert.match(seo,/images: \[shareImage\]/);
  assert.match(admin,/brandPackFiles\.map/);
});
