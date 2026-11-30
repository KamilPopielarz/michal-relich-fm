export const PODSTAWA_PRAWNA =
  "Rozporządzenie Ministra Zdrowia z dnia 12 grudnia 2022 r. w sprawie testów eksploatacyjnych urządzeń radiologicznych i urządzeń pomocniczych (Dz.U. poz. 2759), załącznik nr 1, testy podstawowe.";

export const DOPISEK =
  "Tabele testów podstawowych przeszły do tego rozporządzenia z dawnego rozporządzenia o warunkach bezpiecznego stosowania promieniowania jonizującego z 2011 r. Rozporządzenie z 11 stycznia 2023 r. (Dz.U. poz. 195, zm. Dz.U. 2024 poz. 1470) tych tabel nie zawiera. Protokół nie obejmuje testów specjalistycznych, radioterapii ani urządzeń pomocniczych z załącznika nr 2.";

export const OKRESY = {
  dzien: "Dzienny",
  tydzien: "Tygodniowy",
  miesiac: "Miesięczny",
  kwartal: "Kwartalny",
  polrocze: "Półroczny",
  "po-spec": "6 miesięcy po testach specjalistycznych",
  rok: "Roczny",
  producent: "Według zaleceń producenta",
};

const KOLEJNOSC_OKRESOW = ["miesiac", "kwartal", "polrocze", "po-spec", "tydzien", "dzien", "rok", "producent"];

function pole(sekcja, modulId, lp, spec) {
  return {
    id: spec.id || `${modulId}-${lp}`,
    lp,
    nazwa: spec.nazwa,
    opis: spec.opis,
    kryterium: spec.kryterium,
    czestotliwosc: spec.czestotliwosc,
    okres: spec.okres,
    limit: spec.limit,
    jednostka: spec.jednostka || "",
    przed: spec.przed || "",
    gdy: spec.gdy || null,
    wariant: spec.wariant || "",
    wariantGlowny: Boolean(spec.wariantGlowny),
    znacznik: spec.znacznik || "",
    zrodlo: `Dz.U. 2022 poz. 2759, załącznik nr 1, ${sekcja}, lp. ${lp}`,
  };
}

const wiz = { typ: "wizualny" };
const prod = { typ: "producent" };

const RTG_A = "I.1 radiografia ogólna analogowa";
const RTG_C = "I.1 radiografia ogólna cyfrowa";
const FLU = "I.1 fluoroskopia";
const TK = "I.1 tomografia komputerowa";
const CBCT = "I.1 stomatologiczna tomografia komputerowa wiązki stożkowej";
const MAM_A = "I.1 mammografia analogowa";
const MAM_C = "I.1 mammografia cyfrowa";
const STO = "I.1 stomatologia";
const DXA = "I.1 densytometria kostna";
const AKT = "II.1 mierniki aktywności bezwzględnej";
const JOD = "II.1 zestaw do pomiaru jodochwytności tarczycy";
const INV = "II.1 liczniki scyntylacyjne in vitro";
const SON = "II.1 sondy do pomiarów śródoperacyjnych";
const GAM = "II.1 planarne kamery scyntylacyjne";
const SPE = "II.1 kamery SPECT i SPECT/CT";
const PET = "II.1 skanery PET i PET/CT";

const detektor = {
  id: "detektor",
  etykieta: "System obrazowania",
  wybor: [
    { id: "DR", etykieta: "DR — radiografia cyfrowa bezpośrednia" },
    { id: "CR", etykieta: "CR — radiografia cyfrowa pośrednia" },
  ],
};

const rtgAnalogPola = [
  pole(RTG_A, "rtg-analog", "1.1", {
    nazwa: "Geometria. Zgodność pola promieniowania z polem świetlnym",
    opis: "Suma odległości między odpowiednimi krawędziami pola świetlnego i pola promieniowania, osobno wzdłuż każdej z dwóch prostopadłych osi symetrii pola, w odniesieniu do odległości ognisko lampy–płaszczyzna pola świetlnego.",
    kryterium: "maksymalnie 3%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "max", wartosc: 3 },
    jednostka: "%",
  }),
  pole(RTG_A, "rtg-analog", "1.2", {
    nazwa: "Geometria. Zgodność pola promieniowania z polem świetlnym",
    opis: "Suma odległości z punktu 1.1 w odniesieniu do odległości ognisko–rejestrator obrazu.",
    kryterium: "maksymalnie 4%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "max", wartosc: 4 },
    jednostka: "%",
  }),
  pole(RTG_A, "rtg-analog", "2.1", {
    nazwa: "Powtarzalność ekspozycji. Kerma w powietrzu",
    opis: "Dla ekspozycji z fantomem równoważnym standardowemu pacjentowi, przy klinicznie stosowanych parametrach, odchylenie zmierzonej kermy w powietrzu od wartości odniesienia.",
    kryterium: "±20%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "%",
    przed: "Wykonać jeden z testów 2.1 albo 2.2. Do testu 2.2 stosować kasetę testową.",
    wariant: "exp-a",
    wariantGlowny: true,
  }),
  pole(RTG_A, "rtg-analog", "2.2", {
    nazwa: "Powtarzalność ekspozycji. Gęstość optyczna",
    opis: "Dla obrazu fantomu schodkowego, przy klinicznie stosowanych parametrach, odchylenie gęstości optycznej na polu kryterialnym od wartości odniesienia.",
    kryterium: "±0,20",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 0.2 },
    jednostka: "",
    wariant: "exp-a",
  }),
  pole(RTG_A, "rtg-analog", "3", {
    nazwa: "Rozdzielczość wysoko- i niskokontrastowa",
    opis: "Na obrazie obiektu testowego ze wzorami do oceny rozdzielczości, przy klinicznie stosowanych parametrach. Do testu stosować kasetę testową.",
    kryterium: "wizualnie nie gorsza niż wartość odniesienia",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(RTG_A, "rtg-analog", "4.1", {
    nazwa: "Kratka przeciwrozproszeniowa. Kratka ruchoma",
    opis: "Ekspozycja kratki ruchomej przy najkrótszym klinicznie stosowanym czasie i odpowiadającym mu wysokim napięciu, przy gęstości optycznej na środku obrazu 0,9–1,4 (wliczając tło). Test dla wszystkich klinicznych odległości ognisko–rejestrator, największą kasetą z jednorodnym ekranem wzmacniającym.",
    kryterium: "na obrazie nie są widoczne linie kratki",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: wiz,
  }),
  pole(RTG_A, "rtg-analog", "4.2", {
    nazwa: "Kratka przeciwrozproszeniowa. Kratka stacjonarna",
    opis: "Ekspozycja kratki stacjonarnej przy wysokim napięciu możliwie najbliższym 50 kV i gęstości optycznej na środku obrazu 0,9–1,4 (wliczając tło).",
    kryterium: "na obrazie nie są widoczne znaczące artefakty",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: wiz,
  }),
  pole(RTG_A, "rtg-analog", "4.3", {
    nazwa: "Kratka przeciwrozproszeniowa. Gęstość przy brzegach",
    opis: "Dla kierunku prostopadłego do listków kratki odchylenie gęstości optycznych przy brzegach obrazu od gęstości optycznej na środku obrazu.",
    kryterium: "±30%",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: { typ: "pm", wartosc: 30 },
    jednostka: "%",
  }),
  pole(RTG_A, "rtg-analog", "5.1", {
    nazwa: "AEC. Zmiana wysokiego napięcia",
    opis: "Odchylenie gęstości optycznych na środku obrazów fantomu równoważnego standardowemu pacjentowi, dla najniższej i najwyższej klinicznej wartości wysokiego napięcia, od wartości średniej. Kaseta testowa. Średnia gęstość optyczna obrazów 0,9–1,4 (wliczając tło). Komora lub kombinacja komór najczęściej stosowana klinicznie.",
    kryterium: "±0,15",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 0.15 },
    jednostka: "",
  }),
  pole(RTG_A, "rtg-analog", "5.2", {
    nazwa: "AEC. Zmiana grubości fantomu",
    opis: "Odchylenie gęstości optycznych na środku obrazów fantomu równoważnego standardowemu pacjentowi oraz fantomu o innej grubości z tego samego materiału, przy tej samej najczęściej stosowanej wartości wysokiego napięcia, od wartości średniej.",
    kryterium: "±0,30",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 0.3 },
    jednostka: "",
  }),
  pole(RTG_A, "rtg-analog", "5.3", {
    nazwa: "AEC. Zmiana natężenia prądu",
    opis: "Odchylenie gęstości optycznych na środku obrazów fantomu równoważnego standardowemu pacjentowi, dla jednakowych ustawień AEC, przy najniższej i najwyższej klinicznej wartości czasu ekspozycji, od wartości średniej.",
    kryterium: "±0,15",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 0.15 },
    jednostka: "",
  }),
  pole(RTG_A, "rtg-analog", "5.4", {
    nazwa: "AEC. Czułość komór",
    opis: "Odchylenie gęstości optycznych na środku obrazów fantomu równoważnego standardowemu pacjentowi, dla każdej z komór AEC, od wartości średniej.",
    kryterium: "±0,30",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 0.3 },
    jednostka: "",
  }),
];

const rtgCyfrowaPola = [
  pole(RTG_C, "rtg-cyfrowa", "1.1", {
    nazwa: "Geometria. Zgodność pola promieniowania z polem świetlnym",
    opis: "Suma odległości między odpowiednimi krawędziami pola świetlnego i pola promieniowania, osobno wzdłuż każdej z dwóch prostopadłych osi symetrii pola, w odniesieniu do odległości ognisko lampy–płaszczyzna pola świetlnego.",
    kryterium: "maksymalnie 3%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "max", wartosc: 3 },
    jednostka: "%",
  }),
  pole(RTG_C, "rtg-cyfrowa", "1.2", {
    nazwa: "Geometria. Zgodność pola promieniowania z polem świetlnym",
    opis: "Suma odległości z punktu 1.1 w odniesieniu do odległości ognisko–rejestrator obrazu.",
    kryterium: "maksymalnie 4%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "max", wartosc: 4 },
    jednostka: "%",
  }),
  pole(RTG_C, "rtg-cyfrowa", "2.1", {
    nazwa: "Powtarzalność ekspozycji. Kerma w powietrzu",
    opis: "Ekspozycja z fantomem równoważnym standardowemu pacjentowi w trybie ręcznym, przy nominalnym wysokim napięciu stosowanym klinicznie, możliwie najbliższym 70 kV lub 100 kV. Odchylenie zmierzonej kermy w powietrzu od wartości odniesienia. Przy napięciu możliwie najbliższym 100 kV można dodatkowo użyć fantomu 1,3 mm Cu.",
    kryterium: "±20%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "%",
    przed: "Wykonać jeden z testów 2.1 albo 2.2. W CR do testu 2.2 stosować testową płytę obrazową.",
    wariant: "exp-c",
    wariantGlowny: true,
  }),
  pole(RTG_C, "rtg-cyfrowa", "2.2", {
    nazwa: "Powtarzalność ekspozycji. SNR",
    opis: "Ekspozycja z fantomem równoważnym standardowemu pacjentowi w warunkach klinicznych. Odchylenie SNR dla ROI około 4 cm² w środku obrazu od wartości odniesienia.",
    kryterium: "±30%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 30 },
    jednostka: "%",
    wariant: "exp-c",
  }),
  pole(RTG_C, "rtg-cyfrowa", "3", {
    nazwa: "Rozdzielczość wysoko- i niskokontrastowa",
    opis: "Na obrazie obiektu testowego ze wzorami do oceny rozdzielczości, przy klinicznie stosowanych parametrach.",
    kryterium: "wizualnie nie gorsza niż wartość odniesienia",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(RTG_C, "rtg-cyfrowa", "4.1", {
    nazwa: "Kratka przeciwrozproszeniowa. Kratka ruchoma",
    opis: "Ekspozycja kratki ruchomej przy najkrótszym klinicznie stosowanym czasie i odpowiadającym mu napięciu, przy wskaźniku ekspozycji w zakresie podanym przez producenta. Z włączonym usuwaniem obrazów linii kratki. CR: największa kaseta kliniczna. DR: największy format obrazowania kliniczny. Dla wszystkich klinicznych odległości ognisko–rejestrator.",
    kryterium: "na obrazie nie są widoczne linie kratki",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: wiz,
  }),
  pole(RTG_C, "rtg-cyfrowa", "4.2", {
    nazwa: "Kratka przeciwrozproszeniowa. Kratka stacjonarna",
    opis: "Ekspozycja kratki stacjonarnej przy wysokim napięciu możliwie najbliższym 50 kV i wskaźniku ekspozycji w zakresie podanym przez producenta.",
    kryterium: "na obrazie nie są widoczne znaczące artefakty",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: wiz,
  }),
  pole(RTG_C, "rtg-cyfrowa", "5.1", {
    nazwa: "AEC. Zmiana wysokiego napięcia",
    opis: "Dla obrazów fantomu równoważnego standardowemu pacjentowi, przy najniższej i najwyższej klinicznej wartości wysokiego napięcia, odchylenie obciążenia prądowo-czasowego od wartości odniesienia. Główny region detektora lub kombinacja regionów najczęściej stosowana klinicznie.",
    kryterium: "±30%",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 30 },
    jednostka: "%",
  }),
  pole(RTG_C, "rtg-cyfrowa", "5.2", {
    nazwa: "AEC. Zmiana grubości fantomu",
    opis: "Dla obrazów fantomu równoważnego standardowemu pacjentowi oraz fantomu o innej grubości z tego samego materiału, przy tej samej najczęściej stosowanej wartości wysokiego napięcia, odchylenie obciążenia prądowo-czasowego od wartości odniesienia.",
    kryterium: "±30%",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 30 },
    jednostka: "%",
  }),
  pole(RTG_C, "rtg-cyfrowa", "5.3", {
    nazwa: "AEC. Zmiana położenia głównego regionu detektora",
    opis: "Dla obrazów fantomu równoważnego standardowemu pacjentowi, dla poszczególnych położeń głównego regionu detektora AEC i tej samej najczęściej stosowanej wartości wysokiego napięcia, odchylenie obciążenia prądowo-czasowego od wartości odniesienia.",
    kryterium: "±30%",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 30 },
    jednostka: "%",
  }),
  pole(RTG_C, "rtg-cyfrowa", "5.4", {
    nazwa: "AEC. Zmiana natężenia prądu",
    opis: "Dla obrazów fantomu równoważnego standardowemu pacjentowi, dla najmniejszej i największej klinicznej wartości czasu ekspozycji, odchylenie obciążenia prądowo-czasowego od wartości odniesienia.",
    kryterium: "±30%",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 30 },
    jednostka: "%",
  }),
  pole(RTG_C, "rtg-cyfrowa", "6.1", {
    id: "rtg-cyfrowa-6.1",
    nazwa: "Artefakty. System DR",
    opis: "Na całej powierzchni obrazu fantomu równoważnego standardowemu pacjentowi, przy klinicznie stosowanych parametrach.",
    kryterium: "niewidoczne artefakty oraz znaczące niejednorodności",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
    gdy: { detektor: "DR" },
  }),
  pole(RTG_C, "rtg-cyfrowa", "6.2", {
    id: "rtg-cyfrowa-6.2",
    nazwa: "Artefakty. System CR",
    opis: "Na obrazach fantomu równoważnego standardowemu pacjentowi, dla wszystkich płyt stosowanych klinicznie, przy klinicznie stosowanych parametrach.",
    kryterium: "niewidoczne artefakty oraz znaczące niejednorodności",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
    gdy: { detektor: "CR" },
  }),
];

const fluoroPola = [
  pole(FLU, "fluoro", "1", {
    nazwa: "Zniekształcenie obrazu",
    opis: "Na obrazie obiektu testowego ze wzorem kratki o długości boku 1 cm.",
    kryterium: "niewidoczne zniekształcenia sugerujące uszkodzenie wzmacniacza obrazu",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(FLU, "fluoro", "2", {
    nazwa: "Zegar",
    opis: "Czas ciągłej lub impulsowej ekspozycji, po którym występuje ostrzegawczy sygnał akustyczny.",
    kryterium: "maksymalnie 5 min",
    czestotliwosc: "co 12 miesięcy",
    okres: "rok",
    limit: { typ: "max", wartosc: 5 },
    jednostka: "min",
  }),
  pole(FLU, "fluoro", "3", {
    id: "fluoro-3-36",
    nazwa: "Rozdzielczość wysokokontrastowa toru wizyjnego. Średnica 36–40 cm",
    opis: "Dla ekspozycji fantomu ze wzorem do oceny rozdzielczości, w warunkach fluoroskopii, dla wzmacniacza o nominalnej średnicy 36–40 cm.",
    kryterium: "minimalnie 0,7 pl/mm",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "min", wartosc: 0.7 },
    jednostka: "pl/mm",
    przed: "Wpisać wiersz odpowiadający nominalnej średnicy wzmacniacza. Pozostałe wiersze zostawić puste.",
    wariant: "srednica",
  }),
  pole(FLU, "fluoro", "3", {
    id: "fluoro-3-30",
    nazwa: "Rozdzielczość wysokokontrastowa toru wizyjnego. Średnica 30–35 cm",
    opis: "Jak wyżej, dla nominalnej średnicy 30–35 cm.",
    kryterium: "minimalnie 0,8 pl/mm",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "min", wartosc: 0.8 },
    jednostka: "pl/mm",
    wariant: "srednica",
  }),
  pole(FLU, "fluoro", "3", {
    id: "fluoro-3-25",
    nazwa: "Rozdzielczość wysokokontrastowa toru wizyjnego. Średnica 25–29 cm",
    opis: "Jak wyżej, dla nominalnej średnicy 25–29 cm.",
    kryterium: "minimalnie 0,9 pl/mm",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "min", wartosc: 0.9 },
    jednostka: "pl/mm",
    wariant: "srednica",
    wariantGlowny: true,
  }),
  pole(FLU, "fluoro", "3", {
    id: "fluoro-3-20",
    nazwa: "Rozdzielczość wysokokontrastowa toru wizyjnego. Średnica 20–24 cm",
    opis: "Jak wyżej, dla nominalnej średnicy 20–24 cm.",
    kryterium: "minimalnie 1,0 pl/mm",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "min", wartosc: 1 },
    jednostka: "pl/mm",
    wariant: "srednica",
  }),
  pole(FLU, "fluoro", "3", {
    id: "fluoro-3-15",
    nazwa: "Rozdzielczość wysokokontrastowa toru wizyjnego. Średnica 15–18 cm",
    opis: "Jak wyżej, dla nominalnej średnicy 15–18 cm.",
    kryterium: "minimalnie 1,25 pl/mm",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "min", wartosc: 1.25 },
    jednostka: "pl/mm",
    wariant: "srednica",
  }),
];

const tkPola = [
  pole(TK, "tk", "1", {
    nazwa: "Artefakty",
    opis: "Na obrazie jednorodnego fantomu, przy klinicznie stosowanych parametrach, ocenianym przy wszystkich oknach stosowanych klinicznie.",
    kryterium: "niewidoczne artefakty",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: wiz,
  }),
  pole(TK, "tk", "2.1", {
    nazwa: "Wartość HU. Woda",
    opis: "Odchylenie średniej wartości HU w obszarze o średnicy około 10% średnicy fantomu wodnego, przy klinicznie stosowanych parametrach, od 0 HU.",
    kryterium: "±5 HU",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 5 },
    jednostka: "HU",
  }),
  pole(TK, "tk", "2.2", {
    nazwa: "Wartość HU. Materiały o różnej gęstości",
    opis: "Odchylenie średniej wartości HU w obszarze materiałów o różnej gęstości, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±20 HU",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "HU",
  }),
  pole(TK, "tk", "3", {
    id: "tk-3-maly",
    nazwa: "Jednorodność obrazu. Fantom o średnicy ≤ 20 cm",
    opis: "Odchylenie średnich wartości HU w obszarze centralnym i brzegowym o średnicy około 10% średnicy fantomu, na obrazie jednorodnego fantomu, przy klinicznie stosowanych parametrach.",
    kryterium: "±10 HU",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "HU",
    przed: "Wpisać wiersz zgodny ze średnicą fantomu.",
    wariant: "fantom-tk",
    wariantGlowny: true,
  }),
  pole(TK, "tk", "3", {
    id: "tk-3-duzy",
    nazwa: "Jednorodność obrazu. Fantom o średnicy > 20 cm",
    opis: "Jak wyżej, dla fantomu o średnicy większej niż 20 cm.",
    kryterium: "±20 HU",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "HU",
    wariant: "fantom-tk",
  }),
  pole(TK, "tk", "4", {
    nazwa: "Poziom szumu",
    opis: "Odchylenie odchylenia standardowego wartości HU w centralnym obszarze obrazu jednorodnego fantomu, ROI o średnicy około 40% średnicy fantomu, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±15% wartości odniesienia",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 15 },
    jednostka: "%",
  }),
  pole(TK, "tk", "5", {
    nazwa: "Rozdzielczość wysokokontrastowa",
    opis: "Odchylenie rozdzielczości ocenionej wizualnie lub przez pomiar MTF50, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±0,75 pl/mm lub ±15% wartości odniesienia",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "pm", wartosc: 0.75 },
    jednostka: "pl/mm",
    znacznik: "tk-rozdzielczosc",
  }),
  pole(TK, "tk", "6", {
    nazwa: "Geometryczna poprawność obrazu",
    opis: "Odchylenie zmierzonych odległości od wartości nominalnych na obrazie fantomu ze strukturami o znanych rozmiarach, przy klinicznie stosowanych parametrach.",
    kryterium: "±1 mm",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "pm", wartosc: 1 },
    jednostka: "mm",
  }),
  pole(TK, "tk", "7", {
    nazwa: "Światła lokalizacyjne",
    opis: "Odchylenie płaszczyzny wskazywanej przez świetlne wskaźniki położenia obrazowanej warstwy od rzeczywistej płaszczyzny obrazowanej warstwy.",
    kryterium: "±5 mm",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 5 },
    jednostka: "mm",
  }),
  pole(TK, "tk", "8.1", {
    nazwa: "Ruch stołu. Przesunięcie 30 cm",
    opis: "Dla stołu obciążonego masą co najmniej 70 kg, przy przesunięciu o zadaną odległość 30 cm, odchylenie odległości zadanej od rzeczywistej.",
    kryterium: "±1 mm",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 1 },
    jednostka: "mm",
  }),
  pole(TK, "tk", "8.2", {
    nazwa: "Ruch stołu. Powrót",
    opis: "Po teście 8.1, dla stołu obciążonego masą co najmniej 70 kg, przesunięcie o 30 cm w przeciwną stronę. Odchylenie położenia końcowego od początkowego z punktu 8.1.",
    kryterium: "±1 mm",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 1 },
    jednostka: "mm",
  }),
];

const cbctPola = [
  pole(CBCT, "cbct", "1", {
    nazwa: "Artefakty",
    opis: "Na obrazie jednorodnego fantomu, przy klinicznie stosowanych parametrach, ocenianym przy wszystkich oknach stosowanych klinicznie.",
    kryterium: "niewidoczne artefakty",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: wiz,
  }),
  pole(CBCT, "cbct", "2.1", {
    nazwa: "Wartość HU. Fantom jednorodny",
    opis: "Odchylenie średniej wartości HU w obszarze obrazu jednorodnego fantomu lub materiału ekwiwalentnego tkance miękkiej, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±25% różnicy między wartościami HU wyznaczonymi dla wody i powietrza",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 25 },
    jednostka: "%",
  }),
  pole(CBCT, "cbct", "2.2", {
    nazwa: "Wartość HU. Materiały o różnej gęstości",
    opis: "Odchylenie średniej wartości HU w obszarze obrazu materiałów o różnej gęstości, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±25% różnicy między wartościami HU wyznaczonymi dla wody i powietrza",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 25 },
    jednostka: "%",
  }),
  pole(CBCT, "cbct", "3", {
    nazwa: "Jednorodność obrazu",
    opis: "Odchylenie średnich wartości HU w obszarze centralnym i brzegowym obrazu jednorodnego fantomu, ROI o średnicy około 10% średnicy fantomu, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±10%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
  }),
  pole(CBCT, "cbct", "4", {
    nazwa: "Poziom szumu",
    opis: "Różnica odchylenia standardowego wartości HU w centralnym obszarze obrazu jednorodnego fantomu, ROI o średnicy około 40% średnicy fantomu, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±10% wartości odniesienia",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
  }),
  pole(CBCT, "cbct", "5", {
    nazwa: "Rozdzielczość wysokokontrastowa",
    opis: "Odchylenie rozdzielczości ocenionej wizualnie lub przez pomiar MTF50, przy klinicznie stosowanych parametrach, od wartości odniesienia.",
    kryterium: "±1 pl/mm lub ±20% wartości odniesienia",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 1 },
    jednostka: "pl/mm",
  }),
  pole(CBCT, "cbct", "6", {
    nazwa: "Geometryczna poprawność obrazu",
    opis: "Odchylenie zmierzonej odległości od wartości nominalnej na obrazie fantomu ze strukturami o znanych rozmiarach, przy klinicznie stosowanych parametrach.",
    kryterium: "±0,5 mm",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 0.5 },
    jednostka: "mm",
  }),
];

const mammoAnalogPola = [
  pole(MAM_A, "mammo-analog", "1.1.1", {
    nazwa: "AEC. Stałość ekspozycji. Gęstość optyczna",
    opis: "Dla obrazu fantomu z PMMA o grubości 4,5 cm, przy klinicznie stosowanych parametrach, gęstość optyczna (wliczając tło) w punkcie referencyjnym. Kaseta testowa. Ta sama komora AEC, poza obszarem fantomu do oceny jakości obrazu.",
    kryterium: "1,4–1,9",
    czestotliwosc: "w każdym dniu pracy mammografu",
    okres: "dzien",
    limit: { typ: "zakres", min: 1.4, max: 1.9 },
    jednostka: "",
  }),
  pole(MAM_A, "mammo-analog", "1.1.2", {
    nazwa: "AEC. Stałość ekspozycji. Odchylenie gęstości",
    opis: "Dla obrazu fantomu z PMMA o grubości 4,5 cm, przy klinicznie stosowanych parametrach, odchylenie gęstości optycznej w punkcie referencyjnym od wartości odniesienia.",
    kryterium: "±0,15",
    czestotliwosc: "w każdym dniu pracy mammografu",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 0.15 },
    jednostka: "",
  }),
  pole(MAM_A, "mammo-analog", "1.2", {
    nazwa: "AEC. Kompensacja grubości fantomu i wysokiego napięcia",
    opis: "Dla obrazów fantomów z PMMA o grubościach co najmniej 2,0 cm i 6,5–7,0 cm, przy klinicznie stosowanych parametrach, odchylenie gęstości optycznych w punkcie referencyjnym od gęstości zmierzonej w teście 1.1.2. Kaseta testowa.",
    kryterium: "±0,15",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "pm", wartosc: 0.15 },
    jednostka: "",
  }),
  pole(MAM_A, "mammo-analog", "2.1", {
    nazwa: "Jakość obrazu. Rozdzielczość wysokokontrastowa",
    opis: "Rozdzielczość w kierunku równoległym i prostopadłym do osi anoda–katoda, dla każdej klinicznej wielkości ogniska oraz każdego materiału anody i filtra, na obrazie przy klinicznie stosowanych parametrach.",
    kryterium: "minimalnie 12 pl/mm",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "min", wartosc: 12 },
    jednostka: "pl/mm",
  }),
  pole(MAM_A, "mammo-analog", "2.2", {
    nazwa: "Jakość obrazu. Progowy kontrast",
    opis: "Na obrazie obiektu testowego z elementami do oceny niskiego kontrastu, przy klinicznie stosowanych parametrach, liczba obiektów o niskim kontraście różni się od wartości odniesienia.",
    kryterium: "maksymalnie o 1",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "max", wartosc: 1, calkowita: true },
    jednostka: "",
  }),
  pole(MAM_A, "mammo-analog", "3.1", {
    nazwa: "Kompresja piersi. Siła",
    opis: "Zmierzona wartość siły kompresji.",
    kryterium: "130–200 N (13–20 kg)",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "zakres", min: 130, max: 200 },
    jednostka: "N",
  }),
  pole(MAM_A, "mammo-analog", "3.2", {
    nazwa: "Kompresja piersi. Wskazanie wyświetlacza",
    opis: "Odchylenie siły kompresji wskazywanej na wyświetlaczu mammografu od wartości zmierzonej bezpośrednio po uciśnięciu.",
    kryterium: "±20 N (±2 kg)",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "N",
  }),
  pole(MAM_A, "mammo-analog", "3.3", {
    nazwa: "Kompresja piersi. Utrzymanie siły",
    opis: "Różnica między siłą zmierzoną bezpośrednio po uciśnięciu a siłą zmierzoną po 30 s.",
    kryterium: "maksymalnie 20 N (2 kg)",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "max", wartosc: 20 },
    jednostka: "N",
  }),
  pole(MAM_A, "mammo-analog", "3.4", {
    nazwa: "Kompresja piersi. Płytka uciskowa",
    opis: "Stan płytki uciskowej.",
    kryterium: "płytka uciskowa nie jest uszkodzona",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: wiz,
  }),
  pole(MAM_A, "mammo-analog", "4", {
    nazwa: "Kratka przeciwrozproszeniowa",
    opis: "Na trzech obrazach kratki, każdy z użyciem innej kasety, przy minimalnym dostępnym napięciu i gęstości optycznej 1,4–1,9 (wliczając tło), tak aby linie kratki były widoczne.",
    kryterium: "brak artefaktów świadczących o uszkodzeniu kratki",
    czestotliwosc: "co 12 miesięcy",
    okres: "rok",
    limit: wiz,
  }),
];

const mammoCyfrowaPola = [
  pole(MAM_C, "mammo-cyfrowa", "1.1", {
    nazwa: "Stałość ekspozycji. Obciążenie prądowo-czasowe",
    opis: "Dla obrazu fantomu z PMMA o grubości 4,5 cm, przy klinicznie stosowanych parametrach, odchylenie obciążenia prądowo-czasowego od wartości odniesienia.",
    kryterium: "±10%",
    czestotliwosc: "w każdym dniu pracy mammografu",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
  }),
  pole(MAM_C, "mammo-cyfrowa", "1.2", {
    nazwa: "Stałość ekspozycji. SNR",
    opis: "Dla obrazu fantomu z PMMA o grubości 4,5 cm odchylenie SNR w ROI około 1 cm², którego środek jest 60 mm od ściany klatki piersiowej i centralnie względem bocznych krawędzi detektora, od wartości odniesienia.",
    kryterium: "±20%",
    czestotliwosc: "w każdym dniu pracy mammografu",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "%",
  }),
  pole(MAM_C, "mammo-cyfrowa", "2", {
    id: "mammo-cyfrowa-2-dr",
    nazwa: "Jednorodność obrazu. System DR",
    opis: "Dla obrazu fantomu z PMMA o grubości 4,5 cm odchylenie średniej wartości pikseli w czterech ROI około 1 cm² w rogach obrazu od średniej w ROI około 1 cm² na środku obrazu.",
    kryterium: "±10%",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
    gdy: { detektor: "DR" },
  }),
  pole(MAM_C, "mammo-cyfrowa", "2", {
    id: "mammo-cyfrowa-2-cr",
    nazwa: "Jednorodność obrazu. System CR",
    opis: "Jak dla DR. W CR zminimalizować wpływ niejednorodności wiązki wzdłuż osi katoda–anoda, np. metodą z European Guidelines for Quality Assurance in Breast Cancer Screening and Diagnosis, 4th Edition, EUREF.",
    kryterium: "±10%",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
    gdy: { detektor: "CR" },
  }),
  pole(MAM_C, "mammo-cyfrowa", "3.1", {
    nazwa: "Kompensacja grubości fantomu i wysokiego napięcia. SNR",
    opis: "Dla obrazów fantomów z PMMA o grubości co najmniej 2,0 cm, 4,5 cm i 6,5–7,0 cm odchylenie SNR w ROI około 1 cm², 60 mm od strony klatki piersiowej, od wartości odniesienia wyznaczonej dla danej grubości.",
    kryterium: "±20%",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "%",
  }),
  pole(MAM_C, "mammo-cyfrowa", "3.2", {
    nazwa: "Kompensacja grubości fantomu i wysokiego napięcia. Artefakty",
    opis: "Na obrazach fantomów z PMMA otrzymanych w teście 3.1.",
    kryterium: "niewidoczne artefakty",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: wiz,
  }),
  pole(MAM_C, "mammo-cyfrowa", "4.1", {
    nazwa: "Kompresja piersi. Siła",
    opis: "Zmierzona wartość siły kompresji.",
    kryterium: "130–200 N (13–20 kg)",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "zakres", min: 130, max: 200 },
    jednostka: "N",
  }),
  pole(MAM_C, "mammo-cyfrowa", "4.2", {
    nazwa: "Kompresja piersi. Wskazanie wyświetlacza",
    opis: "Odchylenie siły kompresji wskazywanej na wyświetlaczu od wartości zmierzonej bezpośrednio po uciśnięciu.",
    kryterium: "±20 N (±2 kg)",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "pm", wartosc: 20 },
    jednostka: "N",
  }),
  pole(MAM_C, "mammo-cyfrowa", "4.3", {
    nazwa: "Kompresja piersi. Utrzymanie siły",
    opis: "Różnica między siłą zmierzoną bezpośrednio po uciśnięciu a siłą zmierzoną po 30 s.",
    kryterium: "maksymalnie 20 N (2 kg)",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: { typ: "max", wartosc: 20 },
    jednostka: "N",
  }),
  pole(MAM_C, "mammo-cyfrowa", "4.4", {
    nazwa: "Kompresja piersi. Płytka uciskowa",
    opis: "Stan płytki uciskowej.",
    kryterium: "płytka uciskowa nie jest uszkodzona",
    czestotliwosc: "6 miesięcy po każdych testach specjalistycznych",
    okres: "po-spec",
    limit: wiz,
  }),
  pole(MAM_C, "mammo-cyfrowa", "5", {
    nazwa: "Artefakty. System CR",
    opis: "Na obrazach fantomu z PMMA o grubości 4,5 cm, dla wszystkich płyt stosowanych klinicznie, przy klinicznie stosowanych parametrach, w obszarze istotnym klinicznie.",
    kryterium: "niewidoczne artefakty oraz niejednorodności",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
    gdy: { detektor: "CR" },
  }),
  pole(MAM_C, "mammo-cyfrowa", "6", {
    nazwa: "Rozdzielczość wysokokontrastowa. Systemy CR",
    opis: "Rozdzielczość wyznaczona obiektem testowym na fantomie z PMMA o grubości 4,5 cm, 1,0 cm od krawędzi ściany klatki piersiowej, w kierunku równoległym i prostopadłym do tej ściany. Obiekt ustawić pod kątem 2–5° względem ściany klatki piersiowej. Różnica względem wartości odniesienia.",
    kryterium: "maksymalnie 1 grupa par linii/mm",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: { typ: "max", wartosc: 1 },
    jednostka: "grupa par linii/mm",
    gdy: { detektor: "CR" },
  }),
  pole(MAM_C, "mammo-cyfrowa", "7", {
    nazwa: "Geometryczne zniekształcenia obrazu",
    opis: "Na obrazach fantomu o jednorodnej strukturze siatki o oczku około 1 cm, w obszarze istotnym klinicznie.",
    kryterium: "niewidoczne zniekształcenia geometryczne wzoru siatki",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(MAM_C, "mammo-cyfrowa", "8.1", {
    nazwa: "Jakość obrazu. Włókna",
    opis: "Na obrazie fantomu do oceny jakości obrazu, przy klinicznie stosowanych parametrach, widoczność elementów imitujących włókna.",
    kryterium: "widoczne wszystkie elementy o średnicach minimalnie 0,75 mm",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: wiz,
  }),
  pole(MAM_C, "mammo-cyfrowa", "8.2", {
    nazwa: "Jakość obrazu. Mikrozwapnienia",
    opis: "Na obrazie fantomu do oceny jakości obrazu, przy klinicznie stosowanych parametrach, widoczność grup elementów imitujących mikrozwapnienia.",
    kryterium: "widoczne wszystkie grupy o średnicach minimalnie 0,23 mm",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: wiz,
  }),
  pole(MAM_C, "mammo-cyfrowa", "8.3", {
    nazwa: "Jakość obrazu. Masy lite",
    opis: "Na obrazie fantomu do oceny jakości obrazu, przy klinicznie stosowanych parametrach, widoczność elementów imitujących masy lite.",
    kryterium: "widoczne wszystkie elementy o grubościach minimalnie 0,75 mm",
    czestotliwosc: "co tydzień",
    okres: "tydzien",
    limit: wiz,
  }),
];

const stomaPola = [
  pole(STO, "stoma", "1", {
    nazwa: "Rozdzielczość wysoko- i niskokontrastowa",
    opis: "Na obrazie obiektu testowego ze wzorami do oceny rozdzielczości, przy klinicznie stosowanych parametrach.",
    kryterium: "wizualnie nie gorsza niż wartość odniesienia",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(STO, "stoma", "2", {
    nazwa: "Powtarzalność zaczernienia obrazu",
    opis: "Ocena wizualna obrazu fantomu schodkowego uzyskanego przy klinicznie stosowanych parametrach. Przesunięcie zaczernienia odpowiednich schodków względem obrazu odniesienia.",
    kryterium: "maksymalnie o jeden schodek",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "schodek", wartosc: 1 },
    jednostka: "schodek",
  }),
];

const dxaPola = [
  pole(DXA, "dxa", "1", {
    nazwa: "Testy według procedury producenta",
    opis: "Testy wykonać fantomami dostarczonymi przez producenta, zgodnie z zalecaną procedurą. Załącznik nie wymienia osobnych parametrów fizycznych.",
    kryterium: "zgodnie z zaleceniami producenta",
    czestotliwosc: "nie rzadziej niż co tydzień, gdy producent nie określił częstości",
    okres: "tydzien",
    limit: prod,
  }),
];

const aktywnoscPola = [
  pole(AKT, "aktywnosc", "1", {
    nazwa: "Pomiar tła",
    opis: "Dla ustawień radionuklidu stosowanego danego dnia, z wkładem pomiarowym w mierniku. Fluktuacje tła względem wartości referencyjnej.",
    kryterium: "w zakresie dwóch odchyleń standardowych od wartości referencyjnej",
    czestotliwosc: "na początku każdego dnia, w którym miernik będzie używany",
    okres: "dzien",
    limit: wiz,
  }),
  pole(AKT, "aktywnosc", "2", {
    nazwa: "Stałość wskazań",
    opis: "Z referencyjnym źródłem promieniotwórczym, przy nastawieniu na dany radionuklid, dla wszystkich radionuklidów stosowanych danego dnia. Geometria jak przy wartości referencyjnej. Odchylenie wyniku od wartości referencyjnej po uwzględnieniu rozpadu.",
    kryterium: "±5%",
    czestotliwosc: "codziennie",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 5 },
    jednostka: "%",
  }),
  pole(AKT, "aktywnosc", "3", {
    nazwa: "Precyzja zliczeń",
    opis: "Z referencyjnym źródłem promieniotwórczym. Powtarzalność wyników dla co najmniej 30 pomiarów.",
    kryterium: "maksymalnie 5%",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "max", wartosc: 5 },
    jednostka: "%",
  }),
  pole(AKT, "aktywnosc", "4", {
    nazwa: "Liniowość wskazań",
    opis: "Dla radionuklidu najczęściej stosowanego klinicznie (np. 99mTc, 131I), w całym zakresie stosowanych aktywności. Punkty pomiaru równomiernie pokrywają zakres. Oczekiwane aktywności z prawa rozpadu. Odchylenie zmierzonej aktywności od oczekiwanej w każdym punkcie.",
    kryterium: "±5%",
    czestotliwosc: "co 12 miesięcy",
    okres: "rok",
    limit: { typ: "pm", wartosc: 5 },
    jednostka: "%",
  }),
];

const jodPola = [
  pole(JOD, "jod", "1", {
    id: "jod-1-wielo",
    nazwa: "Kalibracja energetyczna. Sonda wielokanałowa",
    opis: "Sprawdzenie ustawienia okna energetycznego na fotoszczycie. Gdy okno nie jest wycentrowane, dokonać korekcji.",
    kryterium: "okno energetyczne wycentrowane względem fotoszczytu",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: wiz,
    gdy: { sonda: "wielokanalowa" },
  }),
  pole(JOD, "jod", "1", {
    id: "jod-1-jedno",
    nazwa: "Kalibracja energetyczna. Sonda jednokanałowa",
    opis: "Sprawdzenie ustawienia okna energetycznego na fotoszczycie. Gdy okno nie jest wycentrowane, dokonać korekcji.",
    kryterium: "okno energetyczne wycentrowane względem fotoszczytu",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: wiz,
    gdy: { sonda: "jednokanalowa" },
  }),
  pole(JOD, "jod", "2", {
    nazwa: "Pomiar tła",
    opis: "Fluktuacje tła względem wartości referencyjnej.",
    kryterium: "w zakresie dwóch odchyleń standardowych od wartości referencyjnej",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: wiz,
  }),
  pole(JOD, "jod", "3", {
    nazwa: "Stałość wskazań",
    opis: "Z referencyjnym źródłem promieniotwórczym, w geometrii wartości referencyjnej. Odchylenie wyniku od wartości referencyjnej po uwzględnieniu rozpadu.",
    kryterium: "±10%",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
  }),
  pole(JOD, "jod", "4", {
    nazwa: "Precyzja zliczeń",
    opis: "Z referencyjnym źródłem promieniotwórczym. Dwustronny test zgodności chi-kwadrat: wariancja zliczeń w granicach rozkładu Poissona. Poziom ufności 95%.",
    kryterium: "wariancja w granicach rozkładu Poissona",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
];

const invitroPola = [
  pole(INV, "invitro", "1", {
    nazwa: "Kalibracja energetyczna",
    opis: "Dla stosowanych radionuklidów o energiach pokrywających zakres, albo dla jedynego stosowanego radionuklidu. Sprawdzenie okna energetycznego na fotoszczycie i korekcja, gdy nie jest wycentrowane.",
    kryterium: "okno energetyczne wycentrowane względem fotoszczytu",
    czestotliwosc: "co 6 miesięcy; gdy urządzenie jest używane rzadziej — przed użyciem",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(INV, "invitro", "2", {
    nazwa: "Pomiar tła",
    opis: "Dla energii i okna najczęściej stosowanego klinicznie. Fluktuacje tła względem wartości referencyjnej.",
    kryterium: "w zakresie dwóch odchyleń standardowych od wartości referencyjnej",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: wiz,
  }),
  pole(INV, "invitro", "3", {
    nazwa: "Stałość wskazań",
    opis: "Z referencyjnym źródłem promieniotwórczym, w geometrii wartości referencyjnej. Odchylenie wyniku od wartości referencyjnej po uwzględnieniu rozpadu.",
    kryterium: "±10%",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
  }),
  pole(INV, "invitro", "4", {
    nazwa: "Precyzja zliczeń",
    opis: "Z referencyjnym źródłem promieniotwórczym. Dwustronny test zgodności chi-kwadrat dla rozkładu Poissona. Poziom ufności 95%.",
    kryterium: "wariancja w granicach rozkładu Poissona",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
];

const sondaPola = [
  pole(SON, "sonda", "1", {
    nazwa: "Kalibracja energetyczna",
    opis: "Sprawdzenie ustawienia okna energetycznego na fotoszczycie. Gdy okno nie jest wycentrowane, dokonać korekcji.",
    kryterium: "okno energetyczne wycentrowane względem fotoszczytu",
    czestotliwosc: "co 6 miesięcy; gdy urządzenie jest używane rzadziej — przed użyciem",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(SON, "sonda", "2", {
    nazwa: "Pomiar tła poza polem operacyjnym",
    opis: "Dla wszystkich kolimatorów stosowanych w danym dniu. Fluktuacje tła względem wartości referencyjnej.",
    kryterium: "w zakresie dwóch odchyleń standardowych od wartości referencyjnej",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: wiz,
  }),
  pole(SON, "sonda", "3", {
    nazwa: "Stałość wskazań",
    opis: "Z referencyjnym źródłem, dla wszystkich stosowanych okien energetycznych i kolimatorów, w geometrii wartości referencyjnej. Odchylenie wyniku od wartości referencyjnej po uwzględnieniu rozpadu.",
    kryterium: "±10%",
    czestotliwosc: "w dniu przed badaniami z użyciem urządzenia",
    okres: "dzien",
    limit: { typ: "pm", wartosc: 10 },
    jednostka: "%",
  }),
];

const gammaPola = [
  pole(GAM, "gamma", "1", {
    nazwa: "Ocena tła",
    opis: "Dla najczęściej stosowanego okna o niskiej energii. Ocena wizualna rozmieszczenia zliczeń.",
    kryterium: "zliczenia równomiernie rozmieszczone na obrazie",
    czestotliwosc: "codziennie",
    okres: "dzien",
    limit: wiz,
  }),
  pole(GAM, "gamma", "2", {
    nazwa: "Kontrola położenia okna energetycznego na fotoszczycie",
    opis: "Dla wszystkich energii radionuklidów lub energii zbliżonych stosowanych danego dnia. Korekcja, gdy położenie okna różni się od referencyjnego lub przekracza wartość graniczną producenta.",
    kryterium: "położenie okna zgodne z referencyjnym albo w granicy podanej przez producenta",
    czestotliwosc: "w dniu przed badaniami z użyciem danych radionuklidów",
    okres: "dzien",
    limit: wiz,
  }),
  pole(GAM, "gamma", "3", {
    nazwa: "Wizualna kontrola kolimatora",
    opis: "Ocena wizualna kolimatora.",
    kryterium: "brak zewnętrznych śladów uszkodzenia kolimatora",
    czestotliwosc: "codziennie",
    okres: "dzien",
    limit: wiz,
  }),
  pole(GAM, "gamma", "4", {
    nazwa: "Jednorodność przestrzenna detektora",
    opis: "Dla wszystkich radionuklidów stosowanych danego dnia. Gdy producent gwarantuje jednorodność z map korekcyjnych dla 99mTc, test dla innych nuklidów można pominąć. Ocena jednorodności zewnętrznej albo wewnętrznej.",
    kryterium: "rozkład zliczeń jednorodny, bez wyraźnych lokalnych maksimów, minimów i gradientów",
    czestotliwosc: "w dniu przed użyciem kamery",
    okres: "dzien",
    limit: wiz,
  }),
  pole(GAM, "gamma", "5", {
    nazwa: "Jednorodność przestrzenna zewnętrzna dla dużej liczby zliczeń",
    opis: "Ze źródłem 99mTc lub 57Co (albo innym częściej stosowanym klinicznie, np. 131I). Jednorodność całkowa dla dużej liczby zliczeń, dla UFOV i CFOV.",
    kryterium: "maksymalnie 7%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "max", wartosc: 7 },
    jednostka: "%",
  }),
  pole(GAM, "gamma", "6.1", {
    nazwa: "Rozdzielczość przestrzenna i liniowość. Liniowość",
    opis: "Z kolimatorem, fantom z 4 sektorami pasków o szerokościach dopasowanych do rozdzielczości kamery. Cztery akwizycje, po każdej obrót fantomu o 90°.",
    kryterium: "przebieg pasków nie odbiega od linii prostych",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(GAM, "gamma", "6.2", {
    nazwa: "Rozdzielczość przestrzenna i liniowość. Rozróżnialność",
    opis: "Ten sam fantom i sposób akwizycji co w punkcie 6.1.",
    kryterium: "rozróżnialność pasków taka sama jak na obrazie referencyjnym",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
];

const spectPola = [
  pole(SPE, "spect", "1", {
    nazwa: "Położenie środka obrotu",
    opis: "Dla wszystkich kolimatorów stosowanych w pracowni i kątów wzajemnego ustawienia detektorów. Przesunięcie środka obrotu względem macierzy obrazowej.",
    kryterium: "zgodnie z zaleceniami producenta",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: prod,
  }),
  pole(SPE, "spect", "2", {
    nazwa: "Jednorodność przestrzenna zewnętrzna dla dużej liczby zliczeń",
    opis: "Ze źródłem 99mTc lub 57Co (albo innym częściej stosowanym klinicznie, np. 131I). Jednorodność całkowa dla dużej liczby zliczeń, dla UFOV i CFOV.",
    kryterium: "maksymalnie 5%",
    czestotliwosc: "co miesiąc",
    okres: "miesiac",
    limit: { typ: "max", wartosc: 5 },
    jednostka: "%",
  }),
  pole(SPE, "spect", "3", {
    nazwa: "Dopasowanie cięć SPECT i CT",
    opis: "Dedykowany fantom z rozmieszczonymi przestrzennie źródłami punktowymi lub liniowymi. Ocena wizualna nałożenia obrazów SPECT i CT.",
    kryterium: "brak uchwytnych przesunięć",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(SPE, "spect", "4.1", {
    nazwa: "Całościowe działanie systemu obrazowania. Pręty",
    opis: "Cylindryczny fantom z PMMA wypełniany roztworem radioizotopu, z prętami do oceny rozdzielczości, sferami do oceny kontrastu i sekcją jednorodną.",
    kryterium: "rozdzielczość prętów zgodna z wartością referencyjną",
    czestotliwosc: "co 12 miesięcy",
    okres: "rok",
    limit: wiz,
  }),
  pole(SPE, "spect", "4.2", {
    nazwa: "Całościowe działanie systemu obrazowania. Zimne ogniska",
    opis: "Ten sam fantom co w punkcie 4.1.",
    kryterium: "liczba zimnych ognisk zgodna z wartością referencyjną",
    czestotliwosc: "co 12 miesięcy",
    okres: "rok",
    limit: wiz,
  }),
];

const petPola = [
  pole(PET, "pet", "1", {
    nazwa: "Stabilność detektora PET",
    opis: "Ze źródłem wskazanym przez producenta, zgodnie z zaleconą metodyką.",
    kryterium: "według zaleceń producenta",
    czestotliwosc: "w dniu przed użyciem skanera",
    okres: "dzien",
    limit: prod,
  }),
  pole(PET, "pet", "2", {
    nazwa: "Normalizacja",
    opis: "Fantomem lub źródłem wskazanym przez producenta, zgodnie z zaleconą metodyką. Ocena wizualna sinogramów.",
    kryterium: "sinogramy prawidłowe; częstość według zaleceń producenta",
    czestotliwosc: "według zaleceń producenta",
    okres: "producent",
    limit: wiz,
  }),
  pole(PET, "pet", "3.1", {
    nazwa: "Jednorodność zrekonstruowanego obrazu. Ocena wizualna",
    opis: "Jednorodne źródło (np. cylinder z roztworem F-18 lub cylindryczne źródło Ge-68/Ga-68). Rekonstrukcja ze wszystkimi korekcami i parametrami klinicznymi. Przekroje transaksjalne i sagitalne.",
    kryterium: "niewidoczne artefakty",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: wiz,
  }),
  pole(PET, "pet", "3.2", {
    nazwa: "Jednorodność zrekonstruowanego obrazu. NU",
    opis: "Odchylenie wyliczonej niejednorodności (NU) od wartości referencyjnej.",
    kryterium: "maksymalnie 5%",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: { typ: "max", wartosc: 5 },
    jednostka: "%",
  }),
  pole(PET, "pet", "4", {
    nazwa: "Kalibracja koncentracji aktywności",
    opis: "Fantomem wskazanym przez producenta, zgodnie z zaleconą metodyką, dla dwóch oraz trzech wymiarów.",
    kryterium: "według zaleceń producenta",
    czestotliwosc: "co 3 miesiące",
    okres: "kwartal",
    limit: prod,
  }),
  pole(PET, "pet", "5.1", {
    nazwa: "Jakość obrazu. Pręty",
    opis: "Fantom cylindryczny z elementami do oceny rozdzielczości przestrzennej, kontrastu (sfery od 10 mm do 40 mm) oraz warstwą jednorodną.",
    kryterium: "rozdzielczość prętów zgodna z wartością referencyjną",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(PET, "pet", "5.2", {
    nazwa: "Jakość obrazu. Jednorodność",
    opis: "Ten sam fantom co w punkcie 5.1.",
    kryterium: "jednorodność zgodna z obrazem referencyjnym",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(PET, "pet", "5.3", {
    nazwa: "Jakość obrazu. Zimne sfery",
    opis: "Ten sam fantom co w punkcie 5.1.",
    kryterium: "rozróżnialność zimnych sfer zgodna z obrazem referencyjnym",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
  pole(PET, "pet", "6", {
    nazwa: "Tomograficzna rozdzielczość przestrzenna w powietrzu",
    opis: "Trzy źródła punktowe lub liniowe w powietrzu: na osi Y 1 cm od środka obrotu, na osi Y 10 cm od środka obrotu oraz na osi X 10 cm od środka obrotu. Odchylenie wyznaczonej rozdzielczości tomograficznej od wartości referencyjnej.",
    kryterium: "maksymalnie 5%",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: { typ: "max", wartosc: 5 },
    jednostka: "%",
  }),
  pole(PET, "pet", "7", {
    nazwa: "Dopasowanie cięć PET i CT",
    opis: "Dedykowany fantom ze źródłami punktowymi lub liniowymi, dla najczęściej stosowanych metod rekonstrukcji i parametrów filtrów postrekonstrukcyjnych. Ocena w 3 płaszczyznach.",
    kryterium: "brak uchwytnych przesunięć",
    czestotliwosc: "co 6 miesięcy",
    okres: "polrocze",
    limit: wiz,
  }),
];

const ctWybor = [
  { id: "nie", etykieta: "Bez modułu CT", zakres: null },
  { id: "diagnostyczny", etykieta: "CT diagnostyczne — wszystkie testy podstawowe TK", zakres: "pelny" },
  {
    id: "lokalizacja",
    etykieta: "CT do lokalizacji i korekcji pochłaniania — testy podstawowe TK bez rozdzielczości wysokokontrastowej",
    zakres: "bez-rozdzielczosci",
  },
];

export const MODULY = [
  {
    id: "rtg-analog",
    nazwa: "Radiografia ogólna analogowa",
    uwagi: "Testy podstawowe urządzeń stosowanych w radiografii ogólnej analogowej.",
    opcje: [],
    pola: rtgAnalogPola,
  },
  {
    id: "rtg-cyfrowa",
    nazwa: "Radiografia ogólna cyfrowa",
    uwagi: "Testy podstawowe urządzeń stosowanych w radiografii ogólnej cyfrowej.",
    opcje: [detektor],
    pola: rtgCyfrowaPola,
  },
  {
    id: "fluoro",
    nazwa: "Fluoroskopia, fluorografia i angiografia",
    uwagi:
      "Urządzenia do badań fluorograficznych, fluoroskopowych i angiograficznych kontroluje się tak jak radiografię ogólną, o ile pozwala na to konstrukcja, oraz w zakresie testów poniżej.",
    sklad: {
      klucz: "podstawa",
      etykieta: "Testy radiografii ogólnej",
      wybor: [
        { id: "cyfrowa", etykieta: "Jak radiografia cyfrowa, jeżeli konstrukcja pozwala", modul: "rtg-cyfrowa" },
        { id: "analog", etykieta: "Jak radiografia analogowa, jeżeli konstrukcja pozwala", modul: "rtg-analog" },
        { id: "brak", etykieta: "Konstrukcja nie pozwala na testy radiografii ogólnej", modul: null },
      ],
    },
    opcje: [],
    pola: fluoroPola,
  },
  {
    id: "mammo-analog",
    nazwa: "Mammografia analogowa",
    uwagi: "Testy podstawowe mammografii analogowej.",
    opcje: [],
    pola: mammoAnalogPola,
  },
  {
    id: "mammo-cyfrowa",
    nazwa: "Mammografia cyfrowa",
    uwagi: "Testy podstawowe mammografii cyfrowej.",
    opcje: [detektor],
    pola: mammoCyfrowaPola,
  },
  {
    id: "tk",
    nazwa: "Tomografia komputerowa",
    uwagi: "Testy podstawowe tomografii komputerowej.",
    opcje: [],
    pola: tkPola,
  },
  {
    id: "stoma",
    nazwa: "Stomatologia: wewnątrzustne, pantomografia, cefalometria",
    uwagi: "Testy podstawowe aparatów do zdjęć wewnątrzustnych, pantomograficznych oraz cefalometrii.",
    opcje: [],
    pola: stomaPola,
  },
  {
    id: "cbct",
    nazwa: "Stomatologiczna tomografia wiązki stożkowej",
    uwagi:
      "Jeżeli którykolwiek z testów nie może być wykonany ze względów technicznych, załącznik każe wykonać testy zgodne z zaleceniami producenta. Tych zastępczych parametrów załącznik nie wymienia.",
    opcje: [],
    pola: cbctPola,
  },
  {
    id: "dxa",
    nazwa: "Densytometria kostna",
    uwagi: "Załącznik nie wymienia parametrów. Testy wykonuje się fantomami i procedurą producenta.",
    opcje: [],
    pola: dxaPola,
  },
  {
    id: "aktywnosc",
    nazwa: "Miernik aktywności bezwzględnej",
    uwagi: "Testy podstawowe mierników aktywności bezwzględnej.",
    opcje: [],
    pola: aktywnoscPola,
  },
  {
    id: "jod",
    nazwa: "Zestaw do pomiaru jodochwytności tarczycy",
    uwagi: "Częstotliwość kalibracji energetycznej zależy od rodzaju sondy.",
    opcje: [
      {
        id: "sonda",
        etykieta: "Sonda",
        wybor: [
          { id: "wielokanalowa", etykieta: "Wielokanałowa" },
          { id: "jednokanalowa", etykieta: "Jednokanałowa" },
        ],
      },
    ],
    pola: jodPola,
  },
  {
    id: "invitro",
    nazwa: "Licznik scyntylacyjny gamma in vitro",
    uwagi: "Testy podstawowe liczników scyntylacyjnych do pomiaru promieniowania gamma in vitro.",
    opcje: [],
    pola: invitroPola,
  },
  {
    id: "sonda",
    nazwa: "Sonda do pomiarów śródoperacyjnych",
    uwagi: "Testy podstawowe sond śródoperacyjnych.",
    opcje: [],
    pola: sondaPola,
  },
  {
    id: "gamma",
    nazwa: "Planarna kamera scyntylacyjna",
    uwagi: "Testy podstawowe planarnych kamer scyntylacyjnych.",
    opcje: [],
    pola: gammaPola,
  },
  {
    id: "spect",
    nazwa: "SPECT i SPECT/CT",
    uwagi:
      "Wykonać wszystkie testy planarnej kamery scyntylacyjnej z wyłączeniem testu nr 5 oraz testy poniżej. Moduł CT: przy użytku diagnostycznym wszystkie testy podstawowe TK; przy lokalizacji i korekcji pochłaniania — bez rozdzielczości wysokokontrastowej.",
    dolacz: [{ modul: "gamma", pominLp: ["5"] }],
    ct: { klucz: "ct", etykieta: "Moduł CT", wybor: ctWybor },
    opcje: [],
    pola: spectPola,
  },
  {
    id: "pet",
    nazwa: "PET i PET/CT",
    uwagi:
      "Testy podstawowe skanerów PET i PET/CT. Gdy moduł CT jest diagnostyczny, wykonać wszystkie testy podstawowe TK. Gdy nie jest diagnostyczny, wykonać testy podstawowe TK bez rozdzielczości wysokokontrastowej.",
    ct: { klucz: "ct", etykieta: "Moduł CT", wybor: ctWybor },
    opcje: [],
    pola: petPola,
  },
];

export function modulPoId(id) {
  return MODULY.find((modul) => modul.id === id) || null;
}

function pasuje(poleTestu, opcje) {
  if (!poleTestu.gdy) return true;
  return Object.entries(poleTestu.gdy).every(([key, value]) => opcje[key] === value);
}

export function zbierzPola(modulId, opcje = {}) {
  const modul = modulPoId(modulId);
  if (!modul) return [];
  const pola = [];
  if (modul.dolacz) {
    for (const dolaczenie of modul.dolacz) {
      for (const poleTestu of zbierzPola(dolaczenie.modul, opcje)) {
        if (!dolaczenie.pominLp.includes(poleTestu.lp)) pola.push(poleTestu);
      }
    }
  }
  if (modul.sklad) {
    const wybor = modul.sklad.wybor.find((item) => item.id === opcje[modul.sklad.klucz]);
    if (wybor?.modul) pola.push(...zbierzPola(wybor.modul, opcje));
  }
  pola.push(...modul.pola.filter((poleTestu) => pasuje(poleTestu, opcje)));
  if (modul.ct) {
    const wybor = modul.ct.wybor.find((item) => item.id === opcje.ct);
    if (wybor?.zakres) {
      let tk = zbierzPola("tk", opcje);
      if (wybor.zakres === "bez-rozdzielczosci") {
        tk = tk.filter((poleTestu) => poleTestu.znacznik !== "tk-rozdzielczosc");
      }
      pola.push(...tk);
    }
  }
  return pola;
}

export function polaProtokolu(modulId, opcje = {}, okres = null) {
  return zbierzPola(modulId, opcje).filter((poleTestu) => okres == null || poleTestu.okres === okres);
}

export function okresyModulu(modulId, opcje = {}) {
  const dostepne = new Set(polaProtokolu(modulId, opcje).map((poleTestu) => poleTestu.okres));
  return KOLEJNOSC_OKRESOW.filter((okres) => dostepne.has(okres));
}

export function domyslnyOkres(modulId, opcje = {}) {
  return okresyModulu(modulId, opcje)[0] || "miesiac";
}

export function domyslneOpcje(modulId) {
  const modul = modulPoId(modulId);
  if (!modul) return {};
  const opcje = {};
  for (const opcja of modul.opcje || []) opcje[opcja.id] = opcja.wybor[0].id;
  if (modul.sklad) opcje[modul.sklad.klucz] = modul.sklad.wybor[0].id;
  if (modul.ct) opcje.ct = modul.ct.wybor[0].id;
  if (modul.sklad) {
    const wybor = modul.sklad.wybor.find((item) => item.id === opcje[modul.sklad.klucz]);
    if (wybor?.modul) Object.assign(opcje, { ...domyslneOpcje(wybor.modul), ...opcje });
  }
  return opcje;
}

export function opcjeWidoczne(modulId, opcje = {}) {
  const modul = modulPoId(modulId);
  if (!modul) return [];
  const lista = [];
  if (modul.sklad) lista.push({ id: modul.sklad.klucz, etykieta: modul.sklad.etykieta, wybor: modul.sklad.wybor });
  for (const opcja of modul.opcje || []) lista.push(opcja);
  if (modul.sklad) {
    const wybor = modul.sklad.wybor.find((item) => item.id === opcje[modul.sklad.klucz]);
    if (wybor?.modul) {
      for (const opcja of modulPoId(wybor.modul).opcje || []) lista.push(opcja);
    }
  }
  if (modul.ct) lista.push({ id: modul.ct.klucz, etykieta: modul.ct.etykieta, wybor: modul.ct.wybor });
  return lista;
}

export function czyOpcjePoprawne(modulId, opcje) {
  const modul = modulPoId(modulId);
  if (!modul || !opcje || typeof opcje !== "object") return false;
  const dozwolone = new Map(opcjeWidoczne(modulId, opcje).map((opcja) => [opcja.id, new Set(opcja.wybor.map((item) => item.id))]));
  for (const [key, value] of Object.entries(opcje)) {
    if (!dozwolone.has(key) || !dozwolone.get(key).has(value)) return false;
  }
  for (const key of dozwolone.keys()) {
    if (!Object.prototype.hasOwnProperty.call(opcje, key)) return false;
  }
  return true;
}
