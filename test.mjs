import test from "node:test";
import assert from "node:assert/strict";
import {
  validate,
  whatsappUrl,
  demo,
  fresh,
  overview,
  append,
  csv,
  register,
  deadline,
  day,
  expires,
} from "./model.ts";
test("base sem regras ou prazos presumidos", () => {
  const b = fresh("Teste");
  assert.ok(b.jobs.every((j) => !j.validated));
  assert.ok(b.courses.every((c) => !c.months));
});
test("backup completo e migração", () => {
  const b = demo();
  assert.deepEqual(validate(JSON.parse(JSON.stringify(b))), b);
  const { aso, demo: _, ...legacy } = b;
  legacy.courses = legacy.courses.filter((c) => c.id !== aso);
  legacy.records = legacy.records.filter((r) => r.course !== aso);
  legacy.jobs.forEach(
    (j) => (j.requires = j.requires.filter((c) => c !== aso)),
  );
  for (const v of [1, 2]) {
    const next = validate({
      ...legacy,
      version: v,
      ...(v === 2 ? { demo: false } : {}),
    });
    assert.equal(next.version, 4);
    assert.deepEqual(next.records, legacy.records);
  }
});
test("rejeição de versão futura, dados extras, datas e vínculos", () => {
  for (const f of [
    (b) => (b.version = 5),
    (b) => (b.people[0].cpf = ""),
    (b) => (b.people[0].id = b.id),
    (b) => (b.records[0].date = "2025-02-29"),
    (b) => (b.records[0].date = day(1)),
    (b) => (b.jobs[0].requires = [b.id]),
    (b) => b.people[0].activities.push(b.people[0].activities[0]),
    (b) => (b.records[0].due = "1900-01-01"),
  ]) {
    const b = demo();
    f(b);
    assert.throws(() => validate(b));
  }
});
test("CSV roundtrip, fórmula, duplicata e erro atômico", () => {
  const b = append(fresh("Teste"), "nome;ativo\nFictícia;sim\nOutra;não");
  assert.equal(csv(append(fresh("Dois"), csv(b))), csv(b));
  for (const s of [
    "nome\nTeste\n=10",
    "nome\nFicticia",
    "nome;ativo\nAna;?",
    "nome;cpf\nA;B",
  ])
    assert.throws(() => append(b, s));
  assert.equal(b.people.length, 2);
});
test("limite de mês e ano bissexto", () => {
  assert.equal(expires("2024-01-31", 1), "2024-02-29");
  assert.equal(expires("2024-02-29", 12), "2025-02-28");
});
test("requisito sem validação não cobra ASOv", () => {
  const b = append(fresh("Teste"), "nome\nPessoa");
  b.jobs[0].requires = [b.aso];
  b.people[0].activities = [b.jobs[0].id];
  assert.equal(overview(b)[0].tracked.length, 0);
  b.jobs[0].validated = true;
  assert.equal(overview(b)[0].status, "Com pendências");
});
test("renovação mantém histórico e usa última emissão", () => {
  const b = demo(),
    p = b.people[0];
  const next = register(b, [p.id], {
    course: b.aso,
    date: day(),
    due: day(30),
    months: 0,
    event: null,
    verified: true,
    ref: "",
  });
  assert.equal(next.records.length, b.records.length + 1);
  const item = overview(next)[0].docs.find((t) => t.c.id === b.aso);
  assert.equal(item.status, "A vencer");
  assert.equal(item.due, day(30));
  assert.equal(deadline({ date: "2024-01-31", months: 1 }), "2024-02-29");
});
test("lote atômico bloqueia duplicidade", () => {
  const b = demo(),
    snap = structuredClone(b),
    r = b.records[0];
  assert.throws(() => register(b, [b.people[1].id, r.person], r));
  assert.deepEqual(b, snap);
});
test("sem prazo não equivale a regular", () => {
  const b = demo();
  const r = b.records[0];
  r.due = "";
  r.verified = true;
  assert.equal(
    overview(b)[0].docs.find((t) => t.c.id === r.course).status,
    "Sem prazo",
  );
});
test("migra v3 sem duplicar NR-6 ou NR12 e preserva vínculos", () => {
  const old = demo();
  old.version = 3;
  old.courses = old.courses.filter((c) => !/^NR (06|12)/.test(c.name));
  const b = validate(old);
  assert.deepEqual(b.records, old.records);
  assert.deepEqual(b.jobs, old.jobs);
  assert.deepEqual(
    b.courses.slice(-2).map((c) => [c.name.slice(0, 5), c.months]),
    [
      ["NR 06", 0],
      ["NR 12", 0],
    ],
  );
  b.version = 3;
  b.courses.at(-2).name = "NR-6";
  b.courses.at(-1).name = "NR12";
  assert.deepEqual(validate(b).courses, b.courses);
});
test("contatos são opcionais, protegidos no CSV e preservados no backup", () => {
  const b = append(fresh("Comum"), "nome\nExemplo");
  const p = b.people[0];
  p.phone = "(11) 90000-0000";
  p.emergencyName = "Exemplo Emergência";
  p.emergencyPhone = "+55 11 3000-0000";
  assert.deepEqual(validate(JSON.parse(JSON.stringify(b))), b);
  assert.doesNotMatch(csv(b), /0000|Emergência/);
  for (const tel of [
    "1234",
    "(11) 3000-0000;9",
    "123.456.789-00",
    "javascript:0",
  ]) {
    p.emergencyPhone = tel;
    assert.throws(() => validate(b));
  }
  delete p.emergencyPhone;
  assert.throws(() => validate(b));
});

test("WhatsApp usa apenas dígitos e um único código de país", () => {
  for (const n of ["(11) 90000-0000", "+55 (11) 90000-0000", "5511900000000"])
    assert.equal(whatsappUrl(n), "https://wa.me/5511900000000");
  assert.equal(whatsappUrl("55 3000-0000"), "https://wa.me/555530000000");
  assert.throws(() => whatsappUrl("11900000000?text=teste"));
});
