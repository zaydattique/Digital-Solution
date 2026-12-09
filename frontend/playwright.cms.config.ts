import {defineConfig,devices} from "@playwright/test";
export default defineConfig({testDir:"./tests/cms-browser",workers:1,timeout:90000,expect:{timeout:12000},reporter:"github",use:{...devices["Desktop Chrome"],baseURL:"http://127.0.0.1:39480",trace:"off"},webServer:{command:"npm run start -- --port 39480",url:"http://127.0.0.1:39480/",timeout:120000,reuseExistingServer:false}});
