# Michał Relich — Fizyk Medyczny

Polska strona wizytówkowo-ofertowa (FM + IOR typ R). Vite + Tailwind CSS. Hosting: **Cloudflare Pages**.

## Lokalnie

```bash
npm install
npm run dev
```

Podgląd: `http://127.0.0.1:5173/`

```bash
npm run build   # → dist/
npm run preview
```

## Kontakt na stronie

- Telefon: **+48 571 237 970**
- E-mail: biuro.relich@gmail.com
- Stopka: NIP 9581724594 (bez adresu ulicy); CEIDG / JDG

## Gałęzie Git

| Gałąź | Rola |
|-------|------|
| `main` | produkcja (Cloudflare Pages production) |
| `update` | kolejne zmiany przed merge do `main` |
| `messing` | piaskownica / eksperymenty (preview deploy) |

## Cloudflare

Build: `npm run build` → `dist`.

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Production branch:** `main`
- Szczegółowa instrukcja PL: w Project store → `docs/cloudflare-pages.md`

Deploy wgrywa `dist` i Workera z `worker/index.js`. Worker serwuje pliki statyczne. Nie dodawaj `pages_build_output_dir`: wtedy Wrangler traktuje projekt jak Pages i odrzuca binding `ASSETS`.

```bash
# Opcjonalny upload z CLI
./scripts/deploy-pages.sh
```

### Domena później

Pages → Custom domains → Add → CNAME/APEX na `*.pages.dev` → SSL automatycznie.

## Formularz

Przeglądarka wysyła formularz prosto do Web3Forms, na biuro.relich@gmail.com. W buildzie Cloudflare zostaje zmienna `WEB3FORMS_ACCESS_KEY` — Vite wstawia ją przy `npm run build`. Klucza nie ma w repozytorium. Bez tej zmiennej formularz pokazuje telefon i nic nie wysyła.

## Testy podstawowe

Adres `/testy` nie jest w menu strony. Hasło to sekret `TESTY_PASSWORD`, nie plik w repozytorium. Lokalnie skopiuj `.env.example` do `.env` (placeholder `zmien-mnie`).

Aparaty i protokoły na Cloudflare trzyma D1 `TESTY_DB` (`michal-relich-testy`). Identyfikator bazy jest w `wrangler.toml`. Hasło:

```bash
printf '%s' "$TESTY_PASSWORD" | npx wrangler secret put TESTY_PASSWORD
```

Tabele powstają przy pierwszym zapisie aparatu. `wrangler d1 migrations apply` nie jest potrzebne.

## Stack

Vite · Tailwind CSS v4 · JavaScript bez frameworka. Strona ofertowa używa Sory i `src/site.css`. Ciemny motyw panelu pozostaje w `src/style.css` i `src/testy/testy.css`.

## Sprawdzenie strony ofertowej

- Uruchom `npm test` i `npm run build`, a do sprawdzenia interakcji użyj `npm run dev`.
- Otwórz bezpośrednio `http://127.0.0.1:5173/#szkolenia`. Karta powinna być rozwinięta, a próba wysłania pustego formularza powinna wskazać wymagane pola bez wysyłki.
- Sprawdź karty również pod `#testy`, `#ior`, `#pet`, `#pozostale` i `#stomatologia`. Można je rozwinąć klawiszem Enter lub spacją.
- Na zamkniętej karcie naciśnij kolejno Enter, Tab, Enter. Strona powinna przewinąć się do formularza, a adres powinien kończyć się na `#kontakt`.
- Na wąskim ekranie sprawdź menu po przewinięciu strony i zamknięcie klawiszem Escape. Przy włączonym ograniczeniu ruchu treść powinna być widoczna bez animacji i płynnego przewijania.
- W sekcji FAQ rozwiń pytanie klawiszem Enter. Przycisk na karcie usługi powinien otworzyć formularz z wybranym rodzajem zapytania. Przy telefonie i e-mailu sprawdź kopiowanie oraz krótkie powiadomienie.
- Przycisk motywu w nagłówku przełącza wygląd Jasny, Ciemny i Promieniowanie. Wybór zostaje po odświeżeniu. W motywie Promieniowanie widać gwiazdy, a przy ograniczeniu ruchu zostają nieruchome.
- Na początku strony naciśnij Tab. Pierwszy odnośnik powinien przenieść fokus do treści. Pusty formularz powinien powiązać komunikat błędu z polem. Mapa powinna dać się obsłużyć klawiaturą, a wybrany region powinien zostać odczytany.
- Pliki `robots.txt` i `sitemap.xml` wskazują stronę główną i wyłączają `/testy` z indeksowania.

## Grafika

Strona nie używa zdjęć stockowych ani innych obrazów, których Michał nie jest właścicielem.

- Grafika pola pomiarowego w sekcji otwierającej: autorska grafika wektorowa osadzona w stronie, na podstawie `public/pole-pomiarowe.svg`.
- Logo w nagłówku: `public/logo-dawkomierz.webp` z zapasowym `public/logo-dawkomierz.png`.
- Grafika udostępniania: `public/og.png`.
- Krój Sora jest serwowany lokalnie z `public/fonts/`.
- Mapa: województwa, obrys z [polska-geojson](https://github.com/ppatrzyk/polska-geojson).
