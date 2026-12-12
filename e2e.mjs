import { launch } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const browser = await launch(),
  ctx = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    acceptDownloads: true,
  });
let p = await ctx.newPage();
const errors = [];
ctx.setDefaultTimeout(3500);
const url = "http://127.0.0.1:4273/";
const setup = () => {
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  p.on("request", (r) => {
    if (!r.url().startsWith(url) && !r.url().startsWith("blob:"))
      errors.push(r.url());
  });
};
setup();
const click = async (text) =>
  p.getByText(text, { exact: true }).filter({ visible: true }).first().click();
const label = (s) => p.getByLabel(s, { exact: true });
const shown = async (s) =>
  p.getByText(s, { exact: true }).filter({ visible: true }).first().waitFor();
const save = async () => {
  await p.locator("form .primary").click();
  await p.locator("dialog").waitFor({ state: "hidden" });
};
const size = async () =>
  assert(
    await p.evaluate(
      () =>
        document.body.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("dialog")].every(
          (d) => d.scrollWidth <= d.clientWidth,
        ),
    ),
  );
const more = async (item) => {
  await click("Mais");
  await click(item);
};
try {
  await p.goto(url);
  await shown("Criar nova base");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await click("Criar nova base");
  await label("Nome da comum congregação").fill("Base teste");
  await save();
  await click("Voluntários");
  for (const name of ["Teste Um", "Teste Dois"]) {
    await click("Novo voluntário");
    await label("Nome do voluntário").fill(name);
    await click("Limpeza");
    await click("Cozinha");
    await size();
    await save();
  }
  await click("Teste Um");
  await click("Editar");
  await label("Nome do voluntário").fill("Teste Editado");
  await label("Telefone do voluntário (opcional)").fill("(11) 90000-0000");
  await label("Nome do contato").fill("Contato Fictício");
  await label("Telefone de emergência").fill("+55 11 3000-0000");
  await size();
  await p.screenshot({ path: "/tmp/phone4.png" });

  await save();
  await click("Teste Editado");
  await shown("Contato Fictício");
  await p.evaluate(() => {
    window.open = (...args) => {
      window.testOpen = args;
      return null;
    };
  });
  const chat = p.getByRole("button", { name: /WhatsApp/ });
  assert.equal(await chat.count(), 1);
  await chat.click();
  assert.deepEqual(await p.evaluate(() => window.testOpen), [
    "https://wa.me/5511900000000",
    "_blank",
    "noopener,noreferrer",
  ]);
  await p.setViewportSize({ width: 320, height: 740 });
  await size();
  await p.screenshot({ path: "/tmp/chat5.png" });
  await p.setViewportSize({ width: 375, height: 812 });

  assert.deepEqual(
    await p
      .locator(".contact a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
    ["tel:+5511900000000", "tel:+551130000000"],
  );
  await size();
  await p.screenshot({ path: "/tmp/card4.png" });
  await label("Fechar").click();
  for (const course of [
    "NR 06 · Equipamento de proteção individual",
    "NR 12 · Máquinas e equipamentos",
  ]) {
    await click("Teste Editado");
    await click("Atualizar documento");
    await p.locator("dialog select").last().selectOption({ label: course });
    await click("Documento conferido");
    await save();
  }
  await more("Atividades");
  await click("Limpeza");
  await click("Integração de voluntários");
  await click("Requisitos validados pelo SSMA");
  await save();
  await click("Pendências");
  await shown("Teste Editado");
  await click("Teste Editado");
  await click("Atualizar documento");
  await p
    .locator("dialog select")
    .last()
    .selectOption({ label: "Integração de voluntários" });
  await label("Referência documental (opcional)").fill("X01");
  await click("Documento conferido");
  await size();
  await save();
  await shown("Teste Dois");
  assert.equal(await p.locator("main .row").count(), 1);
  console.log("cadastro, edição, atividade, pendência e realização OK");
  await click("Atualizar em lote");
  await click("Selecionar todos da busca");
  await p.locator("dialog select").selectOption({ label: "ASOv" });
  await label("Emissão").fill("2020-01-01");
  await label("Vencimento informado (opcional)").fill("2021-01-01");
  await click("Todos os documentos conferidos");
  await size();
  await save();
  await label("Situação").selectOption("Vencido");
  assert.equal(await p.locator("main .row").count(), 2);
  await click("Relatório");
  const exportFile = p.waitForEvent("download");
  await click("Baixar CSV filtrado");
  assert.match(
    await fs.readFile(await (await exportFile).path(), "utf8"),
    /ASOv/,
  );
  await label("Fechar").click();
  await p.emulateMedia({ media: "print" });
  assert.equal(await p.locator(".print tbody tr").count(), 2);
  await p.pdf({ path: "/tmp/relatorio.pdf" });
  await p.emulateMedia({ media: "screen" });
  await click("Teste Editado");
  await shown("Vencimento 01/01/2021 · Conferido");
  await label("Fechar").click();
  await more("Arquivos");
  await size();
  const backup = async () => {
    const dl = p.waitForEvent("download");
    await click("Exportar backup .ssma");
    return JSON.parse(await fs.readFile(await (await dl).path(), "utf8"));
  };
  const base = await backup();
  assert.equal(base.records.length, 5);
  assert.equal(base.people[0].emergencyName, "Contato Fictício");
  assert.equal(base.people[0].phone, "(11) 90000-0000");
  const upload = async (name, content) =>
    p
      .locator("input[type=file]")
      .nth(name.endsWith("csv") ? 1 : 0)
      .setInputFiles({
        name,
        mimeType: "text/plain",
        buffer: Buffer.from(content),
      });
  await upload("bad.ssma", "{}");
  await p.getByRole("alert").waitFor();
  assert.deepEqual(await backup(), base);
  await upload("t.csv", "nome;ativo\nTeste Três;sim");
  await click("Importar");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await p.getByText(/3 voluntários/).waitFor();
  await upload("t.ssma", JSON.stringify(base));
  await click("Restaurar");
  await shown("Visão geral");
  await more("Arquivos");
  assert.deepEqual(await backup(), base);
  console.log("lote, histórico, CSV, rejeição e restauração integral OK");
  await label("Alternar tema").click();
  await p.close();
  await ctx.setOffline(true);
  p = await ctx.newPage();
  setup();
  await p.goto(url);
  await shown("Base teste");
  await click("Voluntários");
  await shown("Teste Editado");
  assert.equal(await p.locator("main .row").count(), 2);
  await click("Teste Editado");
  await shown("Contato Fictício");
  await click("Editar");
  for (const name of [
    "Telefone do voluntário (opcional)",
    "Telefone de emergência",
    "Nome do contato",
  ])
    await label(name).fill("");
  await save();
  await click("Teste Editado");
  assert.equal(await p.locator(".contact").count(), 0);
  assert.equal(await p.locator(".whatsapp").count(), 0);
  await label("Fechar").click();
  await click("Teste Dois");
  await click("Editar");
  await click("Voluntário ativo");
  await save();
  await p.reload();
  await click("Voluntários");
  await shown("Teste Editado");
  assert.equal(await p.locator("main .row").count(), 1);
  await label("Cadastro").selectOption("inactive");
  await shown("Teste Dois");
  await size();
  assert.deepEqual(errors, []);
  console.log(
    "nova página offline, edição, persistência, filtro, tema, rede OK",
  );
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(-700), errors);
  throw e;
} finally {
  await browser.close();
}
