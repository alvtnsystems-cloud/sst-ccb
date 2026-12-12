import Dexie, { type Table } from "dexie";
import { type Base, validate, check, uid } from "./model.ts";
export type Doc = { key: string; rev: number; updated: number; b: Base };
const db = new Dexie("ccb-ssma");
db.version(1).stores({ files: "key,updated", meta: "key" });
const files: Table<Doc, string> = db.table("files"),
  meta = db.table("meta");
export const list = () => files.orderBy("updated").reverse().toArray();
export function save(b: Base, prev?: Doc) {
  const data = validate(b);
  check(
    new Blob([JSON.stringify(data, null, 2)]).size <= 32 * 1024 * 1024,
    "A base ultrapassa o limite de 32 MiB. Reduza a importação.",
  );
  return db.transaction("rw", files, meta, async () => {
    const key = prev?.key || uid();
    if (prev)
      check(
        (await files.get(key))?.rev === prev.rev,
        "Outra aba alterou esta base. Exporte sua edição como cópia antes de recarregar.",
      );
    const doc = {
      key,
      b: data,
      rev: (prev?.rev || 0) + 1,
      updated: Date.now(),
    };
    await files.put(doc);
    await meta.put({ key: "last", value: key, selected: true });
    return doc;
  });
}
export async function openDoc(key: string) {
  const doc = await files.get(key);
  check(doc, "Base indisponível.");
  doc.b = validate(doc.b);
  await meta.put({ key: "last", value: key, selected: true });
  return doc;
}
export async function start() {
  const last = await meta.get("last");
  if (!last) return null;
  const doc = await files.get(last.value);
  if (!doc) return null;
  // Older versions created the first demo automatically. Only prompt for
  // an untouched, lone example. Never remove or rewrite existing records.
  if (
    !last.selected &&
    doc.b.demo &&
    doc.rev === 1 &&
    (await files.count()) === 1
  )
    return null;
  return { ...doc, b: validate(doc.b) };
}
export async function remove(d: Doc) {
  await db.transaction("rw", files, meta, async () => {
    check(
      (await meta.get("last")).value !== d.key &&
        (await files.get(d.key))?.rev === d.rev,
      "Base em uso ou modificada.",
    );
    await files.delete(d.key);
  });
}
export function download(
  b: Base,
  content = JSON.stringify(b, null, 2),
  ext = "ssma",
) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], {
      type: ext === "csv" ? "text/csv;charset=utf-8" : "application/json",
    }),
  );
  a.download =
    "SSMA-" + new Date().toISOString().replace(/[:.]/g, "-") + "." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
