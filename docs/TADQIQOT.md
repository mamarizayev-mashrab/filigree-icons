# VS Code ikon mavzusi (File Icon Theme): tadqiqot

> Sana: 2026-12-15
> Manbalar: VS Code rasmiy hujjatlari (2026-12-09 holati), Material Icon Theme repozitoriysi (v5.41.0, oxirgi commit 2026-12-15), Marketplace va Open VSX hujjatlari. Ro'yxat 8-bo'limda.

## Mundarija

1. [Qisqacha xulosa](#1-qisqacha-xulosa)
2. [VS Code File Icon Theme API](#2-vs-code-file-icon-theme-api)
3. [Material Icon Theme qanday qurilgan](#3-material-icon-theme-qanday-qurilgan)
4. [Ikon dizayn qoidalari](#4-ikon-dizayn-qoidalari)
5. [Nashr qilish (2026-yil dekabr holati)](#5-nashr-qilish-2026-yil-dekabr-holati)
6. [Huquqiy masalalar](#6-huquqiy-masalalar)
7. [Kompyuter holati](#7-kompyuter-holati-2026-12-15-da-tekshirildi)
8. [Manbalar](#8-manbalar)

---

## 1. Qisqacha xulosa

- **Ikon mavzusi = JSON manifest + SVG fayllar.** Eng oddiy variantga bitta qator ham kod kerak emas: `package.json` → `contributes.iconThemes` → JSON fayl → SVG ikonlar.
- **Material'ga o'xshash funksiyalar** (papka rangi, shaffoflik, to'yinganlik, foydalanuvchining o'z bog'lamalari, icon pack'lar) uchun TypeScript kod kerak. U sozlama o'zgarganda manifest JSON'ni qayta yozadi.
- **Material Icon Theme v5.41.0:** 911 ta SVG, ~616 ta fayl ikoni yozuvi, ~288 ta papka ikoni, ~160 ta til (languageId) yozuvi. Litsenziya: MIT. Stack: TypeScript, esbuild, vitest, Biome, npm.
- **Muhim o'zgarish:** 2026-yil 1-dekabrda Azure DevOps global PAT tokenlari bekor qilindi. Endi Marketplace'ga ikki yo'l bilan chiqariladi: **GitHub Actions Trusted Publishing** (`vsce publish --oidc`) yoki `.vsix`ni **qo'lda yuklash**. Material'ning o'zi ham `--oidc` ishlatadi.
- **Kompyuter tayyor:** Node 24, npm 11, git, VS Code 1.150, gh (login qilingan). Sinab ko'rildi: `vsce package` → `.vsix` → izolyatsiyalangan profilga o'rnatish. Hammasi ishladi.

---

## 2. VS Code File Icon Theme API

### 2.1. package.json

```jsonc
{
  "contributes": {
    "iconThemes": [
      {
        "id": "my-icons",                      // sozlamada: "workbench.iconTheme": "my-icons"
        "label": "My Icons",                   // "File Icon Theme" ro'yxatida ko'rinadi
        "path": "./dist/my-icon-theme.json",   // manifest fayli
        "_watch": true                         // hujjatlanmagan, pastga qarang
      }
    ]
  }
}
```

- Fayl nomi `*icon-theme.json` bilan tugasa, VS Code unda avtomatik to'ldirish va tekshiruv beradi. Shuning uchun manifestni `xxx-icon-theme.json` deb nomlaymiz.
- **`_watch: true`** rasmiy hujjatda yo'q. VS Code manbasida u shunday yozilgan: `_watch: boolean; // unsupported options to watch location` (`workbenchThemeService.ts:546`). `browser/fileIconThemeData.ts:70` uni ikon mavzulari uchun o'qiydi. Bu bayroq VS Code'ga JSON faylni kuzatib, o'zgarsa qayta yuklashni buyuradi. Material sozlamalarni darhol (oynani qayta yuklamasdan) qo'llash uchun shundan foydalanadi. Rasman qo'llab-quvvatlanmaydi, kelajakda o'zgarishi mumkin.

### 2.2. Eng oddiy ishlaydigan misol (sinovdan o'tgan)

```json
{
  "iconDefinitions": {
    "file":        { "iconPath": "../icons/file.svg" },
    "folder":      { "iconPath": "../icons/folder.svg" },
    "folder-open": { "iconPath": "../icons/folder-open.svg" },
    "typescript":  { "iconPath": "../icons/typescript.svg" }
  },
  "file": "file",
  "folder": "folder",
  "folderExpanded": "folder-open",
  "fileExtensions": { "ts": "typescript" }
}
```

`iconPath` **JSON faylining o'ziga nisbatan** yoziladi (manifest `dist/` ichida bo'lgani uchun `../icons/`).

### 2.3. Manifest xossalari

| Xossa | Vazifasi |
|---|---|
| `iconDefinitions` | Ikon ID → `{ "iconPath": "..." }`. Font ikonlar uchun: `fontCharacter`, `fontColor`, `fontSize`, `fontId` |
| `file` | Standart fayl ikoni (hech narsa mos kelmasa) |
| `folder` / `folderExpanded` | Standart yopiq / ochiq papka. `folder` berilmasa, papka ikoni umuman ko'rinmaydi |
| `rootFolder` / `rootFolderExpanded` | Workspace ildiz papkasi (berilmasa `folder` ishlatiladi) |
| `folderNames` / `folderNamesExpanded` | Papka nomi → ikon |
| `rootFolderNames` / `rootFolderNamesExpanded` | Ildiz papka nomi → ikon |
| `fileExtensions` | Kengaytma (nuqtasiz) → ikon |
| `fileNames` | To'liq fayl nomi → ikon |
| `languageIds` | Til ID (`typescript`, `python`...) → ikon |
| `light` / `highContrast` | Yuqoridagi xaritalarni yorug' / yuqori kontrastli mavzular uchun almashtiradi |
| `hidesExplorerArrows` | `true` bo'lsa, Explorer'dagi strelkalar yashiriladi |
| `showLanguageModeIcons` | `false`: tillarning o'z ikonlarini o'chiradi. `true`: ularni har doim ko'rsatadi |
| `fonts` | Font ikonlar uchun (WOFF, `size` foizda, masalan `"150%"`) |

### 2.4. Moslash (matching) qoidalari

- **Katta-kichik harf farqlanmaydi** (fayl nomi, kengaytma, papka nomi).
- **Glob / wildcard yo'q.** `*.test.ts` kabi naqshlar ishlamaydi, har bir nom aniq yoziladi.
- **Ko'p nuqtali kengaytmalar:** `lib.d.ts` ham `d.ts`ga, ham `ts`ga mos keladi. Amalda aniqrog'i (`d.ts`) ustun turadi. Material `ts.map`, `schema.json`, `spec.ts` kabilarni shu yo'l bilan ajratadi.
- **Ota papka prefiksi:** `fileNames`, `fileExtensions` va `folderNames` kalitlari oldiga **bitta** ota papka nomi qo'yilishi mumkin. Masalan, `"system/win.ini"` faqat bevosita `system` papkasi ichidagi `win.ini`ga ta'sir qiladi.
- **Ustuvorlik tartibi:** ota bilan fayl nomi > fayl nomi > ota bilan kengaytma > kengaytma > languageId > standart `file`.
- `languageIds` til contribution'idagi kengaytma va nomlar orqali ishlaydi. Faylning birinchi qatoriga qarab aniqlash (first-line match) hisobga olinmaydi.

### 2.5. SVG yoki font?

- Fayl ikon mavzusi uchun **SVG tavsiya etiladi** (rangli bo'ladi, sodda). Material ham SVG ishlatadi.
- **Product Icon Theme** (VS Code'ning o'z ikonlari: sidebar, status bar va h.k.) alohida narsa. U faqat **font (WOFF) va bir rangli** ikonlarni qabul qiladi. Material buni alohida extension qilib chiqargan ("Material Product Icons"). Dastlabki rejamizda u yo'q.

---

## 3. Material Icon Theme qanday qurilgan

### 3.1. Papka tuzilishi

```text
vscode-material-icon-theme/
├─ icons/                911 SVG (folder-*-open.svg build paytida yasaladi, git'da yo'q)
├─ src/
│  ├─ core/              vscode'ga bog'liq emas
│  │  ├─ icons/          fileIcons.ts (3824 qator), folderIcons.ts, languageIcons.ts
│  │  ├─ generator/      generateManifest, file/folder/languageGenerator, clones, opacity, saturation
│  │  ├─ models/         tiplar (FileIcon, FolderIcon, Config, Manifest...)
│  │  ├─ patterns/       fayl nomi naqshlari
│  │  ├─ i18n/           18 til tarjimasi (o'zbek tili YO'Q)
│  │  └─ tests/          vitest
│  ├─ extension/         vscode API: commands/, shared/config.ts, tools/changeDetection.ts
│  │  ├─ desktop/extension.ts
│  │  └─ web/extension.ts   (bo'sh: vscode.dev'da fayl tizimi yo'q)
│  ├─ module/            npm paket (`material-icon-theme`) eksporti
│  └─ scripts/           build skriptlari: generateJson, generateOpenFolderIcons, generateClones, checks/, preview/
├─ build/                esbuild konfiguratsiyasi
├─ package.json, package.nls.*.json   (sozlamalar tarjimasi)
├─ material-colors.yml   ruxsat etilgan ranglar palitrasi
└─ svgo.config.js, biome.jsonc, sheriff.config.ts, vitest.config.ts
```

Modullar orasidagi chegara `sheriff` bilan tekshiriladi: `extension` va `module` faqat `core`dan import qila oladi. `core` hech narsaga, ayniqsa `vscode`ga bog'liq emas, shuning uchun uni test qilish oson.

### 3.2. Ikon qanday ta'riflanadi

```ts
// src/core/icons/fileIcons.ts
{ name: 'markdown', fileExtensions: ['md', 'markdown', 'rst'] },
{ name: 'json', fileExtensions: ['json', 'jsonc'], fileNames: ['.jshintrc'] },
{ name: 'toml', fileExtensions: ['toml'], light: true },             // toml_light.svg ham bor
{ name: 'sty', fileExtensions: ['sty'],
  clone: { base: 'tex', color: 'deep-purple-A100' } },               // tex.svg qayta bo'yab yasaladi
{ name: 'angular-component', /* ... */ enabledFor: [IconPack.Angular] }, // faqat shu pack yoqilganda
```

```ts
// src/core/icons/folderIcons.ts: 3 ta papka mavzusi bor (specific | classic | none)
{ name: 'folder-src', folderNames: ['src', 'srcs', 'source', 'sources', 'code'] }
```

- Papka nomlari avtomatik kengaytiriladi: `src` → `src`, `.src`, `_src`, `-src`, `__src__`.
- `patterns` bitta nomdan ko'p variant yasaydi. Masalan, `cosmiconfig` naqshi `.xrc`, `.config/xrc`, `x.config.js/ts/json/yaml...` hosil qiladi.

### 3.3. Build jarayoni (`npm run build`)

1. `clean:dist`, `clean:icons`, `verify` (sheriff)
2. `tsc` (tip tekshiruvi) va `.d.ts`
3. `generateJson` → `dist/material-icons.json` (standart sozlamalar bilan manifest)
4. `generateOpenFolders` → har bir `folder-x.svg`dan `folder-x-open.svg` yasaladi: `id="folder"` path'ining `d` atributi kanonik ochiq papka shakliga almashtiriladi
5. `generateClones` → `clone` ikonlarni qayta bo'yab `*.clone.svg` yasaydi
6. `check` → ikon mavjudligi, ishlatilishi, konfliktlar va papka SVG tuzilishi tekshiriladi
7. esbuild → `dist/extension/desktop/extension.cjs`, `dist/extension/web/extension.cjs`, `dist/module/index.cjs` (CJS, minify, `vscode` external)

### 3.4. Sozlama o'zgarganda nima bo'ladi (runtime)

```text
activate (onStartupFinished)
  └─ detectConfigChanges()
       1. joriy sozlama globalState'dagi eskisi bilan solishtiriladi (deepEqual)
       2. o'zgargan bo'lsa → applyConfigToIcons: file.svg / folder.svg yangi rang bilan qayta yoziladi,
          barcha SVG'ga opacity va saturation qo'llanadi
       3. renameIconFiles: har bir SVG nomiga `~<hash>` qo'shiladi
          (yangi nom = VS Code keshini chetlab o'tish)
       4. generateManifest(config) + customClones → dist/material-icons.json qayta yoziladi
       5. `_watch: true` tufayli VS Code mavzuni o'zi qayta yuklaydi
```

### 3.5. Sozlamalar va buyruqlar (bizga "funksiyalar ro'yxati")

**Sozlamalar** (`material-icon-theme.*`): `activeIconPack`, `files.associations`, `folders.associations`, `rootFolders.associations`, `languages.associations`, `files/folders/languages.customClones`, `folders.theme` (specific/classic/none), `folders.color`, `rootFolders.color`, `files.color`, `opacity`, `saturation`, `hidesExplorerArrows`, `enableLogging`, `logLevel`.

**Buyruqlar:** activateIcons, toggleIconPacks, changeFolderTheme, changeFolderColor, changeRootFolderColor, changeFileColor, restoreDefaultConfig, toggleExplorerArrows, changeOpacity, toggleGrayscale, changeSaturation (hammasida `"enablement": "!isWeb"`).

**package.json'dagi boshqa muhim maydonlar:** `extensionKind: ["ui", "workspace"]`, `capabilities.untrustedWorkspaces.supported: true`, `virtualWorkspaces: true`, `activationEvents: ["onStartupFinished"]`, `main` va `browser` (web versiya).

Foydalanuvchi o'z SVG'sini ham ulay oladi: `"files.associations": { "fileName.ts": "../../icons/custom" }` (yo'l `dist/`ga nisbatan).

### 3.6. Sifat vositalari

Biome (lint va format), vitest (testlar), sheriff (modul chegaralari), svgo (SVG optimallashtirish), svg-color-linter (palitrani tekshirish), husky + lint-staged + commitlint (Conventional Commits), puppeteer (README uchun preview PNG), changelog-machine (CHANGELOG va versiya), renovate (bog'liqliklarni yangilash).

### 3.7. Reliz (GitHub Actions, qo'lda ishga tushiriladi)

`npm ci` → changelog va versiya → `npm run preversion` (preview, svgo) → test → `vsce package` → attest → git tag → GitHub Release → parallel ravishda:

- **Open VSX:** token bilan (`HaaLeo/publish-vscode-extension`)
- **Marketplace:** `vsce publish --oidc --packagePath x.vsix`
- **npm:** `npm publish --provenance`

### 3.8. `.vscodeignore`: "allowlist" usuli

Avval hammasi chiqarib tashlanadi (`**/*`), keyin faqat keraklilari `!` bilan qo'shiladi: `dist/extension`, `dist/material-icons.json`, `icons`, `package.json`, `package.nls*.json`, README, CHANGELOG, LICENSE, logo.png.

---

## 4. Ikon dizayn qoidalari

- **16×16 viewBox** va piksel to'riga tekislash. Cho'qqilar butun sonlarda bo'lsin, kasr sonlardan qoching, aks holda ikon 16px'da xira chiqadi. (Material'da eski ikonlar boshqa o'lchamda ham bor: 384 tasi 16×16, 258 tasi 32×32, 144 tasi 24×24.)
- **Chetdan bo'sh joy** qoldiring, ikon chegaraga tegib turmasin.
- **Detal kam bo'lsin:** 16px'da tanib olinishi kerak. Egri chiziqlar mumkin, lekin to'g'ri chiziqlar tiniqroq chiqadi.
- **Palitra:** faqat Material Design ranglari. `#000000` va `#ffffff` taqiqlangan.
- **Papka ikoni tuzilishi:**

  ```svg
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
    <path id="folder" fill="#4caf50" d="(kanonik papka shakli)"/>
    <path id="motive" fill="#c8e6c9" d="(belgi)"/>
  </svg>
  ```

  Papka foni to'qroq ton (palitraning 4–6-qatori, masalan 500), belgi (motive) och ton (2-qator, masalan 100). Faqat yopiq variant chiziladi, ochig'i avtomatik yasaladi.
- **Yorug' mavzu:** to'q rangli ikon oq fonda ko'rinmasa, `name_light.svg` qo'shiladi (`light: true`). Yuqori kontrast uchun `name_highContrast.svg`.
- **Hajm:** Material'da o'rtacha 783 bayt. svgo bilan optimallashtiriladi. SVG ichiga base64 rasm qo'yilmaydi.
- **Vositalar:** Inkscape (bepul) yoki Figma. Tayyor belgilar: Pictogrammers MDI, Google Material Symbols (litsenziyasi 6-bo'limda).

---

## 5. Nashr qilish (2026-yil dekabr holati)

### 5.1. Visual Studio Marketplace

1. https://marketplace.visualstudio.com/manage sahifasiga Microsoft akkaunti bilan kiriladi → **Create publisher**: **ID** (URL'da ishlatiladi, **keyin o'zgartirib bo'lmaydi**) va **Name**.
2. **PAT tokenlar 2026-12-01 dan beri ishlamaydi.** Qolgan yo'llar:
   - **A) Qo'lda yuklash:** `vsce package` → `.vsix` → manage sahifasida yuklash. Rasmiy hujjat buni variant sifatida ko'rsatadi. Yangi extension uchun eng ishonchli birinchi qadam.
   - **B) GitHub Actions Trusted Publishing (tavsiya etiladi):** publisher sahifasi → Trusted Publishing → Create. To'ldiriladigan maydonlar: policy nomi, repository owner (shaxsiy GitHub login ham bo'ladi), repository, workflow fayli (`publish.yml`), environment (ixtiyoriy). Workflow'ga `permissions: { contents: read, id-token: write }` va `npx @vscode/vsce publish --oidc` yoziladi. Repo private bo'lsa, policy yaratilgach 48 soat ichida birinchi marta ishga tushirish kerak. Vaqtinchalik ruxsat 15 daqiqa amal qiladi. `--oidc` bayrog'i vsce 4.1.1 da borligi tekshirildi.
   - C) Azure Pipelines + Entra ID (`--azure-credential`): bizga kerak emas.
   - **Noma'lum:** mutlaqo yangi extension'ning birinchi versiyasini OIDC bilan chiqarish mumkinmi, hujjatlarda aytilmagan. Xavfsiz yo'l: 1-versiyani qo'lda, keyingilarini OIDC bilan chiqarish.
3. **Qoidalar:**
   - `icon` **PNG, kamida 128×128** bo'lishi kerak (SVG mumkin emas).
   - README va CHANGELOG'dagi rasmlar **https** orqali ochilishi va **SVG bo'lmasligi** kerak (ishonchli badge provayderlari bundan mustasno). Paket ichidagi SVG ikonlarga bu taalluqli emas, sinovda ular muammosiz paketlandi.
   - `keywords` 30 tadan oshmasin. `name` va `displayName` noyob bo'lishi kerak. O'chirilgan nom abadiy band bo'lib qoladi, o'chirilgan versiya raqami qayta ishlatilmaydi.
   - Versiya faqat `major.minor.patch` ko'rinishida (`-beta` kabi qo'shimchalar yo'q). Pre-release `--pre-release` bayrog'i bilan chiqariladi. Tavsiya: juft minor = reliz (0.2.x), toq minor = pre-release (0.3.x). Pre-release uchun `engines.vscode` ≥ 1.63.
   - `@types/vscode` versiyasi `engines.vscode`dan baland bo'lmasligi kerak (vsce buni tekshiradi).
   - Windows'da build qilinganda `node_modules`ning POSIX atributlari yo'qoladi. Shuning uchun kodni esbuild bilan bitta faylga yig'amiz (paketga `node_modules` kirmaydi) va nashrni CI'da (Linux) qilamiz.

### 5.2. Open VSX (VSCodium, Cursor, Windsurf va boshqa muharrirlar uchun)

1. https://accounts.eclipse.org/user/register (GitHub username maydonini to'ldirib) → open-vsx.org'ga GitHub bilan kiriladi → profilda "Log in with Eclipse" → **Publisher Agreement** imzolanadi.
2. Token: https://open-vsx.org/user-settings/tokens
3. `npx ovsx create-namespace <publisher> -p <token>`. Bu nom `package.json`dagi `publisher` bilan **harfma-harf bir xil** bo'lishi kerak (katta-kichik harf ham).
4. Birinchi versiya **token bilan** chiqariladi: `npx ovsx publish <fayl>.vsix -p <token>`
5. Namespace egasi bo'lish uchun GitHub'da issue ochiladi: https://github.com/EclipseFdn/open-vsx.org/issues/new/choose (aks holda extension yonida "unverified" belgisi chiqadi).
6. Keyin Trusted Publishing yoqiladi: https://open-vsx.org/user-settings/trusted-publishers → `npx ovsx publish --trusted-publishing`

### 5.3. Mahalliy sinov

- `F5` → Extension Development Host. `launch.json`ga `--disable-extensions` qo'shamiz, shunda o'rnatilgan Material bizni chalg'itmaydi.
- `Ctrl+Shift+P` → "Preferences: File Icon Theme" → bizning mavzu tanlanadi.
- `code --install-extension my-0.0.1.vsix` (asosiy VS Code'ga) yoki izolyatsiyalangan profilga: `code --user-data-dir <papka> --extensions-dir <papka> --install-extension ...`

---

## 6. Huquqiy masalalar

- **Material Icon Theme MIT litsenziyali.** Kod va ikonlarni ishlatish, o'zgartirish va tarqatish mumkin, lekin **mualliflik va litsenziya matnini saqlash shart** (`Copyright (c) 2025 Material Extensions`).
- **Nom va brend:** "Material Icon Theme" nomi, logotipi va `PKief` publisher'i ishlatilmaydi, rasmiy aloqa borligi da'vo qilinmaydi. Marketplace nomning noyob bo'lishini talab qiladi.
- **Brend logotiplari** (React, TypeScript, Git...) egalarining savdo belgilaridir. Ikon mavzularida ulardan fayl turini ko'rsatish uchun foydalanish odatiy amaliyot, lekin "rasmiy" deb ko'rsatilmaydi.
- **Tayyor ikon to'plamlari:** Google Material Symbols Apache 2.0 litsenziyasida. Pictogrammers MDI'ning litsenziyasini foydalanishdan oldin alohida tekshiramiz. Qaysi biridan olinsa, README yoki NOTICE faylida ko'rsatiladi.

---

## 7. Kompyuter holati (2026-12-15 da tekshirildi)

| Vosita | Holat |
|---|---|
| Node.js | v24.21.0 ✅ |
| npm | 11.19.0 ✅ |
| git | 2.56.0 ✅ (user.name va user.email sozlangan) |
| VS Code | 1.150.0 ✅ |
| GitHub CLI | 2.103.2 ✅ (login qilingan, `repo` va `workflow` huquqlari bor) |
| vsce | global o'rnatilmagan, `npx` yoki devDependency orqali ishlaydi (4.1.1) ✅ |
| ovsx | `npx` orqali (1.5.0) |
| SVG muharrir | ❌ Inkscape ham, Figma ham yo'q. Ikonni qo'lda chizish uchun kerak bo'ladi |
| O'rnatilgan | Material Icon Theme 5.41.0 (faol), One Dark Pro |

**npm'dagi joriy versiyalar (2026-12-15):** typescript 7.0.2, @types/vscode 1.150.0, esbuild 0.28.2, vitest 5.1.2, @biomejs/biome 2.6.11, svgo 4.1.0, tsx 4.23.16, chroma-js 3.3.0.

**Smoke test:** 4 ta SVG'li minimal mavzu yasaldi → `vsce package` (3.3 KB `.vsix`) → izolyatsiyalangan VS Code profiliga o'rnatildi ✅. Asosiy VS Code'ga tegilmadi.

---

## 8. Manbalar

- https://code.visualstudio.com/api/extension-guides/file-icon-theme
- https://code.visualstudio.com/api/extension-guides/product-icon-theme
- https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- https://developer.microsoft.com/blog/trusted-publishing-visual-studio-marketplace/
- https://github.com/eclipse/openvsx/wiki/Publishing-Extensions
- https://github.com/eclipse/openvsx/wiki/Namespace-Access
- https://github.com/eclipse/openvsx/wiki/Trusted-Publishing
- https://github.com/material-extensions/vscode-material-icon-theme (v5.41.0)
- VS Code manbasi: `src/vs/workbench/services/themes/common/workbenchThemeService.ts`, `src/vs/workbench/services/themes/browser/fileIconThemeData.ts`
