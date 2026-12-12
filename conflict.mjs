import { launch } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const b = await launch(),
  c = await b.newContext({ viewport: { width: 1280, height: 800 } });
c.setDefaultTimeout(5000);
const url = "http://127.0.0.1:4273/";
try {
  const a = await c.newPage(),
    d = await c.newPage();
  for (const [p, name] of [
    [a, "Primeira edição"],
    [d, "Segunda edição"],
  ]) {
    await p.goto(url);
    if (p === a) await p.getByText("Explorar demonstração").click();
    await p.locator("aside").getByText("Voluntários").click();
    await p.getByText("Novo voluntário").click();
    await p.locator("dialog input").first().fill(name);
  }
  await a.locator("form .primary").click();
  await a.locator("main").getByText("Primeira edição").waitFor();
  await d.locator("form .primary").click();
  await d.getByText(/Outra aba/).waitFor();
  const dl = d.waitForEvent("download");
  await d.getByText(/Baixar cópia/).click();
  assert.equal(
    JSON.parse(await fs.readFile(await (await dl).path(), "utf8")).people.at(-1)
      .name,
    "Segunda edição",
  );
  await a.reload();
  await a.locator("aside").getByText("Voluntários").click();
  await a.locator("main").getByText("Primeira edição").waitFor();
  assert.equal(await a.getByText("Segunda edição").count(), 0);
  console.log("conflito em duas abas e recuperação da edição OK");
} finally {
  await b.close();
}
