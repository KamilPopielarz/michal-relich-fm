import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { miesciSie } from "./ocena.js";
import { OKRESY, PODSTAWA_PRAWNA } from "./katalog.js";

const A4 = [595.28, 841.89];
const MARGIN = 46;
const BLACK = rgb(0, 0, 0);

function wrap(text, font, size, width) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= width) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  return lines;
}

function ocenaTekst(pole, wartosc) {
  const wynik = miesciSie(pole, wartosc);
  if (wynik == null) return "—";
  return wynik ? "spełnia" : "poza kryterium";
}

export async function buildPdf({ fontRegular, fontBold, logo, protokol }) {
  if (protokol.status !== "zatwierdzony") {
    throw new Error("PDF do podpisu jest dostępny po zatwierdzeniu wyniku pomiaru.");
  }

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const regular = await doc.embedFont(fontRegular, { subset: true });
  const bold = await doc.embedFont(fontBold, { subset: true });
  doc.setTitle("Protokół testów podstawowych");
  doc.setLanguage("pl-PL");
  doc.setAuthor(protokol.osoba || "");
  doc.setCreator("michal-relich-fm");
  doc.setProducer("michal-relich-fm");
  doc.setSubject("Protokół testów podstawowych bez podpisu kwalifikowanego");

  const pages = [];
  const width = A4[0] - MARGIN * 2;
  let page = doc.addPage(A4);
  pages.push(page);
  let y = A4[1] - MARGIN;

  function newPage() {
    page = doc.addPage(A4);
    pages.push(page);
    y = A4[1] - MARGIN;
  }

  function ensure(height) {
    if (y - height < MARGIN + 28) newPage();
  }

  function text(value, { font = regular, size = 9, x = MARGIN, gap = 3 } = {}) {
    const lines = wrap(value, font, size, width);
    const block = lines.length * (size + 2) + gap;
    ensure(block);
    for (const line of lines) {
      page.drawText(line, { x, y: y - size, size, font, color: BLACK });
      y -= size + 2;
    }
    y -= gap;
  }

  if (logo) {
    const image = await doc.embedPng(logo);
    const logoHeight = 32;
    const logoWidth = (image.width / image.height) * logoHeight;
    ensure(logoHeight + 8);
    page.drawImage(image, { x: MARGIN, y: y - logoHeight, width: logoWidth, height: logoHeight });
    y -= logoHeight + 10;
  }

  text("PROTOKÓŁ TESTÓW PODSTAWOWYCH", { font: bold, size: 14, gap: 8 });
  text(PODSTAWA_PRAWNA, { size: 8, gap: 8 });
  text(`Urządzenie: ${protokol.modulNazwa}`, { font: bold, size: 11 });
  text(`Placówka: ${protokol.placowka || "—"}`);
  text(`Model: ${protokol.model || "—"}    Numer: ${protokol.numer || "—"}`);
  text(`Data badania: ${protokol.dataBadania || "—"}    Okres: ${OKRESY[protokol.okres] || protokol.okres}`);
  text(`Osoba wykonująca: ${protokol.osoba || "—"}`);
  if (protokol.opcjeOpis) text(protokol.opcjeOpis, { size: 8 });
  text(
    "Wartości poniżej zostały zatwierdzone przez osobę wykonującą jako wynik pomiaru. Aplikacja nie wykonuje pomiaru i nie składa podpisu.",
    { size: 8, gap: 8 }
  );

  const col = { lp: 28, nazwa: 168, kryterium: 120, wynik: 78, ocena: 70 };
  const tableWidth = col.lp + col.nazwa + col.kryterium + col.wynik + col.ocena;

  function row(cells, header = false) {
    const font = header ? bold : regular;
    const size = header ? 8 : 8;
    const wrapped = [
      wrap(cells[0], font, size, col.lp - 4),
      wrap(cells[1], font, size, col.nazwa - 6),
      wrap(cells[2], font, size, col.kryterium - 6),
      wrap(cells[3], font, size, col.wynik - 6),
      wrap(cells[4], font, size, col.ocena - 6),
    ];
    const lines = Math.max(...wrapped.map((item) => item.length));
    const height = lines * 11 + 8;
    ensure(height);
    const top = y;
    page.drawRectangle({
      x: MARGIN,
      y: top - height,
      width: tableWidth,
      height,
      borderColor: BLACK,
      borderWidth: 0.6,
    });
    let x = MARGIN;
    const widths = [col.lp, col.nazwa, col.kryterium, col.wynik, col.ocena];
    wrapped.forEach((item, index) => {
      if (index > 0) {
        page.drawLine({
          start: { x, y: top },
          end: { x, y: top - height },
          thickness: 0.4,
          color: BLACK,
        });
      }
      item.forEach((line, lineIndex) => {
        page.drawText(line, {
          x: x + 3,
          y: top - 12 - lineIndex * 11,
          size,
          font,
          color: BLACK,
        });
      });
      x += widths[index];
    });
    y -= height;
  }

  row(["Lp.", "Test i źródło", "Kryterium", "Wynik", "Ocena"], true);
  for (const pole of protokol.pola) {
    const wartosc = pole.wartosc ? `${pole.wartosc}${pole.jednostka ? ` ${pole.jednostka}` : ""}` : "—";
    row([
      pole.lp,
      `${pole.nazwa}. ${pole.zrodlo}`,
      `${pole.kryterium}. ${pole.czestotliwosc}`,
      wartosc,
      ocenaTekst(pole, pole.wartosc),
    ]);
  }

  if (protokol.uwagi) {
    y -= 8;
    text(`Uwagi: ${protokol.uwagi}`, { size: 9 });
  }

  y -= 12;
  ensure(118);
  text("Miejsce na podpis kwalifikowany", { font: bold, size: 10, gap: 4 });
  text("Puste pole. Podpis PAdES składa się na tym pliku poza aplikacją. Certyfikat nie jest dołączony.", {
    size: 8,
    gap: 6,
  });
  const boxTop = y;
  const boxHeight = 68;
  page.drawRectangle({
    x: MARGIN,
    y: boxTop - boxHeight,
    width: 240,
    height: boxHeight,
    borderColor: BLACK,
    borderWidth: 0.8,
  });
  y = boxTop - boxHeight - 8;

  pages.forEach((item, index) => {
    item.drawText(`Dokument bez podpisu kwalifikowanego.  ${index + 1} / ${pages.length}`, {
      x: MARGIN,
      y: 24,
      size: 8,
      font: regular,
      color: BLACK,
    });
  });

  return doc.save();
}
