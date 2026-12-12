import {expect,test} from "@playwright/test";
test("spreadsheet tool generates a downloadable brief and prefills the existing quote",async({page})=>{
 await page.goto("/tools/spreadsheet-replacement-assessment");
 await expect(page.getByRole("heading",{level:1})).toHaveText("Spreadsheet replacement assessment");
 const answers={team:"large",data:"complex",approvals:"audit",access:"external",integration:"sync"};
 for(const [name,value] of Object.entries(answers))await page.locator('select[name="'+name+'"]').selectOption(value);
 await page.getByRole("button",{name:"Generate my project brief"}).click();
 await expect(page.getByRole("heading",{name:"Evaluate a custom application or a specialist product"})).toBeVisible();
 await expect(page.getByText("Verify that a restricted account cannot view or change another user's records.")).toBeVisible();
 const download=page.waitForEvent("download");
 await page.getByRole("button",{name:"Download brief (.txt)"}).click();
 expect((await download).suggestedFilename()).toBe("havocx-spreadsheet-project-brief.txt");
 await page.getByRole("link",{name:"Discuss this project",exact:true}).click();
 await expect(page.locator('select[name="subService"]')).toHaveValue("Custom Software Development");
 await expect(page.locator('textarea[name="message"]')).toHaveValue(/Spreadsheet replacement assessment/);
 await page.goto("/book-a-demo?from=replace-excel-spreadsheets-with-business-software&assessment=spreadsheet&team=invalid");
 await expect(page.locator('textarea[name="message"]')).toHaveValue("");
});
