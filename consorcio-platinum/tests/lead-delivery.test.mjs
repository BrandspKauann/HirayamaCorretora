import assert from "node:assert/strict";
import test from "node:test";
import { createLeadSender, leadFields } from "../src/lib/lead-delivery.ts";

test("simulação conserva as opções e minimiza a referência", () => {
  const fields = leadFields({
    nome: "Pessoa de teste", email: "pessoa@example.invalid", telefone: "11912345678",
    origem: "simulacao_imoveis", tipoConsorcio: "imoveis",
    metadata: { tipoImovel: "Casa", valorDesejado: "R$ 500 mil", regiao: "Sul", email: "não substituir" },
  }, new URL("https://www.hirayamacorretora.com.br/consorcio/?utm_source=google&extra=privado"),
  "https://google.example/search?private=1");
  assert.deepEqual(fields, {
    nome: "Pessoa de teste", email: "pessoa@example.invalid", origem: "simulacao_imoveis",
    page_path: "/consorcio/", telefone: "11912345678", tipo_consorcio: "imoveis",
    tipo_imovel: "Casa", valor_desejado: "R$ 500 mil", regiao: "Sul",
    utm_source: "google", referrer_domain: "google.example",
  });
});

test("envia só para o Hub e reutiliza o identificador após falha", async () => {
  const ids = [];
  const fields = leadFields({ nome: "Contato sintético", email: "lead@example.invalid" });
  const sender = createLeadSender(async (url, init) => {
    assert.equal(url, "https://gestao-sites-two.vercel.app/api/leads/forms/hirayama-corretora");
    const body = JSON.parse(init.body);
    assert.equal(body.formId, "contato_consorcio_hirayama");
    assert.deepEqual(body.fields, fields);
    ids.push(body.submissionId);
    return Response.json({ accepted: ids.length > 1 });
  });
  assert.equal(await sender(fields), false);
  assert.equal(await sender(fields), true);
  assert.equal(ids[0], ids[1]);
});
