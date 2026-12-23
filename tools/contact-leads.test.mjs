import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const output = process.env.HIRAYAMA_BUILD_PREVIEW === "1" ? ".build-preview" : "site";
const script = readFileSync(new URL(`../${output}/assets/app.js`, import.meta.url), "utf8");
const start = script.indexOf("const setFormStatus");
const end = script.indexOf("const exitPopup =", start);

test("contact and exit popup confirm only a Hub receipt and preserve the ID on retry", async () => {
  const submissions = [];
  const forms = [false, true].map(popup => ({
    fields: [["nome", "Pessoa sintética"], ["email", "quote@example.invalid"], ["servico", "Seguro"]],
    closest: () => popup,
    querySelector: () => null,
    reset() { this.resetCalled = true; },
    addEventListener(_type, handler) { this.submit = handler; },
  }));
  runInNewContext(script.slice(start, end), {
    document: { querySelectorAll: () => forms },
    FormData: class extends Map { constructor(form) { super(form.fields); } },
    crypto: { randomUUID },
    URL,
    location: { href: "https://www.hirayamacorretora.com.br/cote-agora/?utm_source=linkedin" },
    window: { setTimeout() {} },
    sessionStorage: { setItem() {} },
    async fetch(url, request) {
      assert.equal(url, "https://gestao-sites-two.vercel.app/api/leads/forms/hirayama-corretora");
      submissions.push(JSON.parse(request.body));
      return Response.json({ accepted: submissions.length > 1 });
    },
  });
  const event = { preventDefault() {} };
  await forms[0].submit(event);
  assert.equal(forms[0].resetCalled, undefined);
  await forms[0].submit(event);
  await forms[1].submit(event);
  assert.equal(forms[0].resetCalled, true);
  assert.equal(forms[1].resetCalled, true);
  assert.deepEqual(submissions.map(x => x.formId), ["contato_hirayama", "contato_hirayama", "popup_hirayama"]);
  assert.equal(submissions[0].submissionId, submissions[1].submissionId);
  assert.notEqual(submissions[1].submissionId, submissions[2].submissionId);
  assert.equal(submissions[0].fields.email, "quote@example.invalid");
  assert.equal(submissions[0].fields.page_path, "/cote-agora/");
  assert.equal(submissions[0].fields.utm_source, "linkedin");
});
