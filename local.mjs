import { launch } from "./browser.mjs";
import { pathToFileURL } from "node:url";
const b = await launch(),
  p = await b.newPage();
p.on("pageerror", console.error);
p.on("console", (m) => console.log(m.text().slice(0, 160)));
await p.goto(pathToFileURL("SSMA-CCB.html").href);
await p.waitForSelector(".welcome", { timeout: 3500 });
await p.getByText("Criar nova base").click();
await p.locator("dialog input").fill("Exemplo local");
await p.locator("form .primary").click();
await p.getByText("Exemplo local").waitFor();
await p.reload();
await p.getByText("Exemplo local").waitFor();
console.log("HTML portátil OK");
await b.close();
