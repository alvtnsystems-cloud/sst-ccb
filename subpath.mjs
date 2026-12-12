import { launch } from "./browser.mjs";
import assert from "node:assert/strict";
const b = await launch(),
  p = await b.newPage();
try {
  const base = "http://127.0.0.1:4268/sst-ccb/";
  await p.goto(base);
  await p.waitForSelector(".welcome", { timeout: 5000 });
  assert.equal(
    await p.evaluate(async () => (await navigator.serviceWorker.ready).scope),
    base,
  );
  await p.context().setOffline(true);
  await p.reload();
  await p.waitForSelector(".welcome", { timeout: 5000 });
  assert.ok(
    await p.evaluate(
      () => document.querySelector(".brand img").naturalWidth > 0,
    ),
  );
  console.log("PWA em /sst-ccb/ offline OK");
} finally {
  await b.close();
}
