import { czyOpcjePoprawne, modulPoId, okresyModulu, polaProtokolu } from "../src/testy/katalog.js";
import { wyliczStatus } from "../src/testy/ocena.js";
import { czytajCookie, haslaZgodne, naglowekCookie, tokenWazny, wystawToken } from "./testy-auth.js";

const DATA = /^\d{4}-\d{2}-\d{2}$/;

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function originOk(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function secureCookie(request) {
  return new URL(request.url).protocol === "https:";
}

async function czytajJson(request) {
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) return { error: json({ ok: false, blad: "Nieobsługiwany format." }, 415) };
  try {
    const raw = await request.text();
    if (raw.length > 100000) return { error: json({ ok: false, blad: "Zbyt duża treść." }, 413) };
    return { body: raw ? JSON.parse(raw) : {} };
  } catch {
    return { error: json({ ok: false, blad: "Niepoprawna treść." }, 400) };
  }
}

function oczyscPola(modulId, opcje, okres, pola) {
  const dozwolone = polaProtokolu(modulId, opcje, okres);
  if (!pola || typeof pola !== "object" || Array.isArray(pola)) return null;
  const wynik = {};
  for (const pole of dozwolone) {
    const raw = pola[pole.id] || {};
    const w = clip(raw.w, 200);
    wynik[pole.id] = { w, p: Boolean(raw.p) && w !== "" };
  }
  return wynik;
}

function sprawdzProtokol(body, aparat) {
  const modul = modulPoId(aparat?.modul);
  if (!modul) return "Nieznany rodzaj aparatu.";
  const opcje = body?.opcje;
  if (!czyOpcjePoprawne(modul.id, opcje)) return "Niepoprawne ustawienie aparatu.";
  const okres = clip(body?.okres, 40);
  if (!okresyModulu(modul.id, opcje).includes(okres)) return "Ten okres nie występuje w załączniku dla wybranego urządzenia.";
  const dataBadania = clip(body?.dataBadania, 10);
  if (!DATA.test(dataBadania)) return "Podaj datę badania.";
  const pola = oczyscPola(modul.id, opcje, okres, body?.pola);
  if (!pola) return "Niepoprawne pola protokołu.";
  const status = wyliczStatus(pola, clip(body?.status, 20));
  return {
    okres,
    data_badania: dataBadania,
    opcje,
    pola,
    status,
    osoba: clip(body?.osoba, 120),
    uwagi: clip(body?.uwagi, 2000),
  };
}

async function wymagajSesji(request, env) {
  const secret = env?.TESTY_PASSWORD;
  if (!secret) return { error: json({ ok: false, blad: "Hasło nie jest skonfigurowane." }, 503) };
  const ok = await tokenWazny(czytajCookie(request), secret);
  if (!ok) return { error: json({ ok: false, blad: "Wymagane hasło." }, 401) };
  return {};
}

export async function handleTesty(request, env, repo) {
  if (!originOk(request)) return json({ ok: false, blad: "Odrzucone żądanie." }, 403);

  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/testy/sesja" && method === "POST") {
    const secret = env?.TESTY_PASSWORD;
    if (!secret) return json({ ok: false, blad: "Hasło nie jest skonfigurowane." }, 503);
    const parsed = await czytajJson(request);
    if (parsed.error) return parsed.error;
    const zgodne = await haslaZgodne(parsed.body?.haslo, secret);
    if (!zgodne) return json({ ok: false, blad: "Nieprawidłowe hasło." }, 401);
    const token = await wystawToken(secret);
    return json({ ok: true }, 200, { "set-cookie": naglowekCookie(token, secureCookie(request)) });
  }

  if (path === "/api/testy/sesja" && method === "DELETE") {
    return json({ ok: true }, 200, { "set-cookie": naglowekCookie("", secureCookie(request)) });
  }

  if (path === "/api/testy/sesja" && method === "GET") {
    const secret = env?.TESTY_PASSWORD;
    if (!secret) return json({ ok: false }, 503);
    const ok = await tokenWazny(czytajCookie(request), secret);
    return json({ ok }, ok ? 200 : 401);
  }

  const sesja = await wymagajSesji(request, env);
  if (sesja.error) return sesja.error;

  if (!repo) return json({ ok: false, blad: "Baza testów nie jest podłączona." }, 503);
  if (repo.ensure) await repo.ensure();

  if (path === "/api/testy/aparaty" && method === "GET") {
    return json({ ok: true, aparaty: await repo.listAparaty() });
  }

  if (path === "/api/testy/aparaty" && method === "POST") {
    const parsed = await czytajJson(request);
    if (parsed.error) return parsed.error;
    const placowka = clip(parsed.body?.placowka, 160);
    const model = clip(parsed.body?.model, 160);
    const numer = clip(parsed.body?.numer, 80);
    const modul = clip(parsed.body?.modul, 40);
    if (!placowka || !model || !numer || !modulPoId(modul)) {
      return json({ ok: false, blad: "Uzupełnij placówkę, model, numer i rodzaj aparatu." }, 400);
    }
    const row = {
      id: crypto.randomUUID(),
      placowka,
      model,
      numer,
      modul,
      utworzono: new Date().toISOString(),
    };
    await repo.insertAparat(row);
    return json({ ok: true, aparat: row }, 201);
  }

  const aparatMatch = path.match(/^\/api\/testy\/aparaty\/([^/]+)$/);
  if (aparatMatch && method === "DELETE") {
    await repo.deleteAparat(decodeURIComponent(aparatMatch[1]));
    return json({ ok: true });
  }

  if (path === "/api/testy/protokoly" && method === "GET") {
    const aparatId = url.searchParams.get("aparat") || "";
    const aparat = await repo.getAparat(aparatId);
    if (!aparat) return json({ ok: false, blad: "Nie ma takiego aparatu." }, 404);
    const protokoly = await repo.listProtokoly(aparatId);
    return json({
      ok: true,
      protokoly: protokoly.map((row) => ({
        id: row.id,
        aparat_id: row.aparat_id,
        okres: row.okres,
        data_badania: row.data_badania,
        status: row.status,
        utworzono: row.utworzono,
        zmieniono: row.zmieniono,
      })),
    });
  }

  if (path === "/api/testy/protokoly" && method === "POST") {
    const parsed = await czytajJson(request);
    if (parsed.error) return parsed.error;
    const aparat = await repo.getAparat(clip(parsed.body?.aparatId, 80));
    if (!aparat) return json({ ok: false, blad: "Nie ma takiego aparatu." }, 404);
    const sprawdzony = sprawdzProtokol(parsed.body, aparat);
    if (typeof sprawdzony === "string") return json({ ok: false, blad: sprawdzony }, 400);
    const now = new Date().toISOString();
    const row = { id: crypto.randomUUID(), aparat_id: aparat.id, ...sprawdzony, utworzono: now, zmieniono: now };
    await repo.insertProtokol(row);
    return json({ ok: true, protokol: row }, 201);
  }

  const protokolMatch = path.match(/^\/api\/testy\/protokoly\/([^/]+)$/);
  if (protokolMatch && method === "GET") {
    const row = await repo.getProtokol(decodeURIComponent(protokolMatch[1]));
    if (!row) return json({ ok: false, blad: "Nie ma takiego protokołu." }, 404);
    return json({ ok: true, protokol: row });
  }

  if (protokolMatch && method === "PUT") {
    const parsed = await czytajJson(request);
    if (parsed.error) return parsed.error;
    const current = await repo.getProtokol(decodeURIComponent(protokolMatch[1]));
    if (!current) return json({ ok: false, blad: "Nie ma takiego protokołu." }, 404);
    const aparat = await repo.getAparat(current.aparat_id);
    const sprawdzony = sprawdzProtokol(parsed.body, aparat);
    if (typeof sprawdzony === "string") return json({ ok: false, blad: sprawdzony }, 400);
    const row = { ...current, ...sprawdzony, zmieniono: new Date().toISOString() };
    await repo.updateProtokol(row);
    return json({ ok: true, protokol: row });
  }

  if (protokolMatch && method === "DELETE") {
    await repo.deleteProtokol(decodeURIComponent(protokolMatch[1]));
    return json({ ok: true });
  }

  return json({ ok: false, blad: "Nie znaleziono." }, 404);
}
