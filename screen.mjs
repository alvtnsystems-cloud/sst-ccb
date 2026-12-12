import { launch } from "./browser.mjs";
const b = await launch(),
  p = await b.newPage();
p.on("pageerror", console.error);
await p.goto("http://127.0.0.1:4273");
await p.waitForSelector(".welcome", { timeout: 4000 });
for (const width of [1366, 390, 320, 768]) {
  await p.setViewportSize({ width, height: 900 });
  await p.screenshot({ path: "/tmp/s" + width + ".png" });
  console.log(width, await p.evaluate(() => document.body.scrollWidth));
}
await b.close();
