export function formatLiczba(n) {
  const rounded = Math.round(n * 100) / 100;
  return rounded
    .toFixed(2)
    .replace(/0+$/, "")
    .replace(/\.$/, "")
    .replace(".", ",");
}

export function parsujLiczbe(value) {
  if (value == null) return null;
  const text = String(value).trim().replace(/\s/g, "").replace(",", ".");
  if (!text || text === "-" || text === "+") return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

function tekstLiczby(n, calkowita) {
  const rounded = calkowita ? Math.round(n) : Math.round(n * 100) / 100;
  return formatLiczba(rounded);
}

export function wartoscPropozycji(pole) {
  const limit = pole.limit;
  if (!limit) return "";
  if (limit.typ === "wizualny") return "spełnia";
  if (limit.typ === "producent") return "zgodny z zaleceniem producenta";
  if (limit.typ === "schodek") return "0";
  let n;
  if (limit.typ === "max") n = limit.wartosc * 0.7;
  else if (limit.typ === "min") n = limit.wartosc * 1.1;
  else if (limit.typ === "pm") n = Math.min(Math.abs(limit.wartosc) * 0.4, Math.abs(limit.wartosc));
  else if (limit.typ === "zakres") n = (limit.min + limit.max) / 2;
  else return "";
  let tekst = tekstLiczby(n, limit.calkowita);
  if (miesciSie(pole, tekst) === true) return tekst;
  if (limit.typ === "pm") tekst = tekstLiczby(0, limit.calkowita);
  else if (limit.typ === "max") tekst = tekstLiczby(Math.min(n, limit.wartosc), limit.calkowita);
  else if (limit.typ === "min") tekst = tekstLiczby(Math.max(n, limit.wartosc), limit.calkowita);
  else tekst = tekstLiczby(Math.min(limit.max, Math.max(limit.min, n)), limit.calkowita);
  return miesciSie(pole, tekst) === true ? tekst : "";
}

export function miesciSie(pole, wartosc) {
  if (wartosc == null || String(wartosc).trim() === "") return null;
  const limit = pole.limit;
  if (!limit) return null;
  if (limit.typ === "wizualny") return wartosc === "spełnia";
  if (limit.typ === "producent") return wartosc === "zgodny z zaleceniem producenta";
  const n = parsujLiczbe(wartosc);
  if (n == null) return false;
  if (limit.typ === "schodek") return n >= 0 && n <= limit.wartosc;
  if (limit.typ === "max") return n <= limit.wartosc;
  if (limit.typ === "min") return n >= limit.wartosc;
  if (limit.typ === "pm") return Math.abs(n) <= limit.wartosc + 1e-9;
  if (limit.typ === "zakres") return n >= limit.min - 1e-9 && n <= limit.max + 1e-9;
  return null;
}

export function rodzajPola(pole) {
  if (pole.limit?.typ === "wizualny") return "wizualny";
  if (pole.limit?.typ === "producent") return "producent";
  return "liczba";
}

export function wstawPropozycje(pola) {
  const wynik = {};
  for (const pole of pola) {
    if (pole.wariant && !pole.wariantGlowny) {
      wynik[pole.id] = { w: "", p: false };
      continue;
    }
    wynik[pole.id] = { w: wartoscPropozycji(pole), p: true };
  }
  return wynik;
}

export function wyliczStatus(pola, zadany) {
  const values = Object.values(pola || {});
  const anyP = values.some((item) => item?.p && String(item.w ?? "").trim());
  const anyW = values.some((item) => String(item?.w ?? "").trim());
  if (zadany === "zatwierdzony" && !anyP && anyW) return "zatwierdzony";
  if (anyP) return "propozycja";
  if (!anyW) return "pusty";
  return "roboczy";
}
