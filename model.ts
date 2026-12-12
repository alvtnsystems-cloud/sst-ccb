import { z } from "zod";
import Papa from "papaparse";
export const uid = () => crypto.randomUUID();
export function day(delta = 0) {
  const d = new Date();
  d.setDate(d.getDate() + delta);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function expires(date: string, months: number) {
  const d = new Date(date + "T12:00Z"),
    n = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months + 1, 0);
  d.setUTCDate(Math.min(n, d.getUTCDate()));
  return d.toISOString().slice(0, 10);
}
const id = z.uuid(),
  ids = z.array(id).refine((a) => new Set(a).size === a.length),
  safe = z
    .string()
    .max(100)
    .regex(/^[^\p{Cc}\p{Cf}]*$/u)
    .refine((s) => s === s.trim() && !/^(?:[=+@-])|(?:\d[ .-]*){11}/.test(s)),
  name = safe.refine((s) => s.length > 0),
  date = z.iso
    .date()
    .min(10)
    .refine((d) => d >= "1900-01-01" && d < "9900-01-01"),
  months = z.number().int().min(0).max(600);
const addedCourses = [
  {
    name: "NR 06 · Equipamento de proteção individual",
    pattern: /\bnr[\s.\-–]*0?6\b/,
  },
  { name: "NR 12 · Máquinas e equipamentos", pattern: /\bnr[\s.\-–]*12\b/ },
];

export function validPhone(value: string) {
  return /^(?:\+?55 ?)?(?:\([1-9]\d\)|[1-9]\d) ?\d{4,5}[- ]?\d{4}$/.test(value);
}
function internationalDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length > 11 ? digits : "55" + digits;
}
export function dialNumber(value: string) {
  return "tel:+" + internationalDigits(value);
}
export function whatsappUrl(value: string) {
  check(validPhone(value), "Telefone inválido.");
  return "https://wa.me/" + internationalDigits(value);
}
const phone = z.string().max(24).refine(validPhone);
const schema = z.strictObject({
  version: z.literal(4),
  aso: id,
  id,
  name,
  demo: z.boolean(),
  people: z.array(
    z.strictObject({
      id,
      name,
      active: z.boolean(),
      activities: ids,
      phone: phone.optional(),
      emergencyName: name.optional(),
      emergencyPhone: phone.optional(),
    }),
  ),
  courses: z.array(z.strictObject({ id, name, months })),
  jobs: z.array(
    z.strictObject({ id, name, requires: ids, validated: z.boolean() }),
  ),
  events: z.array(
    z.strictObject({
      id,
      name,
      date,
      time: z.iso.time({ precision: -1 }),
      course: id,
      members: ids,
      present: ids,
    }),
  ),
  records: z.array(
    z.strictObject({
      id,
      person: id,
      course: id,
      date,
      months,
      ref: safe,
      verified: z.boolean(),
      event: id.nullable(),
      due: z.union([date, z.literal("")]).optional(),
    }),
  ),
});
export type Base = z.infer<typeof schema>;
export type Person = Base["people"][number];
export const norm = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export function check(
  ok: unknown,
  msg = "Referência inválida ou duplicada.",
): asserts ok {
  if (!ok) throw Error(msg);
}
export function validate(raw: any): Base {
  if (raw?.version === 1 && raw.demo === undefined)
    raw = { ...raw, version: 2, demo: false };
  if (
    raw?.version === 2 &&
    Array.isArray(raw.courses) &&
    raw.aso === undefined
  ) {
    const courses = [...raw.courses];
    let a = courses.find(
      (c) => typeof c?.name === "string" && norm(c.name) === "asov",
    );
    if (!a) {
      a = { id: uid(), name: "ASOv", months: 0 };
      courses.push(a);
    }
    raw = { ...raw, version: 3, courses, aso: a.id };
  }
  if (raw?.version === 3 && Array.isArray(raw.courses)) {
    const courses = [...raw.courses];
    for (const item of addedCourses) {
      if (
        !courses.some(
          (c) => typeof c?.name === "string" && item.pattern.test(norm(c.name)),
        )
      )
        courses.push({ id: uid(), name: item.name, months: 0 });
    }
    raw = { ...raw, version: 4, courses };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    throw Error(
      "Formato ou valor inválido em " +
        parsed.error.issues[0].path.join(".") +
        ". Confira versão, datas, espaços, caracteres e campos obrigatórios. Não use CPF.",
    );
  const b = parsed.data,
    all = new Set([b.id]);
  for (const rows of [b.people, b.courses, b.jobs, b.events, b.records])
    for (const v of rows) {
      check(!all.has(v.id));
      all.add(v.id);
    }
  for (const rows of [b.courses, b.jobs])
    check(
      new Set(rows.map((v) => norm(v.name))).size === rows.length,
      "Nome já cadastrado.",
    );
  const course = new Set(b.courses.map((c) => c.id)),
    job = new Set(b.jobs.map((c) => c.id)),
    person = new Set(b.people.map((c) => c.id));
  check(
    b.courses.some((c) => c.id === b.aso && norm(c.name) === "asov"),
    "Tipo ASOv ausente.",
  );
  for (const p of b.people) {
    check(p.activities.every((k) => job.has(k)));
    check(
      !p.emergencyName || p.emergencyPhone,
      "Contato de emergência sem telefone.",
    );
  }
  for (const j of b.jobs) check(j.requires.every((k) => course.has(k)));
  const events = new Map(b.events.map((e) => [e.id, e])),
    done = new Set(),
    today = day();
  for (const e of b.events)
    check(
      course.has(e.course) &&
        e.members.every((k) => person.has(k)) &&
        e.present.every((k) => e.members.includes(k)) &&
        (!e.present.length || e.date <= today),
      "Confira turma, data e participantes.",
    );
  for (const r of b.records) {
    check(
      course.has(r.course) &&
        person.has(r.person) &&
        r.date <= today &&
        (!r.due || r.due >= r.date),
      "Confira pessoa, documento e datas. O vencimento deve ser igual ou posterior à emissão.",
    );
    if (r.event) {
      const e = events.get(r.event),
        key = r.event + r.person;
      check(
        e &&
          e.course === r.course &&
          e.date === r.date &&
          e.present.includes(r.person) &&
          !done.has(key),
        "Conclusão duplicada ou incompatível com a turma.",
      );
      done.add(key);
    }
  }
  return b;
}
export function fresh(name: string): Base {
  const aso = uid();
  return {
    aso,
    name,
    id: uid(),
    version: 4,
    demo: false,
    people: [],
    events: [],
    records: [],
    jobs: [
      "Manutenção preventiva",
      "Limpeza",
      "Cozinha",
      "Construção e reforma",
      "Trabalho em altura",
      "Elétrica",
    ].map((name) => ({ id: uid(), name, requires: [], validated: false })),
    courses: [
      "Integração de voluntários",
      "NR 18 · Construção",
      "NR 35 · Trabalho em altura",
      "NR 10 · Eletricidade",
      "Termo de adesão",
      "Ficha de EPI",
      ...addedCourses.map((c) => c.name),
    ]
      .map((name) => ({ id: uid(), name, months: 0 }))
      .concat([{ id: aso, name: "ASOv", months: 0 }]),
  };
}
export function demo() {
  const b = fresh("Jardim Primavera");
  b.demo = true;

  b.jobs.forEach((j, i) => {
    j.validated = true;
    j.requires = [b.courses[[0, 0, 0, 1, 2, 3][i]].id, b.aso];
  });
  const names = [
    "Ana Martins",
    "Lucas Ferreira",
    "Beatriz Lima",
    "Paulo Mendes",
    "Clara Freitas",
    "Davi Melo",
    "Lívia Campos",
    "João Nunes",
    "Rita Almeida",
    "André Ramos",
    "Sofia Alves",
    "Breno Gomes",
  ];
  b.people = Array.from({ length: 48 }, (_, i) => ({
    id: uid(),
    name:
      names[i % 12] + ["", " Costa", " Santos", " Rocha"][Math.floor(i / 12)],
    activities: [b.jobs[i % 5].id],
    active: true,
  }));
  b.people.forEach((p, i) => {
    if (i >= 4)
      b.records.push({
        id: uid(),
        person: p.id,
        course: b.jobs[i % 5].requires[0],
        date: day(-i - 60),
        due: day(i % 7 === 0 ? (i % 25) + 2 : i + 75),
        months: 0,
        ref: "EX-" + i,
        verified: i > 7,
        event: null,
      });
    if (i !== 8)
      b.records.push({
        id: uid(),
        person: p.id,
        course: b.aso,
        date: day(-90 - i),
        due: day(i < 4 ? -12 + i * 3 : i < 10 ? i * 3 : 80 + i),
        months: 0,
        ref: "",
        verified: true,
        event: null,
      });
  });
  return validate(b);
}
export type Entry = Base["records"][number];
export function deadline(r: Entry) {
  return r.due ?? (r.months ? expires(r.date, r.months) : "");
}
export function overview(b: Base, today = day(), end = day(30)) {
  const latest = new Map<string, Entry>();
  for (const r of b.records) {
    const key = r.person + r.course;
    if ((latest.get(key)?.date || "") <= r.date) latest.set(key, r);
  }
  return b.people.map((p) => {
    const jobs = b.jobs.filter((j) => p.activities.includes(j.id));
    const required = new Set(
      jobs.filter((j) => j.validated).flatMap((j) => j.requires),
    );
    const docs = b.courses.map((c) => {
      const r = latest.get(p.id + c.id),
        due = r ? deadline(r) : "",
        needed = required.has(c.id);
      const expired = !!due && due < today,
        soon = !!due && !expired && due <= end;
      const status = !r
        ? needed
          ? "Pendente"
          : "Sem registro"
        : expired
          ? "Vencido"
          : !r.verified
            ? "A conferir"
            : soon
              ? "A vencer"
              : !due
                ? "Sem prazo"
                : "Regular";
      return {
        p,
        c,
        r,
        needed,
        due,
        soon,
        status,
        problem: expired || (!r && needed) || (!!r && !r.verified),
      };
    });
    const tracked = docs.filter((x) => x.r || x.needed);
    const status = tracked.some((x) => x.problem)
      ? "Com pendências"
      : tracked.some((x) => x.soon)
        ? "A vencer"
        : !tracked.length
          ? "Sem registros"
          : tracked.some((t) => !t.due)
            ? "Sem prazo"
            : "Sem pendências";
    return { p, jobs, docs, tracked, status };
  });
}
export function register(
  b: Base,
  people: string[],
  entry: Omit<Entry, "id" | "person">,
  editId?: string,
) {
  check(
    people.length > 0 && new Set(people).size === people.length,
    "Selecione os voluntários.",
  );
  const next = structuredClone(b);
  for (const person of people) {
    check(
      !b.records.some(
        (r) =>
          r.id !== editId &&
          r.person === person &&
          r.course === entry.course &&
          r.date === entry.date,
      ),
      "Já existe registro na mesma data para " +
        b.people.find((p) => p.id === person)?.name +
        ". Revise a ficha. Nenhuma linha foi gravada.",
    );
    const record = { ...entry, id: editId || uid(), person };
    if (editId) {
      const i = next.records.findIndex(
        (r) => r.id === editId && r.person === person,
      );
      check(i >= 0);
      next.records[i] = record;
    } else next.records.push(record);
  }
  return validate(next);
}
export function csv(b: Base) {
  return (
    "\ufeff" +
    Papa.unparse(
      {
        fields: ["nome", "ativo"],
        data: b.people.map((p) => [p.name, p.active ? "sim" : "não"]),
      },
      { delimiter: ";", escapeFormulae: true },
    )
  );
}
export function append(b: Base, s: string) {
  const result = Papa.parse<string[]>(s, {
    delimiter: s.split(/\r?\n/)[0].includes(";") ? ";" : ",",
    skipEmptyLines: "greedy",
  });
  const [header, ...rows] = result.data;
  check(
    !result.errors.length &&
      rows.length &&
      ["nome", "nome;ativo"].includes(header.join(";")) &&
      header[0] === "nome",
    "Use cabeçalho nome ou nome;ativo e pelo menos uma pessoa.",
  );
  const names = new Set(b.people.map((p) => norm(p.name)));
  const people = rows.map(([name, status = "sim", ...rest], i) => {
    check(
      !rest.length &&
        result.data[i + 1].length === header.length &&
        ["sim", "não", "nao"].includes(status) &&
        !names.has(norm(name)),
      "Linha " + (i + 2) + " inválida ou nome repetido.",
    );
    names.add(norm(name));
    return { id: uid(), name, active: status === "sim", activities: [] };
  });
  return validate({ ...b, people: [...b.people, ...people] });
}
