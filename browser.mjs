import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";
export const launch = async () =>
  pw.launch({
    args: chromium.args,
    executablePath: await chromium.executablePath(),
  });
