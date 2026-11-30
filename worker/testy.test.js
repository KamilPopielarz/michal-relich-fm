import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { handleTesty } from "./testy.js";
import { d1Repository, memoryRepository } from "./testy-store.js";
import { domyslneOpcje, domyslnyOkres, polaProtokolu } from "../src/testy/katalog.js";
import { wstawPropozycje } from "../src/testy/ocena.js";

const env = { TESTY_PASSWORD: "tajne-haslo-testu" };

function klient(repo) {
  let cookie = "";
  return async function call(path, { method = "GET", body } = {}) {
    const response = await handleTesty(
      new Request(`http://127.0.0.1${path}`, {
        method,
        headers: {
          "content-type": "application/json",
          origin: "http://127.0.0.1",
          cookie,
        },
        body: body == null ? undefined : JSON.stringify(body),
      }),
      env,
      repo
    );
    const setCookie = response.headers.get("set-cookie") || "";
    if (setCookie) cookie = setCookie.split(";")[0];
    assert.equal(setCookie.includes(env.TESTY_PASSWORD), false);
    const data = await response.json();
    return { status: response.status, data, cookie };
  };
}

function pustyProtokol(aparatId, modul) {
  const opcje = domyslneOpcje(modul);
  const okres = domyslnyOkres(modul, opcje);
  const pola = {};
  for (const pole of polaProtokolu(modul, opcje, okres)) pola[pole.id] = { w: "", p: false };
  return { aparatId, okres, dataBadania: "2026-11-30", opcje, pola, status: "pusty", osoba: "", uwagi: "" };
}

function pustaBazaD1() {
  const db = new DatabaseSync(":memory:");
  function statement(sql, params = []) {
    return {
      bind(...next) {
        return statement(sql, next);
      },
      async run() {
        db.prepare(sql).run(...params);
        return { success: true };
      },
      async first() {
        return db.prepare(sql).get(...params) ?? null;
      },
      async all() {
        return { results: db.prepare(sql).all(...params) };
      },
    };
  }
  return {
    prepare(sql) {
      return statement(sql);
    },
    async batch(statements) {
      const wyniki = [];
      for (const stmt of statements) wyniki.push(await stmt.run());
      return wyniki;
    },
  };
}

test("pierwszy zapis aparatu zakłada tabele bez migrations apply", async () => {
  const baza = pustaBazaD1();
  await assert.rejects(() => baza.prepare("SELECT id FROM aparaty").all(), /no such table/);
  const call = klient(d1Repository(baza));
  const sesja = await call("/api/testy/sesja", { method: "POST", body: { haslo: env.TESTY_PASSWORD } });
  assert.equal(sesja.status, 200);
  const zapis = await call("/api/testy/aparaty", {
    method: "POST",
    body: { placowka: "Pracownia testowa", model: "Model przykładowy", numer: "SN-1", modul: "rtg-analog" },
  });
  assert.equal(zapis.status, 201);
  assert.equal(zapis.data.aparat.placowka, "Pracownia testowa");
  const lista = await call("/api/testy/aparaty");
  assert.equal(lista.status, 200);
  assert.equal(lista.data.aparaty.length, 1);
  assert.equal(lista.data.aparaty[0].numer, "SN-1");
});

test("hasło zostaje w środowisku, a puste protokoły i historia są prywatne", async () => {
  const repo = memoryRepository();
  const call = klient(repo);

  const zle = await call("/api/testy/sesja", { method: "POST", body: { haslo: "nie-to" } });
  assert.equal(zle.status, 401);

  const brak = await call("/api/testy/aparaty");
  assert.equal(brak.status, 401);

  const wejscie = await call("/api/testy/sesja", { method: "POST", body: { haslo: env.TESTY_PASSWORD } });
  assert.equal(wejscie.status, 200);
  assert.equal(wejscie.data.ok, true);
  assert.equal(JSON.stringify(wejscie.data).includes(env.TESTY_PASSWORD), false);

  const aparat = await call("/api/testy/aparaty", {
    method: "POST",
    body: { placowka: "Pracownia testowa", model: "Model przykładowy", numer: "SN-000", modul: "rtg-analog" },
  });
  assert.equal(aparat.status, 201);

  const szkic = pustyProtokol(aparat.data.aparat.id, "rtg-analog");
  const zapis = await call("/api/testy/protokoly", { method: "POST", body: szkic });
  assert.equal(zapis.status, 201);
  assert.equal(zapis.data.protokol.status, "pusty");

  const pola = wstawPropozycje(polaProtokolu("rtg-analog", szkic.opcje, szkic.okres));
  const propozycja = await call(`/api/testy/protokoly/${zapis.data.protokol.id}`, {
    method: "PUT",
    body: { ...szkic, pola, status: "zatwierdzony" },
  });
  assert.equal(propozycja.status, 200);
  assert.equal(propozycja.data.protokol.status, "propozycja");

  for (const pole of Object.values(pola)) pole.p = false;
  const zatwierdzony = await call(`/api/testy/protokoly/${zapis.data.protokol.id}`, {
    method: "PUT",
    body: { ...szkic, pola, status: "zatwierdzony", osoba: "Michał Relich" },
  });
  assert.equal(zatwierdzony.data.protokol.status, "zatwierdzony");

  const historia = await call(`/api/testy/protokoly?aparat=${aparat.data.aparat.id}`);
  assert.equal(historia.data.protokoly.length, 1);
  assert.equal(historia.data.protokoly[0].status, "zatwierdzony");
});

test("bez hasła i bez bazy formularz kontaktowy nie jest ruszany, a testy odmawiają zapisu", async () => {
  const response = await handleTesty(
    new Request("http://127.0.0.1/api/testy/sesja", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://127.0.0.1" },
      body: JSON.stringify({ haslo: "cokolwiek" }),
    }),
    {},
    memoryRepository()
  );
  assert.equal(response.status, 503);

  let cookie = "";
  const login = await handleTesty(
    new Request("http://127.0.0.1/api/testy/sesja", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://127.0.0.1" },
      body: JSON.stringify({ haslo: env.TESTY_PASSWORD }),
    }),
    env,
    null
  );
  cookie = login.headers.get("set-cookie").split(";")[0];
  const lista = await handleTesty(
    new Request("http://127.0.0.1/api/testy/aparaty", { headers: { cookie, origin: "http://127.0.0.1" } }),
    env,
    null
  );
  assert.equal(lista.status, 503);
});
