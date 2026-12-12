import { cpSync, writeFileSync, rmSync } from "node:fs";
// docs is reserved for the GitHub Pages output.
rmSync("docs", { recursive: true, force: true });
cpSync("dist", "docs", { recursive: true });
writeFileSync("docs/.nojekyll", "");
