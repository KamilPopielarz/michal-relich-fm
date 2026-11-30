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

- Telefony: **+48 530 541 436**, **+48 571 237 970**
- E-mail: biuro.relich@gmail.com
- Stopka: NIP 9581724594 (bez adresu ulicy); CEIDG / JDG

## Gałęzie Git

| Gałąź | Rola |
|-------|------|
| `main` | produkcja (Cloudflare Pages production) |
| `update` | kolejne zmiany przed merge do `main` |
| `messing` | piaskownica / eksperymenty (preview deploy) |

## Cloudflare Pages

Zwykła strona statyczna. Git wgrywa katalog `dist`; nie ma deployu Workera.

- **Build command:** `npm run build`
- **Deploy command:** puste
- **Build output directory:** `dist`
- **Production branch:** `main`
- Szczegółowa instrukcja PL: w Project store → `docs/cloudflare-pages.md`

`wrangler.toml` zawiera tylko `pages_build_output_dir = "./dist"`.

```bash
# Opcjonalny upload z CLI (Pages, nie komenda deploy w Git)
./scripts/deploy-pages.sh
```

### Domena później

Pages → Custom domains → Add → CNAME/APEX na `*.pages.dev` → SSL automatycznie.

## Formularz

Domyślnie mailto. Formspree / Web3Forms: `window.CONTACT_ENDPOINT` (+ opcjonalnie `WEB3FORMS_KEY`).

## Stack

Vite · Tailwind CSS v4 · Fraunces + Sora · zdjęcia Pexels (radiologia)
