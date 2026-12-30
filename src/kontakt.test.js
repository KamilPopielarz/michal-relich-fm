import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { payloadZapytania, tematMaila } from "./kontakt.js";

const fields = {
  name: "Anna Nowak",
  email: "anna@pracownia.pl",
  phone: "+48 500 000 000",
  subject: "Testy RTG",
  message: "Proszę o termin w przyszłym tygodniu.",
};

test("payload bierze access_key ze zmiennej środowiska, nie ze stałej w repozytorium", () => {
  const poprzedni = process.env.WEB3FORMS_ACCESS_KEY;
  process.env.WEB3FORMS_ACCESS_KEY = "klucz-tylko-w-tym-tescie";
  try {
    const payload = payloadZapytania(fields, process.env.WEB3FORMS_ACCESS_KEY);
    assert.equal(payload.access_key, process.env.WEB3FORMS_ACCESS_KEY);
    assert.equal(payload.replyto, fields.email);
    assert.equal(payload.email, fields.email);
    assert.equal(payload.subject, "Zapytanie ze strony — Anna Nowak — Testy RTG");
    assert.equal(payload.botcheck, "");
    assert.match(payload.message, /Anna Nowak/);
    assert.match(payload.message, /Placówka: Testy RTG/);
    assert.match(tematMaila({ name: "Jan", subject: "" }), /^Zapytanie ze strony — Jan$/);

    const zrodla = ["src/kontakt.js", "src/main.js", "index.html", "worker/index.js", "README.md"]
      .map((file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8"))
      .join("\n");
    assert.equal(zrodla.includes(process.env.WEB3FORMS_ACCESS_KEY), false);
    assert.equal(/access_key\s*:\s*["'][^"']+["']/.test(zrodla), false);
    assert.match(readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), /import\.meta\.env\.WEB3FORMS_ACCESS_KEY/);
  } finally {
    if (poprzedni == null) delete process.env.WEB3FORMS_ACCESS_KEY;
    else process.env.WEB3FORMS_ACCESS_KEY = poprzedni;
  }
});

test("bez klucza ze środowiska payload nie powstaje", () => {
  assert.equal(payloadZapytania(fields, ""), null);
  assert.equal(payloadZapytania(fields, "   "), null);
  assert.equal(payloadZapytania({ ...fields, email: "nie-email" }, "klucz"), null);
});

test("rodzaj usługi i nazwa placówki trafiają do treści maila", () => {
  const payload = payloadZapytania({
    ...fields,
    subject: "",
    topic: "Stomatologia — testy i nadzór",
    facility: "Gabinet w Gdańsku",
  }, "klucz");
  assert.equal(payload.subject, "Zapytanie ze strony — Anna Nowak — Stomatologia — testy i nadzór — Gabinet w Gdańsku");
  assert.match(payload.message, /Rodzaj usługi: Stomatologia — testy i nadzór/);
  assert.match(payload.message, /Placówka: Gabinet w Gdańsku/);
});
