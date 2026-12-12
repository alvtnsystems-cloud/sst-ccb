import fs from "node:fs";
import { createHash } from "node:crypto";
const read = (path) => fs.readFileSync("dist/" + path, "utf8");
const data = (path) =>
  "data:image/" +
  (path.endsWith("svg") ? "svg+xml" : "png") +
  ";base64," +
  fs.readFileSync("dist/" + path).toString("base64");
const asset = (ext) =>
  read("assets/" + fs.readdirSync("dist/assets").find((f) => f.endsWith(ext)));
const js = asset(".js")
  .replaceAll("./logo.svg", data("logo.svg"))
  .replaceAll("</script", "<\\/script");
const hash = createHash("sha256").update(js).digest("base64");
const css = asset(".css").replaceAll("../paisagem.svg", data("paisagem.svg"));
const html = read("index.html")
  .replace(
    /<link rel="manifest"[\s\S]+?<\/head>/,
    () => "<style>" + css + "</style></head>",
  )
  .replace(
    "default-src 'self';",
    "default-src 'none'; img-src data:; script-src 'sha256-" + hash + "';",
  )
  .replace("connect-src 'self'", "connect-src 'none'")
  .replace("</body>", () => '<script type="module">' + js + "</script></body>");
fs.writeFileSync("SSMA-CCB.html", html);
