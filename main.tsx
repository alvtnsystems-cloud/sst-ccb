/// <reference types="vite/client" />
import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Phone,
  MessageCircle,
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarDays,
  BriefcaseBusiness,
  FolderOpen,
  Sun,
  Moon,
  Plus,
  ChevronRight,
  ChevronDown,
  CheckCheck,
  Building2,
  Clock3,
  TriangleAlert,
  CalendarClock,
  ArrowRight,
  Search,
  X,
  Download,
  Upload,
  Trash2,
  Check,
  HardDrive,
  ClipboardCheck,
  Menu,
  Info,
  FileSpreadsheet,
  Pencil,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import {
  day,
  expires,
  uid,
  check,
  validate,
  fresh,
  validPhone,
  dialNumber,
  whatsappUrl,
  demo,
  overview,
  deadline,
  register,
  type Entry,
  append,
  csv,
  norm,
  type Base,
  type Person,
} from "./model.ts";
import {
  list,
  save,
  openDoc,
  start,
  remove,
  download,
  type Doc,
} from "./storage";
import "./style.css";
import Papa from "papaparse";
const titles = [
  "Início",
  "Voluntários",
  "Documentos",
  "Em lote",
  "Atividades",
  "Arquivos",
  "Pendências",
  "Vencimentos",
];
const icons = [
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarDays,
  BriefcaseBusiness,
  FolderOpen,
  TriangleAlert,
  CalendarClock,
];
const actions = [
  "Ações rápidas",
  "Novo voluntário",
  "Atualizar documento",
  "Atualizar em lote",
  "Nova atividade",
  "Nova base",
  "Novo treinamento",
];
const fmt = (d: string) => d.split("-").reverse().join("/");
function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <CheckCheck />
      {children}
    </div>
  );
}
function Modal({
  children,
  title,
  close,
}: {
  children: ReactNode;
  title: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={title}
    >
      <div className="between modalhead">
        <h2>{title}</h2>
        <button type="button" aria-label="Fechar" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Avatar({ p }: { p: Person }) {
  return (
    <span className={"avatar t" + (p.name.charCodeAt(0) % 4)}>
      {p.name
        .split(/ +/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")}
    </span>
  );
}
const toggle = (a: string[], id: string) =>
  a.includes(id) ? a.filter((k) => k !== id) : [...a, id];
function Contact({
  whatsapp = false,
  label,
  phone,
  name,
}: {
  whatsapp?: boolean;
  label: string;
  phone?: string;
  name?: string;
}) {
  if (!phone && !name) return null;
  return (
    <div className={whatsapp ? "contact volunteerContact" : "contact"}>
      <div className="grow">
        <small>{label}</small>
        {name && <b>{name}</b>}
        {phone && <div>{phone}</div>}
      </div>
      {phone && (
        <a
          href={dialNumber(phone)}
          aria-label={"Ligar para " + (name || label)}
        >
          <Phone />
          Ligar
        </a>
      )}
      {whatsapp && phone && (
        <button
          type="button"
          className="whatsapp"
          aria-label="Conversar com o voluntário pelo WhatsApp"
          onClick={() =>
            window.open(whatsappUrl(phone), "_blank", "noopener,noreferrer")
          }
        >
          <MessageCircle />
          WhatsApp
        </button>
      )}
    </div>
  );
}
type Form = { kind: string; title: string; data: any };
async function readText(file: File) {
  check(file.size <= 32 * 1024 * 1024, "Arquivo acima de 32 MiB.");
  return new TextDecoder("utf-8", { fatal: true }).decode(
    await file.arrayBuffer(),
  );
}
async function readBackup(file: File) {
  const text = await readText(file);
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw Error("Arquivo .ssma inválido. Confira o backup.");
  }
  return validate(raw);
}

function Welcome({ enter }: { enter: (doc: Doc) => void }) {
  const [files, setFiles] = useState<Doc[]>([]),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [creating, setCreating] = useState(false),
    [name, setName] = useState(""),
    [preview, setPreview] = useState<Base | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => {
    list()
      .then(setFiles)
      .catch(() => setError("Não foi possível listar as bases locais."))
      .finally(() => setBusy(false));
  }, []);
  async function run(fn: () => Promise<Doc | void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const doc = await fn();
      if (doc) enter(doc);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível abrir a base.",
      );
    } finally {
      setBusy(false);
    }
  }
  const sample = files.find((f) => f.b.demo);
  const close = () => {
    if (!busy) {
      setCreating(false);
      setPreview(null);
      setError("");
    }
  };
  const message = error && (
    <p className="warn" role="alert">
      {error}
    </p>
  );
  return (
    <main className="welcome">
      <section className="intro">
        <div className="brand">
          <img src="./logo.svg" alt="" />
          SSMA <strong>CCB</strong>
        </div>
        <h1>Boas-vindas!</h1>
        <p>
          Organize os voluntários, os treinamentos e os vencimentos da sua
          comum.
        </p>
      </section>
      <section className="choices">
        <h2>Como deseja começar?</h2>
        <button
          className="primary"
          disabled={busy}
          onClick={() => {
            setError("");
            setCreating(true);
          }}
        >
          <Plus />
          <span className="grow">
            <b>Criar nova base</b>
            <small>Comece sem voluntários cadastrados.</small>
          </span>
          <ChevronRight />
        </button>
        <button disabled={busy} onClick={() => picker.current?.click()}>
          <FolderOpen />
          <span className="grow">
            <b>Importar base</b>
            <small>Restaure um arquivo .ssma.</small>
          </span>
          <ChevronRight />
        </button>
        <input
          type="file"
          hidden
          style={{ display: "none" }}
          ref={picker}
          accept=".ssma,.json"
          aria-label="Selecionar backup"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f)
              run(async () => {
                setPreview(await readBackup(f));
              });
          }}
        />
        <button
          disabled={busy}
          onClick={() =>
            run(() => (sample ? openDoc(sample.key) : save(demo())))
          }
        >
          <Users />
          <span className="grow">
            <b>Explorar demonstração</b>
            <small>
              {sample
                ? "Retome a base de exemplo salva."
                : "Conheça o sistema com dados fictícios."}
            </small>
          </span>
          <ChevronRight />
        </button>
        {!creating && !preview && message}
        {files.some((f) => f !== sample) && (
          <>
            <h3>Bases neste dispositivo</h3>
            {files
              .filter((f) => f !== sample)
              .map((f) => (
                <button
                  key={f.key}
                  disabled={busy}
                  onClick={() => run(() => openDoc(f.key))}
                >
                  <HardDrive />
                  <span className="grow">
                    {f.b.name}
                    {f.b.demo ? " (exemplo)" : ""}
                    <small>
                      {f.b.people.length} voluntários ·{" "}
                      {new Date(f.updated).toLocaleString("pt-BR")}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
          </>
        )}
        <p className="line">
          <ShieldCheck />
          Os dados ficam neste navegador. Faça backups para evitar perdas.
        </p>
      </section>
      {(creating || preview) && (
        <Modal
          title={creating ? "Criar nova base" : "Importar base"}
          close={close}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(() => save(preview ?? fresh(name.trim())));
            }}
          >
            {preview ? (
              <p>
                <b>{preview.name}</b> · {preview.people.length} voluntários ·{" "}
                {preview.records.length} registros. Será criada uma cópia
                separada neste dispositivo.
              </p>
            ) : (
              <label>
                Nome da comum congregação
                <input
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex. Jardim das Flores"
                />
              </label>
            )}
            {message}
            <div className="end">
              <button type="button" onClick={close}>
                Cancelar
              </button>
              <button disabled={busy} className="primary">
                {preview ? "Importar" : "Criar base"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}
function Session({ initial }: { initial: Doc | null }) {
  const [current, setCurrent] = useState(initial);
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      localStorage.theme === "dark",
    );
    window.scrollTo(0, 0);
  }, [current]);
  return current ? (
    <App initial={current} welcome={() => setCurrent(null)} />
  ) : (
    <Welcome enter={setCurrent} />
  );
}

function App({ initial, welcome }: { initial: Doc; welcome: () => void }) {
  const [doc, setDoc] = useState(initial),
    [page, setPage] = useState(0),
    [modal, setModal] = useState<Form | null>(null),
    [dark, setDark] = useState(localStorage.theme === "dark"),
    [q, query] = useState(""),
    [filter, setFilter] = useState("active"),
    [job, setJob] = useState(""),
    [files, setFiles] = useState<Doc[]>([]),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [offline, setOffline] = useState(!navigator.onLine),
    [today, setToday] = useState(day());
  const draft = useRef<Base | null>(null),
    dirty = useRef(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    if (location.protocol !== "file:" && "serviceWorker" in navigator)
      navigator.serviceWorker.ready.then(() => setReady(true));
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  const b = doc.b,
    d = modal?.data,
    k = modal?.kind,
    timer = useRef(0);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    const update = () => {
      setOffline(!navigator.onLine);
      setToday(day());
    };
    const i = setInterval(update, 30000);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      clearInterval(i);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    if (page === 5)
      list()
        .then(setFiles)
        .catch((e) => fail(String(e)));
  }, [doc, page]);
  function toast(s: string) {
    setMsg(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(""), 3200);
  }
  function close() {
    if (!busy) {
      if (dirty.current && !confirm("Descartar alterações não salvas?")) return;
      dirty.current = false;
      setModal(null);
      fail("");
    }
  }
  function show(kind: string, title: string, data: any = {}) {
    draft.current = null;
    fail("");
    setModal({ kind, title, data: structuredClone(data) });
  }
  function change(patch: any) {
    draft.current = null;
    fail("");
    if (!("search" in patch)) dirty.current = true;
    setModal({ ...modal!, data: { ...d, ...patch } });
  }
  function go(n: number) {
    close();
    setPage(n);
    query("");
    setFilter("active");
    setJob("");
    setKind("");
    setStatus("");
    window.scrollTo(0, 0);
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Operação não concluída.");
    } finally {
      setBusy(false);
    }
  }
  async function commit(next: Base, newDoc = false) {
    draft.current = validate(next);
    const result = await save(next, newDoc ? undefined : doc);
    dirty.current = false;
    draft.current = null;
    setDoc(result);
    setModal(null);
    if (newDoc) go(0);
    toast(newDoc ? "Base aberta neste dispositivo" : "Alterações salvas");
  }
  const person = (id: string) => b.people.find((p) => p.id === id)!;
  const course = (id: string) => b.courses.find((c) => c.id === id)!;
  const matches = (s: string) =>
    norm(q)
      .split(/ +/)
      .every((w) => norm(s).includes(w));
  const ficha = (p: Person) => show("profile", "Ficha individual", p);
  const editPerson = (p?: Person) =>
    show(
      "people",
      p ? "Editar voluntário" : actions[1],
      p || { name: "", active: true, activities: [] },
    );
  const [kind, setKind] = useState(""),
    [status, setStatus] = useState(""),
    [windowDays, setDays] = useState(30);
  const all = overview(b, today, day(windowDays)),
    active = all.filter((x) => x.p.active);
  const tasks = active
    .flatMap((x) => x.tracked)
    .filter((x) => x.problem || x.soon)
    .sort((a, b) => (a.due || "z").localeCompare(b.due || "z"));
  const pending = tasks.filter((x) => x.problem),
    soon = tasks.filter((x) => x.soon);
  type Item = (typeof tasks)[number];
  const inList = (x: Item) => !kind || x.c.id === kind;
  const byState = (x: Item) =>
    !status ||
    (status === "A vencer"
      ? x.soon
      : status === "Com pendências"
        ? x.problem
        : status === x.status);
  const filtered = tasks.filter(
    (x) =>
      inList(x) &&
      byState(x) &&
      matches(x.p.name + " " + x.c.name) &&
      (!job || x.p.activities.includes(job)),
  );
  const people = all.filter(
    (x) =>
      matches(x.p.name || "") &&
      (filter === "all" || x.p.active === (filter === "active")) &&
      (!job || x.p.activities.includes(job)) &&
      (kind
        ? x.docs.some((t) => inList(t) && (!status ? !!t.r : byState(t)))
        : !status || x.status === status || x.tracked.some((t) => byState(t))),
  );
  const openList = (n: number, state = "", type = "") => {
    go(n);
    setStatus(state);
    setKind(type);
  };
  const types = [...b.courses].sort(
    (a, c) => Number(c.id === b.aso) - Number(a.id === b.aso),
  );
  const title = (s: string) =>
    s.split(" · ")[0].replace("Integração de voluntários", "Integração");
  const color = (s: string) =>
    ["Vencido", "Com pendências"].includes(s)
      ? "red"
      : ["Pendente", "A vencer"].includes(s)
        ? "gold"
        : s === "A conferir"
          ? "blue"
          : ["Sem registro", "Sem registros", "Sem prazo"].includes(s)
            ? "neutral"
            : "";
  function tag(s: string, name = "") {
    return (
      <span className={"tag " + color(s)}>
        {name && name + " · "}
        {s}
      </span>
    );
  }
  function record(p = "", c = b.aso, r?: Entry, batch = false) {
    show(
      "records",
      r
        ? "Corrigir registro"
        : batch
          ? "Atualizar em lote"
          : "Atualizar documento",
      {
        person: p,
        course: c,
        date: day(),
        ref: "",
        verified: false,
        event: null,
        ...r,
        due: r ? deadline(r) : "",
        batch,
        selected: [],
        search: "",
      },
    );
  }
  function action(i: number) {
    if (i === 0) show("quick", actions[0]);
    if (i === 1) editPerson();
    if (i === 2) record();
    if (i === 3)
      record(
        "",
        b.courses.find((c) => c.id !== b.aso)?.id || b.aso,
        undefined,
        true,
      );
    if (i === 4)
      show("jobs", actions[4], { name: "", requires: [], validated: false });
    if (i === 5) show("new", actions[5], { name: "" });
    if (i === 6) show("courses", "Outro documento", { name: "", months: 0 });
  }
  const jobs = (p: Person) =>
    b.jobs
      .filter((j) => p.activities.includes(j.id))
      .map((j) => j.name)
      .join(", ") || "Sem atividade";
  const current = k === "profile" ? all.find((x) => x.p.id === d.id) : null;
  const backup = () => {
    download(b);
    localStorage.setItem("backup-" + doc.key, String(Date.now()));
    toast("Download solicitado. Confira o arquivo salvo.");
  };
  function issue(x: Item) {
    return (
      <button className="row" key={x.p.id + x.c.id} onClick={() => ficha(x.p)}>
        <Avatar p={x.p} />
        <span className="grow">
          <b>{x.p.name}</b>
          <small>
            {title(x.c.name)} ·{" "}
            {x.due ? fmt(x.due) : x.r ? "Sem prazo" : "Sem registro"}
          </small>
        </span>
        {tag(x.status)}
        <ChevronRight />
      </button>
    );
  }
  const reportRows =
    page === 6
      ? filtered
      : people.flatMap<{
          p: Person;
          c: { name: string };
          r?: Entry;
          due: string;
          status: string;
        }>((x) =>
          kind
            ? x.docs.filter(inList)
            : x.tracked.length
              ? x.tracked
              : [
                  {
                    p: x.p,
                    c: { name: "—" },
                    r: undefined,
                    due: "",
                    status: "Sem registros",
                  },
                ],
        );
  const table = reportRows.map((x) => [
    x.p.name,
    jobs(x.p),
    x.c.name,
    x.r ? fmt(x.r.date) : "—",
    x.due ? fmt(x.due) : "—",
    x.status,
  ]);
  const fields = [
    "Voluntário",
    "Atividades",
    "Documento",
    "Data",
    "Vencimento",
    "Situação",
  ];
  const stats = [
    ["Voluntários ativos", active.length, Users, ""],
    [
      "Sem pendências",
      active.filter((x) => x.status === "Sem pendências").length,
      ShieldCheck,
      "Sem pendências",
    ],
    [
      windowDays ? "A vencer em " + windowDays + " dias" : "Vencem hoje",
      soon.length,
      CalendarClock,
      "A vencer",
    ],
    ["Pendências", pending.length, TriangleAlert, "Com pendências"],
  ] as const;
  const options = (
    label: string,
    v: string,
    change: (s: string) => void,
    items: { id: string; name: string }[],
  ) => (
    <select
      aria-label={label}
      value={v}
      onChange={(e) => change(e.target.value)}
    >
      <option value="">{label}</option>
      {items.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
  const period = (
    <select
      aria-label="Janela de vencimento"
      value={windowDays}
      onChange={(e) => setDays(+e.target.value)}
    >
      {[0, 7, 15, 30, 60, 90].map((n) => (
        <option value={n} key={n}>
          {n ? n + " dias" : "Hoje"}
        </option>
      ))}
    </select>
  );
  async function submit() {
    if (k === "new") return commit(fresh(d.name.trim()), true);
    if (k === "import" || k === "csv") return commit(d.base, k === "import");
    const next = structuredClone(b);
    if (
      k === "jobs" &&
      d.id &&
      b.jobs.find((j) => j.id === d.id)?.validated &&
      !d.validated &&
      !confirm(
        "Desativar os requisitos desta atividade no cálculo de pendências?",
      )
    )
      return;
    if (k === "rename") {
      next.name = d.name.trim();
      return commit(next);
    }
    const value = { ...d, id: d.id || uid() };
    if ("name" in value) value.name = value.name.trim();
    if (k === "people") {
      for (const field of ["phone", "emergencyPhone", "emergencyName"]) {
        if (!value[field]?.trim()) delete value[field];
        else value[field] = value[field].trim();
      }
      for (const field of ["phone", "emergencyPhone"]) {
        if (value[field] && !validPhone(value[field]))
          throw Error(
            (field === "phone"
              ? "Telefone do voluntário"
              : "Telefone de emergência") +
              " inválido. Informe o DDD e o número com 8 ou 9 dígitos.",
          );
      }
      if (value.emergencyName && !value.emergencyPhone)
        throw Error(
          "Informe o telefone de emergência ou deixe o nome do contato em branco.",
        );
    }

    if (k === "records") {
      const people = d.batch ? d.selected : [d.person];
      if (
        d.batch &&
        people.length &&
        !confirm(
          "Registrar " +
            course(d.course).name +
            " para " +
            people.length +
            " voluntários?",
        )
      )
        return;
      if (d.id && !confirm("Salvar a correção neste registro do histórico?"))
        return;
      return commit(
        register(
          b,
          people,
          {
            course: d.course,
            date: d.date,
            due: d.due,
            verified: d.verified,
            ref: d.ref.trim(),
            months: 0,
            event: d.event,
          },
          d.id,
        ),
      );
    }
    if (
      k === "people" &&
      d.id &&
      person(d.id).active &&
      !value.active &&
      !confirm("Inativar este voluntário e preservar seu histórico?")
    )
      return;
    const rows = next[
      k as "people" | "jobs" | "courses" | "records" | "events"
    ] as { id: string }[];
    const idx = rows.findIndex((v) => v.id === d.id);
    if (idx < 0) rows.push(value);
    else rows[idx] = value;
    await commit(next);
  }
  function read(file: File, isCSV: boolean) {
    run(async () => {
      if (isCSV)
        show("csv", "Adicionar voluntários", {
          base: append(b, await readText(file)),
        });
      else
        show("import", "Restaurar como nova cópia", {
          base: await readBackup(file),
        });
    });
  }
  function input(label: string, key = "name", type = "text", disabled = false) {
    return (
      <label>
        {label}
        <input
          type={type}
          required={key !== "ref"}
          maxLength={100}
          disabled={disabled}
          min={
            type === "number" ? 0 : type === "date" ? "1900-01-01" : undefined
          }
          max={
            type === "number"
              ? 600
              : type === "date" && k === "records"
                ? today
                : undefined
          }
          value={d[key]}
          onChange={(e) =>
            change({
              ...(k === "jobs" && key === "name" ? { validated: false } : {}),
              [key]:
                type === "number" && e.target.value !== ""
                  ? +e.target.value
                  : e.target.value,
            })
          }
        />
      </label>
    );
  }
  function select(
    label: string,
    key: string,
    items: { id: string; name: string }[],
    disabled = false,
  ) {
    return (
      <label>
        {label}
        <select
          required
          disabled={disabled}
          aria-label={label}
          value={d[key] || ""}
          onChange={(e) => change({ [key]: e.target.value })}
        >
          <option value="">Selecione</option>
          {items.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function box(
    label: string,
    checked: boolean,
    onChange: () => void,
    disabled = false,
  ) {
    return (
      <label className="box">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
        />
        {label}
      </label>
    );
  }
  function multi(
    label: string,
    key: string,
    items: { id: string; name: string }[],
  ) {
    return (
      <fieldset>
        <legend>{label}</legend>
        {items.map((o) => (
          <div key={o.id}>
            {box(o.name, d[key].includes(o.id), () =>
              change({
                [key]: toggle(d[key], o.id),
                ...(k === "jobs" ? { validated: false } : {}),
              }),
            )}
          </div>
        ))}
      </fieldset>
    );
  }
  const nav = (i: number) => {
    const Icon = icons[i];
    return (
      <button
        key={i}
        className={page === i ? "chosen" : ""}
        onClick={() => go(i)}
      >
        <Icon />
        <span>{titles[i]}</span>
        {i === 6 && pending.length > 0 && <em>{pending.length}</em>}
      </button>
    );
  };
  const errorUI = error && (
    <div role="alert" className="warn">
      {error}{" "}
      {draft.current && (
        <button type="button" onClick={() => download(draft.current!)}>
          Baixar cópia da tentativa de salvamento
        </button>
      )}
    </div>
  );
  const btn = (i: number) => (
    <button className="primary" onClick={() => action(i)}>
      <Plus />
      {actions[i]}
    </button>
  );
  const search = (
    <label className="search">
      <Search />
      <input
        aria-label="Pesquisar"
        placeholder="Pesquisar..."
        value={q}
        onChange={(e) => query(e.target.value)}
      />
    </label>
  );
  const modalOpen =
    modal && ["quick", "profile", "more", "report"].includes(k!);
  return (
    <>
      <aside>
        <div className="brand">
          <img src="./logo.svg" alt="" />
          SSMA <strong>CCB</strong>
        </div>
        <nav>
          {[0, 1, 6].map(nav)}
          <hr />
          {[4, 2].map(nav)}
        </nav>
        <div className="bottom">
          {nav(5)}
          <div className="local">
            <HardDrive />
            Dados locais
          </div>
        </div>
      </aside>
      <header>
        <button className="common" onClick={() => go(5)}>
          <Building2 />
          <b>{b.name}</b>
          <ChevronDown />
          {b.demo && <span className="tag">Demonstração</span>}
        </button>
        <div className="line">
          <span
            className="saved"
            role="status"
            aria-label={
              busy ? "Salvando" : offline ? "Offline" : "Salvo localmente"
            }
          >
            {offline ? <WifiOff /> : <CheckCheck />}
            <span>
              {busy ? "Salvando…" : offline ? "Offline" : "Salvo localmente"}
            </span>
          </span>
          <button aria-label="Alternar tema" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      <main>
        {!modal && errorUI}
        {!b.demo &&
          page === 0 &&
          doc.updated >
            Number(localStorage.getItem("backup-" + doc.key) || 0) && (
            <div className="note">
              <small className="grow">
                Há alterações locais. Baixe uma cópia de segurança.
              </small>
              <button className="link" onClick={backup}>
                Backup
              </button>
            </div>
          )}
        {page === 0 ? (
          <>
            <div className="hero">
              <span className="line">
                <CalendarDays />
                {new Date(today + "T12:00").toLocaleDateString("pt-BR", {
                  dateStyle: "full",
                })}
              </span>
              <h1>Visão geral</h1>
              <button className="primary" onClick={() => action(0)}>
                <Plus />
                Novo registro
                <ChevronDown />
              </button>
            </div>
            <div className="stats">
              {stats.map(([name, count, Icon, state], i) => (
                <button
                  key={name}
                  onClick={() => openList(i < 2 ? 1 : 6, state)}
                >
                  <span className={"tile t" + [1, 0, 2, 3][i]}>
                    <Icon />
                  </span>
                  <span className="grow">
                    <small>{name}</small>
                    <strong>{count}</strong>
                  </span>
                </button>
              ))}
            </div>
            <div className="panels">
              <section>
                <div className="between panelhead">
                  <h2>Vencimentos</h2>
                  {period}
                </div>
                <div className="summary">
                  <small>Documento</small>
                  <small>Vencidos</small>
                  <small>A vencer</small>
                </div>
                {types
                  .filter((c) =>
                    b.demo
                      ? active.some((x) =>
                          x.tracked.some((t) => t.c.id === c.id),
                        )
                      : true,
                  )
                  .map((c) => (
                    <button
                      key={c.id}
                      className="summary"
                      onClick={() => openList(1, "", c.id)}
                    >
                      <span className="line">
                        {c.id === b.aso ? (
                          <ClipboardCheck />
                        ) : (
                          <GraduationCap />
                        )}
                        {title(c.name)}
                      </span>
                      <span className="tag red">
                        {
                          tasks.filter(
                            (t) => t.c === c && t.status === "Vencido",
                          ).length
                        }
                      </span>
                      <span className="tag gold">
                        {soon.filter((t) => t.c === c).length}
                      </span>
                    </button>
                  ))}
              </section>
              <section>
                <div className="between panelhead">
                  <h2>Requer atenção</h2>
                  <button className="link" onClick={() => go(6)}>
                    Ver todas <ArrowRight />
                  </button>
                </div>
                {tasks.length ? (
                  tasks.slice(0, 5).map(issue)
                ) : (
                  <Empty>
                    Sem alertas nesta janela. Revise os requisitos em
                    Atividades.
                  </Empty>
                )}
              </section>
            </div>
            <div className="note">
              <p className="grow">
                {b.demo
                  ? "Demonstração fictícia com regras de exemplo."
                  : "Confira prazos e requisitos com o SSMA. A situação documental não autoriza trabalho."}
              </p>
              {b.demo ? (
                <button className="link" onClick={() => action(5)}>
                  Criar minha base
                </button>
              ) : (
                <button className="link" onClick={backup}>
                  <Download />
                  Fazer backup
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="between heading">
              <h1>{titles[page]}</h1>
              {[1, 4, 5].includes(page) && btn(page)}
              {page === 2 && (
                <button className="primary" onClick={() => action(6)}>
                  <Plus />
                  Outro documento
                </button>
              )}
              {page === 6 && period}
            </div>
            {[1, 6].includes(page) && (
              <>
                <div className="filters">
                  {search}
                  {page === 1 && (
                    <select
                      aria-label="Cadastro"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="active">Ativos</option>
                      <option value="inactive">Inativos</option>
                      <option value="all">Todos</option>
                    </select>
                  )}
                  {options("Atividade", job, setJob, b.jobs)}
                  {options(
                    "Documento",
                    kind,
                    (v) => {
                      setKind(v);
                      setStatus("");
                    },
                    types,
                  )}
                  {options(
                    "Situação",
                    status,
                    setStatus,
                    [
                      ...(page === 1 && kind
                        ? ["Regular", "Sem registro", "Sem prazo"]
                        : page === 1
                          ? ["Sem pendências", "Sem registros", "Sem prazo"]
                          : []),
                      "Com pendências",
                      "Vencido",
                      "A vencer",
                      "A conferir",
                      "Pendente",
                    ].map((name) => ({ id: name, name })),
                  )}
                </div>
                <div className="between reportbar">
                  <b>
                    {page === 1
                      ? people.length + " voluntários"
                      : filtered.length + " alertas"}
                  </b>
                  <button className="link" onClick={() => action(3)}>
                    Atualizar em lote
                  </button>
                  <button
                    className="link"
                    disabled={!table.length}
                    onClick={() => show("report", "Relatório filtrado")}
                  >
                    <FileSpreadsheet />
                    Relatório
                  </button>
                </div>
              </>
            )}
            {page === 4 && (
              <p>
                O sistema só aponta documentos ausentes para atividades com
                requisitos validados pelo SSMA.
              </p>
            )}
            {page === 2 && (
              <p>
                Os tipos abaixo já estão disponíveis na ficha. Configure um
                prazo somente se validado pelo SSMA. No ASOv, use a data do
                documento.
              </p>
            )}
            <section>
              {page === 1 &&
                (people.length ? (
                  people.map((x) => (
                    <button
                      className="row"
                      key={x.p.id}
                      onClick={() => ficha(x.p)}
                    >
                      <Avatar p={x.p} />
                      <span className="grow">
                        <b>{x.p.name}</b>
                        {!x.p.active && " · Inativo"}
                        <small>{jobs(x.p)}</small>
                        <span className="chips">
                          {x.docs
                            .filter((t) => t.r || t.needed || t.c.id === b.aso)
                            .map((t) => (
                              <span key={t.c.id}>
                                {tag(t.status, title(t.c.name))}
                              </span>
                            ))}
                        </span>
                      </span>
                      <ChevronRight />
                    </button>
                  ))
                ) : (
                  <Empty>
                    Nenhum voluntário encontrado. Cadastre uma pessoa ou ajuste
                    os filtros.
                  </Empty>
                ))}
              {page === 6 &&
                (filtered.length ? (
                  filtered.map(issue)
                ) : (
                  <Empty>Nenhum alerta para os filtros selecionados.</Empty>
                ))}
              {page === 2 &&
                types.map((c) => (
                  <button
                    key={c.id}
                    className="row"
                    disabled={c.id === b.aso}
                    onClick={() => show("courses", "Prazo do documento", c)}
                  >
                    <ClipboardCheck />
                    <span className="grow">
                      {c.name}
                      <small>
                        {c.months
                          ? c.months + " meses"
                          : "Data informada na ficha"}
                      </small>
                    </span>
                    {c.id !== b.aso && <Pencil />}
                  </button>
                ))}
              {page === 4 &&
                b.jobs
                  .filter((j) => matches(j.name))
                  .map((j) => (
                    <button
                      key={j.id}
                      className="row"
                      onClick={() => show("jobs", "Editar atividade", j)}
                    >
                      <BriefcaseBusiness />
                      <span className="grow">
                        <b>{j.name}</b>
                        <small>
                          {j.validated ? "Validada" : "A validar pelo SSMA"} ·{" "}
                          {j.requires.map((id) => course(id).name).join(", ") ||
                            "Sem requisitos"}
                        </small>
                      </span>
                      <Pencil />
                    </button>
                  ))}
              {page === 5 && (
                <>
                  <div className="between panelhead">
                    <h2>{b.name}</h2>
                    <button
                      className="link"
                      onClick={() =>
                        show("rename", "Renomear comum", { name: b.name })
                      }
                    >
                      <Pencil />
                      Renomear
                    </button>
                  </div>
                  <button className="link" onClick={welcome}>
                    <LayoutDashboard />
                    Tela de boas-vindas
                  </button>
                  <p className="warn">
                    <Info /> Os dados podem revelar vínculo religioso. O
                    navegador e os arquivos guardam dados sem senha. Use um
                    perfil individual protegido, em dispositivo de acesso
                    restrito. Limpar o navegador ou usar navegação anônima pode
                    apagar tudo. Guarde backups em local seguro. Não insira CPF
                    ou dados de saúde.
                  </p>
                  <p className="line">
                    <HardDrive />
                    {location.protocol === "file:"
                      ? "Versão portátil. Exporte antes de mover o arquivo."
                      : ready
                        ? "Aplicativo pronto para uso offline."
                        : "Modo offline ainda não confirmado."}
                  </p>
                  <div className="tools">
                    <button className="primary" onClick={backup}>
                      <Download />
                      Exportar backup .ssma
                    </button>
                    {[false, true].map((c) => (
                      <label key={String(c)} className="file">
                        <Upload />
                        {c ? "Importar CSV" : "Importar .ssma"}
                        <input
                          type="file"
                          disabled={busy}
                          accept={c ? ".csv" : ".ssma,.json"}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) read(f, c);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    ))}
                    <button onClick={() => download(b, csv(b), "csv")}>
                      <FileSpreadsheet />
                      Exportar CSV
                    </button>
                  </div>
                  <p>
                    CSV de voluntários em UTF-8 com cabeçalho <b>nome;ativo</b>{" "}
                    e valores sim ou não. Apenas inclusão, sem atividades. Use
                    .ssma para restaurar todos os dados.
                  </p>
                  <h2>Bases neste dispositivo</h2>
                  {files.map((f) => (
                    <div key={f.key} className="line">
                      <button
                        className="row grow"
                        disabled={f.key === doc.key}
                        onClick={() =>
                          run(async () => {
                            setDoc(await openDoc(f.key));
                            go(0);
                          })
                        }
                      >
                        <FolderOpen />
                        <span className="grow">
                          {f.b.name}
                          {f.b.demo ? " (exemplo)" : ""}
                          <small>
                            {new Date(f.updated).toLocaleString("pt-BR")} ·{" "}
                            {f.b.people.length} voluntários
                          </small>
                        </span>
                        {f.key === doc.key ? "Atual" : "Abrir"}
                      </button>
                      {f.key !== doc.key && (
                        <button
                          aria-label={"Excluir " + f.b.name}
                          onClick={() =>
                            run(async () => {
                              if (
                                confirm(
                                  "Excluir a cópia local de " +
                                    f.b.name +
                                    "? Sem backup, esta ação é irreversível.",
                                )
                              ) {
                                await remove(f);
                                setFiles(await list());
                              }
                            })
                          }
                        >
                          <Trash2 />
                        </button>
                      )}
                    </div>
                  ))}
                </>
              )}
            </section>
          </>
        )}
      </main>

      {[1, 6].includes(page) && (
        <div className="print">
          <h2>
            {b.name} · {titles[page]} · {fmt(today)}
          </h2>
          <p>Controle documental · Uso restrito</p>
          <table>
            <thead>
              <tr>
                {fields.map((f) => (
                  <th key={f}>{f}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((row, i) => (
                <tr key={i}>
                  {row.map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <footer>
        {[0, 1, 6].map(nav)}
        <button onClick={() => show("more", "Mais opções")}>
          <Menu />
          Mais
        </button>
      </footer>
      {modal && (
        <Modal key={k + modal.title} title={modal.title} close={close}>
          {k === "quick" &&
            [1, 2, 3, 5].map((i) => {
              const Icon = icons[i];
              return (
                <button className="row" key={i} onClick={() => action(i)}>
                  <Icon />
                  {actions[i]}
                  <ChevronRight />
                </button>
              );
            })}
          {k === "more" && (
            <nav>
              {[5, 4, 2].map(nav)}
              <button onClick={() => action(3)}>
                <Users />
                Atualizar em lote
              </button>
              <button onClick={() => go(1)}>
                <FileSpreadsheet />
                Listas e relatórios
              </button>
            </nav>
          )}
          {k === "report" && (
            <>
              <p>
                {table.length} linhas · {b.name} · {fmt(today)}. Guarde a
                relação em local protegido.
              </p>
              <button
                className="row"
                onClick={() =>
                  download(
                    b,
                    "\ufeff" +
                      Papa.unparse(
                        { fields, data: table },
                        { delimiter: ";", escapeFormulae: true },
                      ),
                    "csv",
                  )
                }
              >
                <Download />
                Baixar CSV filtrado
              </button>
              <button
                className="row"
                onClick={() => {
                  close();
                  setTimeout(() => window.print(), 120);
                }}
              >
                <FileSpreadsheet />
                Imprimir ou salvar PDF
              </button>
            </>
          )}
          {current && (
            <>
              <div className="line">
                <Avatar p={current.p} />
                <h2 className="grow">{d.name}</h2>
                <button className="link" onClick={() => editPerson(d)}>
                  <Pencil />
                  Editar
                </button>
              </div>
              <p>
                {d.active ? "Ativo" : "Inativo"} · {jobs(d)}
              </p>
              <Contact
                whatsapp
                label="Telefone do voluntário"
                phone={current.p.phone}
              />
              <Contact
                label="Contato de emergência"
                name={current.p.emergencyName}
                phone={current.p.emergencyPhone}
              />
              {d.active && (
                <button className="primary" onClick={() => record(d.id)}>
                  <Plus />
                  Atualizar documento
                </button>
              )}
              <h3>Situação atual</h3>
              {current.docs
                .filter((x) => x.c.id === b.aso || x.r || x.needed)
                .sort(
                  (a, c) => Number(c.c.id === b.aso) - Number(a.c.id === b.aso),
                )
                .map((x) => (
                  <button
                    className="row"
                    key={x.c.id}
                    disabled={!d.active}
                    onClick={() => record(d.id, x.c.id)}
                  >
                    <span className="grow">
                      <b>{x.c.name}</b>
                      <small>
                        {x.r
                          ? (x.c.id === b.aso ? "Emissão " : "Realização ") +
                            fmt(x.r.date)
                          : "Sem registro"}
                      </small>
                      {x.r && (
                        <small>
                          {x.due
                            ? "Vencimento " + fmt(x.due)
                            : "Sem prazo informado"}{" "}
                          · {x.r.verified ? "Conferido" : "A conferir"}
                        </small>
                      )}
                    </span>
                    {tag(x.status)}
                    <Plus />
                  </button>
                ))}
              <h3>Histórico</h3>
              <small>
                Toque para corrigir ou conferir um registro existente.
              </small>
              {b.records
                .filter((r) => r.person === d.id)
                .reverse()
                .sort((a, c) => c.date.localeCompare(a.date))
                .map((r) => (
                  <button
                    className="row"
                    key={r.id}
                    onClick={() => record(d.id, r.course, r)}
                  >
                    <span className="grow">
                      {course(r.course).name}
                      <small>
                        {fmt(r.date)} ·{" "}
                        {deadline(r)
                          ? "Vence em " + fmt(deadline(r))
                          : "Sem prazo"}{" "}
                        · {r.verified ? "Conferido" : "A conferir"} {r.ref}
                      </small>
                    </span>
                    <Pencil />
                  </button>
                ))}
            </>
          )}
          {!modalOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(submit);
              }}
            >
              {["new", "rename"].includes(k!) && (
                <>
                  {input("Nome da comum congregação")}
                  <p>
                    Salvamento local neste navegador. Limpar os dados pode
                    apagar a base. Exporte backups regularmente.
                  </p>
                </>
              )}
              {k === "import" && (
                <p>
                  {d.base.name} · {d.base.people.length} voluntários ·{" "}
                  {d.base.records.length} realizações. A base anterior ficará
                  disponível em Arquivos. Confirme a procedência e revise as
                  regras importadas com o SSMA.
                </p>
              )}
              {k === "csv" && (
                <p>
                  Incluir {d.base.people.length - b.people.length} voluntários
                  em {b.name}? Confira se todos pertencem a esta comum.
                </p>
              )}
              {k === "people" && (
                <>
                  {input("Nome do voluntário")}
                  <label>
                    Telefone do voluntário (opcional)
                    <input
                      type="tel"
                      autoComplete="off"
                      placeholder="(00) 00000-0000"
                      maxLength={24}
                      value={d.phone ?? ""}
                      onChange={(e) => change({ phone: e.target.value })}
                    />
                  </label>
                  <fieldset className="emergency">
                    <legend>Contato de emergência (opcional)</legend>
                    <label>
                      Nome do contato
                      <input
                        maxLength={100}
                        autoComplete="off"
                        value={d.emergencyName ?? ""}
                        onChange={(e) =>
                          change({ emergencyName: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Telefone de emergência
                      <input
                        type="tel"
                        autoComplete="off"
                        placeholder="(00) 00000-0000"
                        maxLength={24}
                        value={d.emergencyPhone ?? ""}
                        onChange={(e) =>
                          change({ emergencyPhone: e.target.value })
                        }
                      />
                    </label>
                  </fieldset>
                  <small>
                    Use telefones brasileiros com DDD. Os contatos ficam na
                    ficha e no backup .ssma. Não registre CPF ou dados de saúde.
                  </small>
                  {box("Voluntário ativo", d.active, () =>
                    change({ active: !d.active }),
                  )}
                  {multi("Atividades", "activities", b.jobs)}
                </>
              )}
              {k === "jobs" && (
                <>
                  {input("Nome da atividade")}
                  {multi("Documentos exigidos", "requires", b.courses)}
                  {box("Requisitos validados pelo SSMA", d.validated, () =>
                    change({ validated: !d.validated }),
                  )}
                  <small>
                    Editar o nome ou a seleção desativa a validação. Confirme
                    somente após revisão.
                  </small>
                </>
              )}
              {k === "courses" && (
                <>
                  {input("Nome do documento", "name", "text", !!d.id)}
                  {input(
                    "Validade em meses (0 para não calcular)",
                    "months",
                    "number",
                  )}
                  <p>
                    Use somente prazos validados pelo SSMA. O prazo pode ser
                    aplicado nas próximas atualizações.
                  </p>
                </>
              )}
              {k === "records" && (
                <>
                  {d.batch ? (
                    <>
                      <input
                        type="search"
                        placeholder="Buscar voluntário"
                        aria-label="Buscar voluntário"
                        value={d.search}
                        onChange={(e) => change({ search: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          change({
                            selected: [
                              ...new Set([
                                ...d.selected,
                                ...active
                                  .filter((x) =>
                                    norm(x.p.name).includes(norm(d.search)),
                                  )
                                  .map((x) => x.p.id),
                              ]),
                            ],
                          })
                        }
                      >
                        Selecionar todos da busca
                      </button>
                      <div className="roster">
                        {multi(
                          "Selecionados (" + d.selected.length + ")",
                          "selected",
                          active
                            .filter((x) =>
                              norm(x.p.name).includes(norm(d.search)),
                            )
                            .map((x) => x.p),
                        )}
                      </div>
                    </>
                  ) : (
                    select(
                      "Voluntário",
                      "person",
                      d.id ? b.people : active.map((x) => x.p),
                      !!d.id,
                    )
                  )}
                  {select("Documento", "course", types, !!d.id)}
                  {input(
                    d.course === b.aso ? "Emissão" : "Realização",
                    "date",
                    "date",
                    !!d.event,
                  )}
                  <label>
                    Vencimento informado (opcional)
                    <input
                      type="date"
                      min={d.date}
                      max="9899-12-31"
                      value={d.due}
                      onChange={(e) => change({ due: e.target.value })}
                    />
                  </label>
                  {!d.id &&
                    course(d.course).months > 0 &&
                    d.course !== b.aso &&
                    d.date && (
                      <button
                        type="button"
                        className="link"
                        onClick={() =>
                          change({
                            due: expires(d.date, course(d.course).months),
                          })
                        }
                      >
                        Aplicar prazo configurado de {course(d.course).months}{" "}
                        meses
                      </button>
                    )}
                  {input("Referência documental (opcional)", "ref")}
                  {box(
                    d.batch
                      ? "Todos os documentos conferidos"
                      : "Documento conferido",
                    d.verified,
                    () => change({ verified: !d.verified }),
                  )}
                  <small>
                    Não inclua CPF, dados clínicos ou informações de aptidão.
                    Vencimento em branco fica sem prazo.
                  </small>
                </>
              )}
              {errorUI}
              <div className="end">
                <button type="button" onClick={close}>
                  Cancelar
                </button>
                <button className="primary" disabled={busy}>
                  {k === "import"
                    ? "Restaurar"
                    : k === "csv"
                      ? "Importar"
                      : k === "new"
                        ? "Criar base"
                        : "Salvar"}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
      {msg && (
        <div className="toast" role="status">
          <Check />
          {msg}
        </div>
      )}
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
start()
  .then((doc) => root.render(<Session initial={doc} />))
  .catch(() =>
    root.render(
      <main>
        Não foi possível abrir a base. Verifique se o IndexedDB está disponível
        e preserve os dados deste navegador.
      </main>,
    ),
  );
if (
  location.protocol !== "file:" &&
  "serviceWorker" in navigator &&
  import.meta.env.PROD
)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() =>
      alert("Não foi possível preparar o modo offline. Reabra com conexão."),
    );
