import { launch } from "./browser.mjs";
import fs from "node:fs";
const b = await launch(),
  p = await b.newPage();
for (const n of [192, 512]) {
  await p.setViewportSize({ width: n, height: n });
  await p.setContent(
    "<style>body{margin:0}svg{width:100%;height:100%}</style>" +
      fs.readFileSync("public/logo.svg"),
  );
  await p.screenshot({ path: "public/" + n + ".png", omitBackground: true });
}
await b.close();
