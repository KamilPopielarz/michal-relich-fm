import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { buildPdf } from "./pdf.js";
import { polaProtokolu } from "./katalog.js";
import { wstawPropozycje } from "./ocena.js";

const fontRegular = readFileSync(new URL("../../public/fonts/LiberationSerif-Regular.ttf", import.meta.url));
const fontBold = readFileSync(new URL("../../public/fonts/LiberationSerif-Bold.ttf", import.meta.url));
const logo = readFileSync(new URL("../../public/logo-dawkomierz-mono.png", import.meta.url));

test("PDF do podpisu jest zwykłym plikiem bez słownika podpisu", async () => {
  const pola = polaProtokolu("stoma", {}, "miesiac");
  const propozycja = wstawPropozycje(pola);
  await assert.rejects(() =>
    buildPdf({
      fontRegular,
      fontBold,
      protokol: {
        status: "propozycja",
        modulNazwa: "Stomatologia",
        placowka: "Pracownia testowa",
        model: "Model",
        numer: "1",
        dataBadania: "2026-11-30",
        okres: "miesiac",
        osoba: "Michał Relich",
        opcjeOpis: "",
        uwagi: "",
        pola: [],
      },
    })
  );

  const bytes = await buildPdf({
    fontRegular,
    fontBold,
    logo,
    protokol: {
      status: "zatwierdzony",
      modulNazwa: "Stomatologia: wewnątrzustne, pantomografia, cefalometria",
      placowka: "Pracownia testowa",
      model: "Model przykładowy",
      numer: "SN-000",
      dataBadania: "2026-11-30",
      okres: "miesiac",
      osoba: "Michał Relich",
      opcjeOpis: "",
      uwagi: "",
      pola: pola.map((pole) => ({ ...pole, wartosc: propozycja[pole.id].w })),
    },
  });
  const raw = Buffer.from(bytes).toString("latin1");
  assert.equal(raw.startsWith("%PDF"), true);
  assert.equal(raw.includes("/Sig"), false);
  assert.equal(raw.includes("/ByteRange"), false);
  assert.match(raw, /\/Subtype\s*\/Image/);

  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const img = html.match(/<img[^>]*logo-dawkomierz\.png[^>]*>/);
  assert.ok(img);
  assert.equal(/Fizyk medyczny/i.test(img[0]), false);
});
