import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { miesciSie, wartoscPropozycji, wstawPropozycje } from "./ocena.js";
import {
  DOPISEK,
  MODULY,
  OKRESY,
  PODSTAWA_PRAWNA,
  domyslneOpcje,
  polaProtokolu,
} from "./katalog.js";

const WYMAGANE = [
  "rtg-analog",
  "rtg-cyfrowa",
  "fluoro",
  "mammo-analog",
  "mammo-cyfrowa",
  "tk",
  "stoma",
  "cbct",
  "dxa",
  "aktywnosc",
  "jod",
  "invitro",
  "sonda",
  "gamma",
  "spect",
  "pet",
];

test("katalog obejmuje testy podstawowe z załącznika nr 1, w tym PET i SPECT", () => {
  assert.deepEqual(
    MODULY.map((modul) => modul.id),
    WYMAGANE
  );
  assert.match(PODSTAWA_PRAWNA, /Dz\.U\. poz\. 2759/);
  assert.match(PODSTAWA_PRAWNA, /załącznik nr 1/);
  assert.match(DOPISEK, /2023/);
  assert.equal(MODULY.some((modul) => /radioterap/i.test(modul.nazwa)), false);
});

test("każde pole ma źródło w załączniku, a propozycja mieści się w kryterium", () => {
  const warianty = [
    {},
    { detektor: "DR" },
    { detektor: "CR" },
    { podstawa: "cyfrowa", detektor: "DR" },
    { podstawa: "analog" },
    { podstawa: "brak" },
    { sonda: "jednokanalowa" },
    { ct: "diagnostyczny" },
    { ct: "lokalizacja" },
    { ct: "nie" },
  ];
  for (const modul of MODULY) {
    for (const opcje of warianty) {
      const pola = polaProtokolu(modul.id, { ...domyslneOpcje(modul.id), ...opcje });
      const ids = pola.map((pole) => pole.id);
      assert.equal(new Set(ids).size, ids.length, modul.id);
      for (const pole of pola) {
        assert.match(pole.zrodlo, /Dz\.U\. 2022 poz\. 2759, załącznik nr 1/);
        assert.ok(pole.nazwa && pole.opis && pole.kryterium && pole.czestotliwosc);
        assert.ok(OKRESY[pole.okres], pole.id);
        assert.equal(miesciSie(pole, wartoscPropozycji(pole)), true, pole.id);
      }
    }
  }
});

test("propozycja zostawia puste warianty, których załącznik nie każe wykonywać razem", () => {
  const pola = polaProtokolu("rtg-analog", {}, "miesiac");
  const propozycja = wstawPropozycje(pola);
  assert.equal(propozycja["rtg-analog-2.1"].p, true);
  assert.equal(propozycja["rtg-analog-2.2"].w, "");
  assert.equal(miesciSie(pola.find((pole) => pole.id === "rtg-analog-2.1"), propozycja["rtg-analog-2.1"].w), true);
});

test("fluoroskopia dokłada testy radiografii, a SPECT wyłącza test nr 5 kamery planarnej", () => {
  const fluoro = polaProtokolu("fluoro", { podstawa: "brak", detektor: "DR" }).map((pole) => pole.id);
  assert.equal(fluoro.includes("rtg-cyfrowa-1.1"), false);
  assert.equal(fluoro.includes("fluoro-2"), true);

  const zRadiografia = polaProtokolu("fluoro", { podstawa: "analog" }).map((pole) => pole.id);
  assert.equal(zRadiografia.includes("rtg-analog-1.1"), true);

  const spect = polaProtokolu("spect", { ct: "lokalizacja" });
  const ids = spect.map((pole) => pole.id);
  assert.equal(ids.includes("gamma-5"), false);
  assert.equal(ids.includes("gamma-1"), true);
  assert.equal(ids.includes("tk-1"), true);
  assert.equal(ids.includes("tk-5"), false);
  assert.equal(polaProtokolu("spect", { ct: "diagnostyczny" }).some((pole) => pole.id === "tk-5"), true);
  assert.equal(polaProtokolu("pet", { ct: "nie" }).some((pole) => pole.id.startsWith("tk-")), false);
});

test("densytometria nie dostaje wymyślonego parametru gęstości", () => {
  const pola = polaProtokolu("dxa", {});
  assert.equal(pola.length, 1);
  assert.equal(pola[0].limit.typ, "producent");
  assert.equal(pola.some((pole) => /g\/cm|BMD|T-score/i.test(`${pole.nazwa} ${pole.jednostka}`)), false);
});

test("publiczne menu nie prowadzi do protokołów", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.equal(html.includes("/testy"), false);
});
