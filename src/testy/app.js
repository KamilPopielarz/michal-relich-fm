import { miesciSie, rodzajPola, wstawPropozycje, wyliczStatus } from "./ocena.js";
import {
  DOPISEK,
  MODULY,
  OKRESY,
  PODSTAWA_PRAWNA,
  domyslneOpcje,
  domyslnyOkres,
  modulPoId,
  okresyModulu,
  opcjeWidoczne,
  polaProtokolu,
} from "./katalog.js";

const app = document.querySelector("#app");
const fontRegular = fetch("/fonts/LiberationSerif-Regular.ttf").then((response) => response.arrayBuffer());
const fontBold = fetch("/fonts/LiberationSerif-Bold.ttf").then((response) => response.arrayBuffer());
const logoMono = fetch("/logo-dawkomierz-mono.png").then((response) => response.arrayBuffer());

const state = {
  sesja: false,
  gotowe: false,
  aparaty: [],
  aparatId: "",
  historia: [],
  draft: null,
  zapisany: "",
  blad: "",
  info: "",
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    method: options.method || "GET",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: options.body == null ? undefined : JSON.stringify(options.body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.blad || "Operacja nie powiodła się.");
  return data;
}

function aparatBiezacy() {
  return state.aparaty.find((item) => item.id === state.aparatId) || null;
}

function pustySzkic(aparat) {
  const opcje = domyslneOpcje(aparat.modul);
  const okres = domyslnyOkres(aparat.modul, opcje);
  const pola = {};
  for (const pole of polaProtokolu(aparat.modul, opcje, okres)) pola[pole.id] = { w: "", p: false };
  return {
    id: null,
    aparatId: aparat.id,
    okres,
    dataBadania: "",
    opcje,
    pola,
    zadanie: "pusty",
    osoba: "",
    uwagi: "",
  };
}

function statusSzkicu() {
  if (!state.draft) return "pusty";
  return wyliczStatus(state.draft.pola, state.draft.zadanie);
}

function sygnatura() {
  if (!state.draft) return "";
  const { zadanie, ...reszta } = state.draft;
  return JSON.stringify({ ...reszta, status: statusSzkicu() });
}

function czysty() {
  state.zapisany = sygnatura();
}

function brudny() {
  return state.draft && sygnatura() !== state.zapisany;
}

function przeliczPola() {
  const aparat = aparatBiezacy();
  const draft = state.draft;
  const pola = {};
  for (const pole of polaProtokolu(aparat.modul, draft.opcje, draft.okres)) {
    pola[pole.id] = draft.pola[pole.id] || { w: "", p: false };
  }
  draft.pola = pola;
  if (!okresyModulu(aparat.modul, draft.opcje).includes(draft.okres)) {
    draft.okres = domyslnyOkres(aparat.modul, draft.opcje);
    return przeliczPola();
  }
  draft.zadanie = "roboczy";
}

function wejscie() {
  app.innerHTML = `
    <header class="testy-bar">
      <a href="/">Michał Relich</a>
      <span>Testy podstawowe</span>
    </header>
    <main class="wejscie">
      <form id="haslo-form">
        <h1 class="font-display text-[1.8rem]">Wejście</h1>
        <p>Protokoły są tylko dla Michała Relicha. Hasło nie jest zapisane w stronie.</p>
        <label>Hasło
          <input name="haslo" type="password" autocomplete="current-password" required />
        </label>
        <button type="submit">Wejdź</button>
        <p class="blad" role="alert">${esc(state.blad)}</p>
      </form>
    </main>`;
}

function poleHtml(pole) {
  const wartosc = state.draft.pola[pole.id] || { w: "", p: false };
  const rodzaj = rodzajPola(pole);
  const ocena = miesciSie(pole, wartosc.w);
  const ocenaTekst = ocena == null ? "" : ocena ? "w kryterium" : "poza kryterium";
  let kontrolka = "";
  if (rodzaj === "wizualny") {
    kontrolka = `<select data-pole="${esc(pole.id)}" aria-label="Wynik: ${esc(pole.nazwa)}">
      <option value=""${wartosc.w === "" ? " selected" : ""}></option>
      <option value="spełnia"${wartosc.w === "spełnia" ? " selected" : ""}>spełnia</option>
      <option value="nie spełnia"${wartosc.w === "nie spełnia" ? " selected" : ""}>nie spełnia</option>
    </select>`;
  } else if (rodzaj === "producent") {
    kontrolka = `<select data-pole="${esc(pole.id)}" aria-label="Wynik: ${esc(pole.nazwa)}">
      <option value=""${wartosc.w === "" ? " selected" : ""}></option>
      <option value="zgodny z zaleceniem producenta"${wartosc.w === "zgodny z zaleceniem producenta" ? " selected" : ""}>zgodny z zaleceniem producenta</option>
      <option value="niezgodny z zaleceniem producenta"${wartosc.w === "niezgodny z zaleceniem producenta" ? " selected" : ""}>niezgodny z zaleceniem producenta</option>
    </select>`;
  } else {
    kontrolka = `<input data-pole="${esc(pole.id)}" inputmode="decimal" value="${esc(wartosc.w)}" aria-label="Wynik: ${esc(pole.nazwa)}" />`;
  }
  return `
    ${pole.przed ? `<tr><td colspan="4"><p class="uwaga-testu">${esc(pole.przed)}</p></td></tr>` : ""}
    <tr class="${wartosc.p ? "jest-propozycja" : ""}">
      <td>${esc(pole.lp)}</td>
      <td>
        <strong>${esc(pole.nazwa)}</strong>
        <p class="zrodlo">${esc(pole.opis)}</p>
        <p class="zrodlo">${esc(pole.zrodlo)}</p>
      </td>
      <td>${esc(pole.kryterium)}<br />${esc(pole.czestotliwosc)}</td>
      <td>
        ${kontrolka}
        ${pole.jednostka ? `<span class="zrodlo">${esc(pole.jednostka)}</span>` : ""}
        <span class="znacznik" ${wartosc.p ? "" : "hidden"}>propozycja, nie pomiar</span>
        <span class="zrodlo">${esc(ocenaTekst)}</span>
      </td>
    </tr>`;
}

function protokolHtml(aparat) {
  const draft = state.draft;
  const modul = modulPoId(aparat.modul);
  const status = statusSzkicu();
  const pola = polaProtokolu(aparat.modul, draft.opcje, draft.okres);
  const okresy = okresyModulu(aparat.modul, draft.opcje);
  const opcje = opcjeWidoczne(aparat.modul, draft.opcje);
  const pdfGotowy = status === "zatwierdzony" && !brudny();
  return `
    <article class="arkusz" id="protokol">
      <h2>Protokół testów podstawowych</h2>
      <p class="podstawa">${esc(PODSTAWA_PRAWNA)}</p>
      <p class="dopisek">${esc(DOPISEK)}</p>
      <p class="dopisek">${esc(modul.uwagi)}</p>
      ${
        status === "propozycja"
          ? `<p class="baner" id="baner">To nie jest wynik pomiaru. Wartości są propozycją w granicach dopuszczalnych i czekają na poprawkę. Zatwierdź je dopiero po wpisaniu własnego wyniku.</p>`
          : `<p class="baner" id="baner" hidden></p>`
      }
      <div class="meta">
        <label>Placówka<input value="${esc(aparat.placowka)}" disabled /></label>
        <label>Model<input value="${esc(aparat.model)}" disabled /></label>
        <label>Numer<input value="${esc(aparat.numer)}" disabled /></label>
        <label>Rodzaj<input value="${esc(modul.nazwa)}" disabled /></label>
        <label>Data badania<input data-adm="dataBadania" type="text" inputmode="numeric" placeholder="RRRR-MM-DD" pattern="\\d{4}-\\d{2}-\\d{2}" value="${esc(draft.dataBadania)}" /></label>
        <label>Okres
          <select data-adm="okres">
            ${okresy.map((okres) => `<option value="${esc(okres)}"${okres === draft.okres ? " selected" : ""}>${esc(OKRESY[okres])}</option>`).join("")}
          </select>
        </label>
        <label>Osoba wykonująca<input data-adm="osoba" value="${esc(draft.osoba)}" /></label>
      </div>
      ${opcje
        .map(
          (opcja) => `<label class="opcje">${esc(opcja.etykieta)}
            <select data-opcja="${esc(opcja.id)}">
              ${opcja.wybor
                .map(
                  (wybor) =>
                    `<option value="${esc(wybor.id)}"${draft.opcje[opcja.id] === wybor.id ? " selected" : ""}>${esc(wybor.etykieta)}</option>`
                )
                .join("")}
            </select>
          </label>`
        )
        .join("")}
      <table class="tabela">
        <thead><tr><th>Lp.</th><th>Test</th><th>Kryterium i częstość</th><th>Wynik</th></tr></thead>
        <tbody>${pola.map(poleHtml).join("")}</tbody>
      </table>
      <label class="opcje">Uwagi, poza tabelą rozporządzenia
        <textarea data-adm="uwagi" rows="3">${esc(draft.uwagi)}</textarea>
      </label>
      <p id="status-protokolu">Stan: ${esc(etykietaStatusu(status))}${brudny() ? ", niezapisane" : ""}</p>
      <div class="akcje">
        <button type="button" id="propozycja">Wstaw wartości w granicach dopuszczalnych</button>
        <button type="button" id="zapis">Zapisz protokół</button>
        <button type="button" id="zatwierdz">Zatwierdzam jako wynik pomiaru</button>
        <button type="button" id="pdf" ${pdfGotowy ? "" : "disabled"}>Pobierz PDF do podpisu</button>
      </div>
      <p class="dopisek" id="pdf-info">${
        pdfGotowy
          ? "Plik nie zawiera podpisu. Podpis kwalifikowany składa się na nim poza tą aplikacją."
          : "PDF do podpisu jest dostępny po zatwierdzeniu i zapisaniu wyniku. Propozycja nie jest pomiarem."
      }</p>
      <div class="podpis">
        <p>Miejsce na podpis kwalifikowany zostaje puste w pliku PDF.</p>
        <div class="ramka" aria-hidden="true"></div>
      </div>
      <p class="blad" role="alert">${esc(state.blad)}</p>
    </article>`;
}

function etykietaStatusu(status) {
  return {
    pusty: "pusty protokół",
    roboczy: "wersja robocza",
    propozycja: "propozycja, nie pomiar",
    zatwierdzony: "zatwierdzony wynik pomiaru",
  }[status];
}

function pulpit() {
  const aparat = aparatBiezacy();
  app.innerHTML = `
    <header class="testy-bar">
      <a href="/">Strona</a>
      <strong>Testy podstawowe</strong>
      <button type="button" id="wyjscie">Wyloguj</button>
    </header>
    <main class="pulpit">
      <aside class="panel">
        <h2 class="font-display text-[1.45rem]">Aparaty</h2>
        <form id="aparat-form">
          <label>Placówka<input name="placowka" required maxlength="160" placeholder="wpisujesz sam" /></label>
          <label>Model<input name="model" required maxlength="160" /></label>
          <label>Numer<input name="numer" required maxlength="80" /></label>
          <label>Rodzaj
            <select name="modul">
              ${MODULY.map((modul) => `<option value="${esc(modul.id)}">${esc(modul.nazwa)}</option>`).join("")}
            </select>
          </label>
          <button type="submit">Zapamiętaj aparat</button>
        </form>
        <ul class="lista">
          ${state.aparaty
            .map(
              (item) => `<li><button type="button" data-aparat="${esc(item.id)}" aria-current="${item.id === state.aparatId}">
                <strong>${esc(item.model)}</strong><br />${esc(item.placowka)} · ${esc(item.numer)}
              </button></li>`
            )
            .join("")}
        </ul>
        ${
          aparat
            ? `<button type="button" id="usun-aparat">Usuń aparat i jego historię</button>
               <h2 class="font-display text-[1.3rem]">Historia</h2>
               <button type="button" id="nowy">Nowy pusty protokół</button>
               <ul class="lista">
                 ${state.historia
                   .map(
                     (item) => `<li><button type="button" data-protokol="${esc(item.id)}" aria-current="${state.draft?.id === item.id}">
                       ${esc(item.data_badania)} · ${esc(OKRESY[item.okres] || item.okres)}<br />${esc(etykietaStatusu(item.status))}
                     </button></li>`
                   )
                   .join("")}
               </ul>`
            : ""
        }
        <p class="blad" role="alert">${esc(state.blad && !state.draft ? state.blad : "")}</p>
      </aside>
      ${aparat && state.draft ? protokolHtml(aparat) : `<section class="panel"><p>Dodaj aparat. Protokół otwiera się pusty.</p></section>`}
    </main>`;
}

function rysuj() {
  if (!state.gotowe) {
    app.innerHTML = `<main class="wejscie"><p>Wczytywanie…</p></main>`;
    return;
  }
  if (!state.sesja) wejscie();
  else pulpit();
}

function odswiezPasek() {
  const status = statusSzkicu();
  const el = document.querySelector("#status-protokolu");
  const pdf = document.querySelector("#pdf");
  const info = document.querySelector("#pdf-info");
  const baner = document.querySelector("#baner");
  if (el) el.textContent = `Stan: ${etykietaStatusu(status)}${brudny() ? ", niezapisane" : ""}`;
  const gotowy = status === "zatwierdzony" && !brudny();
  if (pdf) pdf.disabled = !gotowy;
  if (info) {
    info.textContent = gotowy
      ? "Plik nie zawiera podpisu. Podpis kwalifikowany składa się na nim poza tą aplikacją."
      : "PDF do podpisu jest dostępny po zatwierdzeniu i zapisaniu wyniku. Propozycja nie jest pomiarem.";
  }
  if (baner) {
    baner.hidden = status !== "propozycja";
    baner.textContent =
      "To nie jest wynik pomiaru. Wartości są propozycją w granicach dopuszczalnych i czekają na poprawkę. Zatwierdź je dopiero po wpisaniu własnego wyniku.";
  }
}

async function wczytajAparaty() {
  const data = await api("/api/testy/aparaty");
  state.aparaty = data.aparaty;
}

async function wczytajHistorie() {
  if (!state.aparatId) {
    state.historia = [];
    return;
  }
  const data = await api(`/api/testy/protokoly?aparat=${encodeURIComponent(state.aparatId)}`);
  state.historia = data.protokoly;
}

function zastosujZapis(protokol) {
  state.draft = {
    id: protokol.id,
    aparatId: protokol.aparat_id,
    okres: protokol.okres,
    dataBadania: protokol.data_badania,
    opcje: protokol.opcje,
    pola: protokol.pola,
    zadanie: protokol.status,
    osoba: protokol.osoba,
    uwagi: protokol.uwagi,
  };
  czysty();
}

async function zapisz() {
  const draft = state.draft;
  const body = {
    aparatId: draft.aparatId,
    okres: draft.okres,
    dataBadania: draft.dataBadania,
    opcje: draft.opcje,
    pola: draft.pola,
    status: draft.zadanie,
    osoba: draft.osoba,
    uwagi: draft.uwagi,
  };
  const data = draft.id
    ? await api(`/api/testy/protokoly/${draft.id}`, { method: "PUT", body })
    : await api("/api/testy/protokoly", { method: "POST", body });
  zastosujZapis(data.protokol);
  await wczytajHistorie();
}

app.addEventListener("submit", async (event) => {
  event.preventDefault();
  state.blad = "";
  try {
    if (event.target.id === "haslo-form") {
      const haslo = new FormData(event.target).get("haslo");
      await api("/api/testy/sesja", { method: "POST", body: { haslo } });
      state.sesja = true;
      await wczytajAparaty();
      rysuj();
      return;
    }
    if (event.target.id === "aparat-form") {
      const form = new FormData(event.target);
      const data = await api("/api/testy/aparaty", {
        method: "POST",
        body: {
          placowka: form.get("placowka"),
          model: form.get("model"),
          numer: form.get("numer"),
          modul: form.get("modul"),
        },
      });
      await wczytajAparaty();
      state.aparatId = data.aparat.id;
      state.draft = pustySzkic(data.aparat);
      czysty();
      await wczytajHistorie();
      state.blad = "";
      rysuj();
    }
  } catch (error) {
    state.blad = error.message;
    rysuj();
  }
});

app.addEventListener("click", async (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  state.blad = "";
  try {
    if (target.id === "wyjscie") {
      await api("/api/testy/sesja", { method: "DELETE" });
      state.sesja = false;
      state.aparaty = [];
      state.draft = null;
      rysuj();
      return;
    }
    if (target.dataset.aparat) {
      state.aparatId = target.dataset.aparat;
      state.draft = pustySzkic(aparatBiezacy());
      czysty();
      await wczytajHistorie();
      rysuj();
      return;
    }
    if (target.id === "nowy" && aparatBiezacy()) {
      state.draft = pustySzkic(aparatBiezacy());
      czysty();
      rysuj();
      return;
    }
    if (target.dataset.protokol) {
      const data = await api(`/api/testy/protokoly/${target.dataset.protokol}`);
      zastosujZapis(data.protokol);
      rysuj();
      return;
    }
    if (target.id === "usun-aparat") {
      if (!confirm("Usunąć aparat razem z historią protokołów?")) return;
      await api(`/api/testy/aparaty/${state.aparatId}`, { method: "DELETE" });
      state.aparatId = "";
      state.draft = null;
      await wczytajAparaty();
      state.historia = [];
      rysuj();
      return;
    }
    if (target.id === "propozycja") {
      const aparat = aparatBiezacy();
      const pola = polaProtokolu(aparat.modul, state.draft.opcje, state.draft.okres);
      state.draft.pola = wstawPropozycje(pola);
      state.draft.zadanie = "roboczy";
      rysuj();
      document.querySelector("#protokol")?.scrollIntoView({ block: "start" });
      return;
    }
    if (target.id === "zatwierdz") {
      for (const pole of Object.values(state.draft.pola)) pole.p = false;
      state.draft.zadanie = "zatwierdzony";
      if (statusSzkicu() !== "zatwierdzony") {
        state.blad = "Wpisz wynik, zanim go zatwierdzisz.";
        state.draft.zadanie = "roboczy";
        rysuj();
        return;
      }
      await zapisz();
      rysuj();
      return;
    }
    if (target.id === "zapis") {
      await zapisz();
      rysuj();
      return;
    }
    if (target.id === "pdf") {
      await pobierzPdf();
    }
  } catch (error) {
    state.blad = error.message;
    rysuj();
  }
});

app.addEventListener("input", (event) => {
  const el = event.target;
  if (!state.draft) return;
  if (el.dataset.pole) {
    state.draft.pola[el.dataset.pole] = { w: el.value, p: false };
    state.draft.zadanie = "roboczy";
    const row = el.closest("tr");
    row?.classList.remove("jest-propozycja");
    const znacznik = row?.querySelector(".znacznik");
    if (znacznik) znacznik.hidden = true;
    odswiezPasek();
  }
  if (el.dataset.adm && el.dataset.adm !== "okres") {
    state.draft[el.dataset.adm] = el.value;
    if (state.draft.zadanie === "zatwierdzony") state.draft.zadanie = "roboczy";
    odswiezPasek();
  }
});

app.addEventListener("change", (event) => {
  const el = event.target;
  if (!state.draft) return;
  if (el.dataset.pole) {
    state.draft.pola[el.dataset.pole] = { w: el.value, p: false };
    state.draft.zadanie = "roboczy";
    rysuj();
    return;
  }
  if (el.dataset.adm === "okres") {
    state.draft.okres = el.value;
    przeliczPola();
    rysuj();
    return;
  }
  if (el.dataset.opcja) {
    const nastepne = { ...state.draft.opcje, [el.dataset.opcja]: el.value };
    const aparat = aparatBiezacy();
    const widoczne = opcjeWidoczne(aparat.modul, nastepne);
    const opcje = {};
    for (const opcja of widoczne) opcje[opcja.id] = nastepne[opcja.id] || opcja.wybor[0].id;
    state.draft.opcje = opcje;
    przeliczPola();
    rysuj();
  }
});

async function pobierzPdf() {
  const { buildPdf } = await import("./pdf.js");
  const aparat = aparatBiezacy();
  const modul = modulPoId(aparat.modul);
  const pola = polaProtokolu(aparat.modul, state.draft.opcje, state.draft.okres).map((pole) => ({
    ...pole,
    wartosc: state.draft.pola[pole.id]?.w || "",
  }));
  const opcjeOpis = opcjeWidoczne(aparat.modul, state.draft.opcje)
    .map((opcja) => {
      const wybor = opcja.wybor.find((item) => item.id === state.draft.opcje[opcja.id]);
      return `${opcja.etykieta}: ${wybor ? wybor.etykieta : ""}`;
    })
    .join(". ");
  const bytes = await buildPdf({
    fontRegular: await fontRegular,
    fontBold: await fontBold,
    logo: await logoMono,
    protokol: {
      status: "zatwierdzony",
      modulNazwa: modul.nazwa,
      placowka: aparat.placowka,
      model: aparat.model,
      numer: aparat.numer,
      dataBadania: state.draft.dataBadania,
      okres: state.draft.okres,
      osoba: state.draft.osoba,
      uwagi: state.draft.uwagi,
      opcjeOpis,
      pola,
    },
  });
  const blob = new Blob([bytes], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `testy-podstawowe-${state.draft.dataBadania || "protokol"}.pdf`;
  link.click();
  URL.revokeObjectURL(link.href);
}

const sesja = await api("/api/testy/sesja").catch((error) => {
  state.blad = error.message.includes("skonfigurowane") ? error.message : "";
  return { ok: false };
});
state.sesja = sesja.ok === true;
state.gotowe = true;
if (state.sesja) {
  try {
    await wczytajAparaty();
  } catch (error) {
    state.blad = error.message;
  }
}
rysuj();
