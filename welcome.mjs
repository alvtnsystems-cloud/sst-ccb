import assert from "node:assert/strict";
import { launch } from "./browser.mjs";
import { fresh } from "./model.ts";
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
page.setDefaultTimeout(5000);
const welcome = page.locator(".welcome");
async function storage(action) {
  return page.evaluate(async (action) => {
    const db = await new Promise((resolve) => {
      const req = indexedDB.open("ccb-ssma");
      req.onsuccess = () => resolve(req.result);
    });
    const tx = db.transaction(["files", "meta"], "readwrite");
    const files = tx.objectStore("files"),
      meta = tx.objectStore("meta");
    const request = files.count();
    if (action === "legacy") {
      const get = meta.get("last");
      get.onsuccess = () => meta.put({ key: "last", value: get.result.value });
    }
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = reject;
    });
    db.close();
    return request.result;
  }, action);
}
try {
  await page.goto("http://127.0.0.1:4273/");
  await welcome.waitFor();
  assert.equal(await storage(), 0);
  await page.getByText("Explorar demonstração").click();
  await page.locator(".hero").waitFor();
  await page.reload();
  await page.locator(".hero").waitFor();
  assert.equal(await storage("legacy"), 1);
  await page.reload();
  await welcome.waitFor();
  assert.equal(await storage(), 1);
  await page.getByText("Explorar demonstração").click();
  await page.locator(".hero").waitFor();
  assert.equal(await storage(), 1);
  await page.locator(".common").click();
  await page.getByText("Tela de boas-vindas").click();
  const upload = async (text) =>
    page
      .locator(".welcome input[type=file]")
      .setInputFiles({
        name: "teste.ssma",
        mimeType: "application/json",
        buffer: Buffer.from(text),
      });
  await upload("{}");
  await page.getByRole("alert").waitFor();
  assert.equal(await storage(), 1);
  await upload(JSON.stringify(fresh("Base importada")));
  await page.locator("dialog .primary").click();
  await page.locator(".hero").waitFor();
  await page.reload();
  await page.getByText("Base importada").waitFor();
  assert.equal(await storage(), 2);
  console.log("Boas-vindas, demonstração opcional, legado e restauração OK");
} finally {
  await browser.close();
}
