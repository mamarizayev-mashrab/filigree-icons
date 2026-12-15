# Ish rejasi

> Tadqiqot: [TADQIQOT.md](./TADQIQOT.md). Bu reja ish davomida yangilanib boradi.

## 1. Taklif qilinayotgan arxitektura

Material'ning sinovdan o'tgan tuzilishini olamiz, lekin soddalashtirilgan holda:

```text
Extinsion/
├─ icons/                    SVG ikonlar (16×16). Papkalarning faqat yopiq varianti saqlanadi
├─ src/
│  ├─ core/                  vscode'ga bog'liq emas (test qilish oson)
│  │  ├─ icons/              fileIcons.ts · folderIcons.ts · languageIcons.ts   ← ikonlar ro'yxati
│  │  ├─ generator/          generateManifest.ts va yordamchilari
│  │  └─ models/             tiplar
│  ├─ extension/             vscode API: sozlamalar, buyruqlar, o'zgarishlarni kuzatish
│  └─ scripts/               build vaqtida ishlaydi: generateJson, generateOpenFolders, checks, preview
├─ dist/                     build natijasi (git'ga kirmaydi)
├─ docs/                     shu hujjatlar
├─ .vscode/launch.json       F5 (--disable-extensions bilan)
├─ package.json · tsconfig.json · .vscodeignore · biome.json · vitest.config.ts
└─ LICENSE · README.md · CHANGELOG.md · logo.png
```

**Asosiy tamoyillar:**

- Ikonlar ro'yxati TypeScript'da yoziladi → build paytida manifest JSON avtomatik yasaladi (JSON'ni qo'lda yozmaymiz).
- `core` qismi `vscode`ga bog'liq emas, shuning uchun vitest bilan oson test qilinadi.
- Papkaning ochiq varianti yopig'idan avtomatik yasaladi.
- Paketga faqat `dist/`, `icons/` va zarur fayllar kiradi (allowlist `.vscodeignore`).

**Stack:** TypeScript, esbuild (bundle), tsx (skriptlar), vitest (test), Biome (lint/format), svgo (SVG optimallashtirish), chroma-js (rang hisob-kitobi, 2-bosqichdan boshlab).

> Eslatma: npm'dagi eng so'nggi `typescript` 7.0.2 (native kompilyator). Material TS 7 bilan tip tekshiradi, eski JS API kerak bo'ladigan vositalar uchun esa TS 6'ga alias qo'ygan. Biz faqat esbuild, vitest va Biome ishlatsak, TS 7 yetarli bo'lishi kerak. Buni skelet yasash paytida tekshiramiz.

> `engines.vscode`ni pastroq qo'yamiz (masalan `^1.80.0`), shunda Cursor, Windsurf kabi VS Code fork'larida ham ishlaydi. `@types/vscode` versiyasi `engines`dan baland bo'lmasligi kerak.

## 2. Bosqichlar

### 0-bosqich: qarorlar (sizdan)

- [ ] Extension nomi (`name` + `displayName`): Marketplace'da bo'sh ekanini tekshiramiz
- [ ] Publisher ID (keyin o'zgartirib bo'lmaydi)
- [ ] Ikonlar manbasi va vizual uslub (pastdagi 3-bo'lim)
- [ ] Tillar: sozlamalar matni va README (o'zbek / rus / ingliz)
- [ ] GitHub repo: public yoki private

### 1-bosqich: MVP (statik mavzu) ✅ 2026-12-15

> Uslub: piksel-art. Ikonlar `src/design/` da ASCII to'r sifatida chiziladi va `npm run draw` bilan SVG'ga aylanadi. `_light` variantlar hozircha kerak bo'lmadi: preview'da ikkala fonda ham yaxshi ko'rinadi.

- [x] Loyiha skeleti: package.json, tsconfig, esbuild, launch.json, .vscodeignore
- [x] Ikon ta'rif modeli + `generateManifest` + `generateJson` skripti
- [x] Standart ikonlar: file, folder, folder-open, folder-root, folder-root-open
- [x] ~50 ta eng ko'p uchraydigan fayl ikoni:
      ts, d.ts, js, jsx/tsx (react), json, md, html, css, scss, py, java, c, cpp, cs, go, rs, php, rb, kt, swift, dart, lua,
      sh, ps1, sql, yaml, xml, toml, vue, svelte, rasm (png/jpg/svg/gif/webp/ico), font, pdf, arxiv (zip/rar/7z), log,
      .gitignore, package.json, lock fayllar, .env, Dockerfile, LICENSE, README, CHANGELOG, tsconfig, test fayllar (spec/test), .editorconfig
- [x] ~30 ta papka ikoni:
      src, dist/build/out, components, assets, images, public, test/tests/\_\_tests\_\_, docs, config, scripts, utils/helpers/lib,
      styles/css, api, node_modules, .git, .github, .vscode, hooks, pages, routes, services, store, types, models, layouts,
      i18n/locales, database/db, server, client
- [x] Ochiq papka ikonlarini avtomatik yasash
- [x] Yorug' mavzu uchun `_light` variantlar (kerak bo'lgan joyda)
- [x] Testlar: manifest to'g'riligi, har bir ikon fayli mavjudligi, nomlar to'qnashmasligi
- [x] F5 bilan sinov → `vsce package` → mahalliy o'rnatish

### 2-bosqich: sozlamalar ✅ 2026-12-15

> Material'dan farqli yo'l: SVG fayllarni tahrirlash o'rniga ikonlar kod orqali yangi ranglarda `dist/custom-<hash>/` ga qayta chiziladi, manifest shu papkaga ishora qiladi. Standart sozlamada paketdagi `icons/` ishlatiladi. E2E test: `npm run test:e2e`.

- [x] `folders.theme` (specific / classic / none) va `hidesExplorerArrows`
- [x] `files.associations`, `folders.associations`, `languages.associations`
- [x] `folders.color`, `files.color`, `rootFolders.color`
- [x] `opacity` va `saturation`
- [x] Runtime'da qayta generatsiya + `_watch` + `custom-<hash>` papka
- [x] Buyruqlar (QuickPick orqali)

### 3-bosqich: kengaytirilgan imkoniyatlar ✅ 2026-12-15

> Eslatma: o'zbek tarjimasi tayyor, lekin VS Code'da rasmiy o'zbek til paketi yo'q — u faqat VS Code `uz` tilida ishga tushirilganda ko'rinadi. PNG'lar brauzersiz, to'g'ridan-to'g'ri piksel to'rdan yasaladi. CI E2E testni ham ishga tushiradi (xvfb).

- [x] Icon pack'lar (react, angular, vue, nest...)
- [x] Clone'lar: build vaqtida va foydalanuvchining `customClones` sozlamasi orqali
- [x] Fayl nomi naqshlari (cosmiconfig, dotfile...)
- [x] i18n: **o'zbek tili** (Material'da yo'q!), rus, ingliz
- [x] README uchun preview rasm generatori (PNG)
- [x] CI: build, test va SVG tekshiruvlari

### 4-bosqich: nashr

- [ ] Logo (PNG, 128×128 yoki kattaroq), README (https orqali ochiladigan PNG rasmlar), CHANGELOG, LICENSE
- [ ] Marketplace publisher yaratish → 1-versiyani qo'lda yuklash
- [ ] Open VSX: akkaunt, kelishuv, namespace, 1-versiya token bilan
- [ ] GitHub Actions reliz workflow: `vsce publish --oidc` + Open VSX trusted publishing

### 5-bosqich: o'sish

- [ ] Ikonlar sonini yuzlab ko'paytirish
- [ ] Web (vscode.dev) qo'llab-quvvatlash
- [ ] (ixtiyoriy) Product icon theme, npm paket

## 3. Ikonlar manbasi: variantlar

| Variant | Afzalligi | Kamchiligi |
|---|---|---|
| **A) Hammasini o'zimiz chizamiz** | To'liq original, boshqalardan ajralib turadi | Eng ko'p mehnat. Brend logotiplarini qayta chizish qiyin |
| **B) Material'ni fork qilish** (MIT) | 900+ ikon darhol tayyor | "Nusxa" taassuroti qoladi. Marketplace'da fork'lar ko'p, ajralib turish qiyin. O'rganish kam bo'ladi |
| **C) Gibrid** (tavsiya) | Arxitektura va uslub o'zimizniki. Brend logotiplari uchun Material'ning MIT ikonlaridan mualliflik ko'rsatilgan holda foydalanib, asta-sekin o'zimiznikiga almashtiramiz | Litsenziya va mualliflikni tartibli yuritish kerak |

Vizual uslub ham tanlanadi: Material'ga yaqin (tekis ranglar, Material palitra) yoki o'ziga xos uslub (masalan yumaloq/soft, outline, pastel).
