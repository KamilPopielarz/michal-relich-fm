import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { miesciSie, parsujLiczbe, wartoscPropozycji, wstawPropozycje } from "./ocena.js";
import {
  DOPISEK,
  MODULY,
  OKRESY,
  PODSTAWA_PRAWNA,
  domyslneOpcje,
  modulPoId,
  okresyModulu,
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

function kombinacjeOpcji(modul) {
  const grupy = [];
  if (modul.sklad) grupy.push(modul.sklad.wybor.map((wybor) => ({ [modul.sklad.klucz]: wybor.id })));
  for (const opcja of modul.opcje || []) {
    grupy.push(opcja.wybor.map((wybor) => ({ [opcja.id]: wybor.id })));
  }
  if (modul.ct) grupy.push(modul.ct.wybor.map((wybor) => ({ [modul.ct.klucz]: wybor.id })));
  if (modul.sklad) {
    const dodatkowe = new Map();
    for (const wybor of modul.sklad.wybor) {
      const dolaczony = wybor.modul ? modulPoId(wybor.modul) : null;
      for (const opcja of dolaczony?.opcje || []) {
        if (!dodatkowe.has(opcja.id)) {
          dodatkowe.set(
            opcja.id,
            opcja.wybor.map((item) => ({ [opcja.id]: item.id }))
          );
        }
      }
    }
    for (const grupa of dodatkowe.values()) grupy.push(grupa);
  }
  if (grupy.length === 0) return [{}];
  return grupy.reduce(
    (acc, grupa) => acc.flatMap((bazowa) => grupa.map((wybor) => ({ ...bazowa, ...wybor }))),
    [{}]
  );
}

test("wstawiona propozycja mieści się w kryterium dla każdego aparatu i okresu", () => {
  let protokoly = 0;
  for (const modul of MODULY) {
    for (const opcje of kombinacjeOpcji(modul)) {
      for (const okres of okresyModulu(modul.id, opcje)) {
        protokoly += 1;
        const pola = polaProtokolu(modul.id, opcje, okres);
        assert.ok(pola.length > 0, `${modul.id} ${okres}`);
        assert.ok(pola.every((pole) => pole.okres === okres), modul.id);
        const propozycja = wstawPropozycje(pola);
        for (const pole of pola) {
          const wstawiona = propozycja[pole.id]?.w ?? "";
          const kandydat = wartoscPropozycji(pole);
          assert.equal(miesciSie(pole, kandydat), true, `${pole.id} kandydat ${kandydat}`);
          if (String(wstawiona).trim()) {
            assert.equal(miesciSie(pole, wstawiona), true, `${modul.id} ${okres} ${pole.id} = ${wstawiona}`);
          }
        }
      }
    }
  }
  assert.ok(protokoly > MODULY.length);
});

test("gęstość optyczna 2.2 zostaje w ±0,20, a protokół miesięczny wykonuje ją albo test kermy", () => {
  const pola = polaProtokolu("rtg-analog", {}, "miesiac");
  const gestosc = pola.find((pole) => pole.id === "rtg-analog-2.2");
  assert.equal(gestosc.kryterium, "±0,20");
  assert.equal(gestosc.limit.typ, "pm");
  assert.equal(gestosc.limit.wartosc, 0.2);
  const kandydat = wartoscPropozycji(gestosc);
  const liczba = parsujLiczbe(kandydat);
  assert.equal(miesciSie(gestosc, kandydat), true);
  assert.ok(Math.abs(liczba) <= 0.2, kandydat);
  const propozycja = wstawPropozycje(pola);
  assert.equal(propozycja["rtg-analog-2.1"].w !== "", true);
  assert.equal(miesciSie(pola.find((pole) => pole.id === "rtg-analog-2.1"), propozycja["rtg-analog-2.1"].w), true);
  assert.equal(propozycja["rtg-analog-2.2"].w, "");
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
