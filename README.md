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
- **Deploy command:** `printf '%s' "$WEB3FORMS_ACCESS_KEY" | npx wrangler secret put WEB3FORMS_ACCESS_KEY && npx wrangler deploy`
- **Production branch:** `main`
- Szczegółowa instrukcja PL: w Project store → `docs/cloudflare-pages.md`

Deploy wgrywa `dist` i Workera z `worker/index.js`. Worker serwuje pliki statyczne i przyjmuje `POST /api/kontakt`. Przed wdrożeniem ta sama komenda kopiuje zmienną builda `WEB3FORMS_ACCESS_KEY` do sekretu Workera. Sam sekret builda nie jest widoczny w czasie żądania. Nie dodawaj `pages_build_output_dir`: wtedy Wrangler traktuje projekt jak Pages i odrzuca binding `ASSETS`.

```bash
# Opcjonalny upload z CLI
./scripts/deploy-pages.sh
```

### Domena później

Pages → Custom domains → Add → CNAME/APEX na `*.pages.dev` → SSL automatycznie.

## Formularz

Wysłanie idzie na serwer (`POST /api/kontakt`), nie otwiera programu pocztowego. Worker przekazuje treść do Web3Forms, a stamtąd na biuro.relich@gmail.com.

W ustawieniach builda Cloudflare musi być zmienna `WEB3FORMS_ACCESS_KEY` (sekret builda). Komenda deploy wgrywa ją jako sekret Workera o tej samej nazwie. Klucza nie ma w repozytorium.

Klucz powstaje na https://web3forms.com po podaniu adresu **biuro.relich@gmail.com** i potwierdzeniu maila. Bez tej zmiennej w buildzie formularz pokazuje błąd i nic nie wysyła.

## Testy podstawowe

Adres `/testy` nie jest w menu strony. Hasło to sekret `TESTY_PASSWORD`, nie plik w repozytorium. Lokalnie skopiuj `.env.example` do `.env` (placeholder `zmien-mnie`).

Aparaty i protokoły na Cloudflare trzyma D1 `TESTY_DB`. Blok w `wrangler.toml` jest zakomentowany, żeby deploy formularza przeszedł zanim baza powstanie. Utworzenie:

```bash
printf '%s' "$TESTY_PASSWORD" | npx wrangler secret put TESTY_PASSWORD
npx wrangler d1 create michal-relich-testy
```

Wklej `database_id` do `wrangler.toml`, usuń `#` przy bloku D1 i wdróż jeszcze raz. Tabela utworzy się przy pierwszym zapisie; można też wykonać `npx wrangler d1 migrations apply michal-relich-testy --remote`.

## Stack

Vite · Tailwind CSS v4 · Fraunces + Sora

## Grafika

Strona nie używa zdjęć stockowych ani innych obrazów, których Michał nie jest właścicielem.

- Pasek nad zakładkami oferty to schemat zakresu w CSS.
- Mapa: województwa, obrys z [polska-geojson](https://github.com/ppatrzyk/polska-geojson).
