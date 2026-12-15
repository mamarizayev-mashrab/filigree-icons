# VS Code File Icon Theme: research

> Date: 2026-12-15
> Sources: official VS Code documentation (as of 2026-12-09), the Material Icon Theme repository (v5.41.0, last commit 2026-12-15), Marketplace and Open VSX documentation. Full list in section 8.

## Contents

1. [Summary](#1-summary)
2. [VS Code File Icon Theme API](#2-vs-code-file-icon-theme-api)
3. [How Material Icon Theme is built](#3-how-material-icon-theme-is-built)
4. [Icon design rules](#4-icon-design-rules)
5. [Publishing (as of December 2026)](#5-publishing-as-of-december-2026)
6. [Legal considerations](#6-legal-considerations)
7. [Machine status](#7-machine-status-checked-on-2026-12-15)
8. [Sources](#8-sources)

---

## 1. Summary

- **Icon theme = JSON manifest + SVG files.** The simplest version needs no code at all: `package.json` → `contributes.iconThemes` → JSON file → SVG icons.
- **Material-like features** (folder color, opacity, saturation, user-defined associations, icon packs) need TypeScript code. It rewrites the manifest JSON whenever a setting changes.
- **Material Icon Theme v5.41.0:** 911 SVGs, ~616 file icon entries, ~288 folder icons, ~160 language (languageId) entries. License: MIT. Stack: TypeScript, esbuild, vitest, Biome, npm.
- **Important change:** on 1 December 2026 Azure DevOps global PAT tokens were retired. Publishing to the Marketplace now works in two ways: **GitHub Actions Trusted Publishing** (`vsce publish --oidc`) or **manual upload** of the `.vsix`. Material itself uses `--oidc`.
- **The machine is ready:** Node 24, npm 11, git, VS Code 1.150, gh (logged in). Tested: `vsce package` → `.vsix` → install into an isolated profile. Everything worked.

---

## 2. VS Code File Icon Theme API

### 2.1. package.json

```jsonc
{
  "contributes": {
    "iconThemes": [
      {
        "id": "my-icons",                      // in settings: "workbench.iconTheme": "my-icons"
        "label": "My Icons",                   // shown in the "File Icon Theme" list
        "path": "./dist/my-icon-theme.json",   // manifest file
        "_watch": true                         // undocumented, see below
      }
    ]
  }
}
```

- If the file name ends with `*icon-theme.json`, VS Code provides autocompletion and validation for it. That is why we name the manifest `xxx-icon-theme.json`.
- **`_watch: true`** is not in the official docs. The VS Code source declares it as `_watch: boolean; // unsupported options to watch location` (`workbenchThemeService.ts:546`). `browser/fileIconThemeData.ts:70` reads it for icon themes. The flag tells VS Code to watch the JSON file and reload it when it changes. Material uses this to apply settings instantly (without reloading the window). It is not officially supported and may change in the future.

### 2.2. Minimal working example (tested)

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

`iconPath` is written **relative to the JSON file itself** (`../icons/` because the manifest lives in `dist/`).

### 2.3. Manifest properties

| Property | Purpose |
|---|---|
| `iconDefinitions` | Icon ID → `{ "iconPath": "..." }`. For font icons: `fontCharacter`, `fontColor`, `fontSize`, `fontId` |
| `file` | Default file icon (when nothing else matches) |
| `folder` / `folderExpanded` | Default closed / open folder. If `folder` is not set, no folder icon is shown at all |
| `rootFolder` / `rootFolderExpanded` | Workspace root folder (falls back to `folder` if not set) |
| `folderNames` / `folderNamesExpanded` | Folder name → icon |
| `rootFolderNames` / `rootFolderNamesExpanded` | Root folder name → icon |
| `fileExtensions` | Extension (without the dot) → icon |
| `fileNames` | Full file name → icon |
| `languageIds` | Language ID (`typescript`, `python`...) → icon |
| `light` / `highContrast` | Override the maps above for light / high-contrast themes |
| `hidesExplorerArrows` | If `true`, the arrows in the Explorer are hidden |
| `showLanguageModeIcons` | `false`: disables the languages' own icons. `true`: always shows them |
| `fonts` | For font icons (WOFF, `size` as a percentage, e.g. `"150%"`) |

### 2.4. Matching rules

- **Case-insensitive** (file name, extension, folder name).
- **No glob / wildcards.** Patterns like `*.test.ts` do not work; every name is written out explicitly.
- **Multi-dot extensions:** `lib.d.ts` matches both `d.ts` and `ts`. In practice the more specific one (`d.ts`) wins. Material distinguishes `ts.map`, `schema.json`, `spec.ts` and similar this way.
- **Parent folder prefix:** keys in `fileNames`, `fileExtensions` and `folderNames` may be prefixed with **one** parent folder name. For example, `"system/win.ini"` only applies to `win.ini` directly inside a `system` folder.
- **Precedence:** file name with parent > file name > extension with parent > extension > languageId > default `file`.
- `languageIds` works through the extensions and names in the language contribution. Detection by the file's first line (first-line match) is not taken into account.

### 2.5. SVG or font?

- **SVG is recommended** for a file icon theme (colored, simple). Material uses SVG too.
- A **Product Icon Theme** (VS Code's own icons: sidebar, status bar, etc.) is a separate thing. It only accepts **font (WOFF), single-color** icons. Material ships it as a separate extension ("Material Product Icons"). It is not in our initial plan.

---

## 3. How Material Icon Theme is built

### 3.1. Folder structure

```text
vscode-material-icon-theme/
├─ icons/                911 SVGs (folder-*-open.svg are generated at build time, not in git)
├─ src/
│  ├─ core/              no dependency on vscode
│  │  ├─ icons/          fileIcons.ts (3824 lines), folderIcons.ts, languageIcons.ts
│  │  ├─ generator/      generateManifest, file/folder/languageGenerator, clones, opacity, saturation
│  │  ├─ models/         types (FileIcon, FolderIcon, Config, Manifest...)
│  │  ├─ patterns/       file name patterns
│  │  ├─ i18n/           translations for 18 languages (no Uzbek)
│  │  └─ tests/          vitest
│  ├─ extension/         vscode API: commands/, shared/config.ts, tools/changeDetection.ts
│  │  ├─ desktop/extension.ts
│  │  └─ web/extension.ts   (empty: vscode.dev has no file system)
│  ├─ module/            npm package (`material-icon-theme`) exports
│  └─ scripts/           build scripts: generateJson, generateOpenFolderIcons, generateClones, checks/, preview/
├─ build/                esbuild configuration
├─ package.json, package.nls.*.json   (settings translations)
├─ material-colors.yml   palette of allowed colors
└─ svgo.config.js, biome.jsonc, sheriff.config.ts, vitest.config.ts
```

Module boundaries are enforced with `sheriff`: `extension` and `module` may only import from `core`. `core` depends on nothing, in particular not on `vscode`, which makes it easy to test.

### 3.2. How an icon is defined

```ts
// src/core/icons/fileIcons.ts
{ name: 'markdown', fileExtensions: ['md', 'markdown', 'rst'] },
{ name: 'json', fileExtensions: ['json', 'jsonc'], fileNames: ['.jshintrc'] },
{ name: 'toml', fileExtensions: ['toml'], light: true },             // toml_light.svg also exists
{ name: 'sty', fileExtensions: ['sty'],
  clone: { base: 'tex', color: 'deep-purple-A100' } },               // generated by recoloring tex.svg
{ name: 'angular-component', /* ... */ enabledFor: [IconPack.Angular] }, // only when this pack is enabled
```

```ts
// src/core/icons/folderIcons.ts: there are 3 folder themes (specific | classic | none)
{ name: 'folder-src', folderNames: ['src', 'srcs', 'source', 'sources', 'code'] }
```

- Folder names are expanded automatically: `src` → `src`, `.src`, `_src`, `-src`, `__src__`.
- `patterns` generate many variants from one name. For example, the `cosmiconfig` pattern produces `.xrc`, `.config/xrc`, `x.config.js/ts/json/yaml...`.

### 3.3. Build process (`npm run build`)

1. `clean:dist`, `clean:icons`, `verify` (sheriff)
2. `tsc` (type check) and `.d.ts`
3. `generateJson` → `dist/material-icons.json` (manifest with default settings)
4. `generateOpenFolders` → a `folder-x-open.svg` is generated from every `folder-x.svg`: the `d` attribute of the `id="folder"` path is replaced with the canonical open-folder shape
5. `generateClones` → recolors `clone` icons into `*.clone.svg`
6. `check` → verifies icon existence, usage, conflicts and folder SVG structure
7. esbuild → `dist/extension/desktop/extension.cjs`, `dist/extension/web/extension.cjs`, `dist/module/index.cjs` (CJS, minified, `vscode` external)

### 3.4. What happens when a setting changes (runtime)

```text
activate (onStartupFinished)
  └─ detectConfigChanges()
       1. the current config is compared with the old one in globalState (deepEqual)
       2. if it changed → applyConfigToIcons: file.svg / folder.svg are rewritten with the new color,
          opacity and saturation are applied to every SVG
       3. renameIconFiles: `~<hash>` is appended to every SVG name
          (new name = bypasses the VS Code cache)
       4. generateManifest(config) + customClones → dist/material-icons.json is rewritten
       5. thanks to `_watch: true`, VS Code reloads the theme by itself
```

### 3.5. Settings and commands (our "feature list")

**Settings** (`material-icon-theme.*`): `activeIconPack`, `files.associations`, `folders.associations`, `rootFolders.associations`, `languages.associations`, `files/folders/languages.customClones`, `folders.theme` (specific/classic/none), `folders.color`, `rootFolders.color`, `files.color`, `opacity`, `saturation`, `hidesExplorerArrows`, `enableLogging`, `logLevel`.

**Commands:** activateIcons, toggleIconPacks, changeFolderTheme, changeFolderColor, changeRootFolderColor, changeFileColor, restoreDefaultConfig, toggleExplorerArrows, changeOpacity, toggleGrayscale, changeSaturation (all with `"enablement": "!isWeb"`).

**Other important fields in package.json:** `extensionKind: ["ui", "workspace"]`, `capabilities.untrustedWorkspaces.supported: true`, `virtualWorkspaces: true`, `activationEvents: ["onStartupFinished"]`, `main` and `browser` (web version).

Users can also plug in their own SVG: `"files.associations": { "fileName.ts": "../../icons/custom" }` (path relative to `dist/`).

### 3.6. Quality tooling

Biome (lint and format), vitest (tests), sheriff (module boundaries), svgo (SVG optimization), svg-color-linter (palette check), husky + lint-staged + commitlint (Conventional Commits), puppeteer (preview PNGs for the README), changelog-machine (CHANGELOG and version), renovate (dependency updates).

### 3.7. Release (GitHub Actions, triggered manually)

`npm ci` → changelog and version → `npm run preversion` (preview, svgo) → test → `vsce package` → attest → git tag → GitHub Release → in parallel:

- **Open VSX:** with a token (`HaaLeo/publish-vscode-extension`)
- **Marketplace:** `vsce publish --oidc --packagePath x.vsix`
- **npm:** `npm publish --provenance`

### 3.8. `.vscodeignore`: the "allowlist" approach

First everything is excluded (`**/*`), then only the needed files are added back with `!`: `dist/extension`, `dist/material-icons.json`, `icons`, `package.json`, `package.nls*.json`, README, CHANGELOG, LICENSE, logo.png.

---

## 4. Icon design rules

- **16×16 viewBox** and pixel-grid alignment. Keep vertices on whole numbers and avoid fractions, otherwise the icon renders blurry at 16px. (Material also has older icons at other sizes: 384 are 16×16, 258 are 32×32, 144 are 24×24.)
- **Leave padding** so the icon does not touch the edge.
- **Keep detail low:** it must be recognizable at 16px. Curves are fine, but straight lines render crisper.
- **Palette:** Material Design colors only. `#000000` and `#ffffff` are forbidden.
- **Folder icon structure:**

  ```svg
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
    <path id="folder" fill="#4caf50" d="(canonical folder shape)"/>
    <path id="motive" fill="#c8e6c9" d="(symbol)"/>
  </svg>
  ```

  The folder body uses a darker shade (rows 4–6 of the palette, e.g. 500), the symbol (motive) a light shade (row 2, e.g. 100). Only the closed variant is drawn; the open one is generated automatically.
- **Light theme:** if a dark icon is not visible on a white background, add `name_light.svg` (`light: true`). For high contrast, `name_highContrast.svg`.
- **Size:** Material averages 783 bytes. Optimized with svgo. No base64 images inside SVGs.
- **Tools:** Inkscape (free) or Figma. Ready-made symbols: Pictogrammers MDI, Google Material Symbols (licensing in section 6).

---

## 5. Publishing (as of December 2026)

### 5.1. Visual Studio Marketplace

1. Sign in at https://marketplace.visualstudio.com/manage with a Microsoft account → **Create publisher**: **ID** (used in URLs, **cannot be changed later**) and **Name**.
2. **PAT tokens have not worked since 2026-12-01.** Remaining options:
   - **A) Manual upload:** `vsce package` → `.vsix` → upload on the manage page. The official docs list this as an option. The most reliable first step for a new extension.
   - **B) GitHub Actions Trusted Publishing (recommended):** publisher page → Trusted Publishing → Create. Fields to fill in: policy name, repository owner (a personal GitHub login works too), repository, workflow file (`publish.yml`), environment (optional). The workflow needs `permissions: { contents: read, id-token: write }` and `npx @vscode/vsce publish --oidc`. If the repo is private, it must run for the first time within 48 hours of creating the policy. The temporary credential is valid for 15 minutes. Verified that the `--oidc` flag exists in vsce 4.1.1.
   - C) Azure Pipelines + Entra ID (`--azure-credential`): not needed for us.
   - **Unknown:** the docs do not say whether the very first version of a brand-new extension can be published with OIDC. Safe path: publish v1 manually, later versions with OIDC.
3. **Rules:**
   - `icon` must be a **PNG, at least 128×128** (SVG is not allowed).
   - Images in the README and CHANGELOG must load over **https** and **must not be SVG** (trusted badge providers excepted). This does not apply to the SVG icons inside the package; in testing they were packaged without issues.
   - No more than 30 `keywords`. `name` and `displayName` must be unique. A deleted name stays reserved forever, and a deleted version number cannot be reused.
   - Versions must be `major.minor.patch` only (no suffixes like `-beta`). Pre-releases are published with the `--pre-release` flag. Recommendation: even minor = release (0.2.x), odd minor = pre-release (0.3.x). Pre-releases require `engines.vscode` ≥ 1.63.
   - The `@types/vscode` version must not be higher than `engines.vscode` (vsce checks this).
   - Building on Windows loses the POSIX attributes of `node_modules`. That is why we bundle the code into a single file with esbuild (no `node_modules` in the package) and publish from CI (Linux).

### 5.2. Open VSX (for VSCodium, Cursor, Windsurf and other editors)

1. https://accounts.eclipse.org/user/register (fill in the GitHub username field) → sign in to open-vsx.org with GitHub → "Log in with Eclipse" in the profile → sign the **Publisher Agreement**.
2. Token: https://open-vsx.org/user-settings/tokens
3. `npx ovsx create-namespace <publisher> -p <token>`. This name must match the `publisher` in `package.json` **character for character** (including case).
4. The first version is published **with a token**: `npx ovsx publish <file>.vsix -p <token>`
5. To claim namespace ownership, open an issue on GitHub: https://github.com/EclipseFdn/open-vsx.org/issues/new/choose (otherwise an "unverified" mark appears next to the extension).
6. Then enable Trusted Publishing: https://open-vsx.org/user-settings/trusted-publishers → `npx ovsx publish --trusted-publishing`

### 5.3. Local testing

- `F5` → Extension Development Host. We add `--disable-extensions` to `launch.json` so the installed Material theme does not interfere.
- `Ctrl+Shift+P` → "Preferences: File Icon Theme" → select our theme.
- `code --install-extension my-0.0.1.vsix` (into the main VS Code) or into an isolated profile: `code --user-data-dir <dir> --extensions-dir <dir> --install-extension ...`

---

## 6. Legal considerations

- **Material Icon Theme is MIT-licensed.** The code and icons may be used, modified and redistributed, but **the copyright and license notice must be kept** (`Copyright (c) 2025 Material Extensions`).
- **Name and brand:** the "Material Icon Theme" name, logo and the `PKief` publisher are not used, and no official affiliation is claimed. The Marketplace requires a unique name.
- **Brand logos** (React, TypeScript, Git...) are their owners' trademarks. Using them in icon themes to indicate a file type is common practice, but they are not presented as "official".
- **Ready-made icon sets:** Google Material Symbols is licensed under Apache 2.0. We will check the Pictogrammers MDI license separately before using it. Whichever is used gets credited in the README or a NOTICE file.

---

## 7. Machine status (checked on 2026-12-15)

| Tool | Status |
|---|---|
| Node.js | v24.21.0 ✅ |
| npm | 11.19.0 ✅ |
| git | 2.56.0 ✅ (user.name and user.email configured) |
| VS Code | 1.150.0 ✅ |
| GitHub CLI | 2.103.2 ✅ (logged in, has `repo` and `workflow` scopes) |
| vsce | not installed globally, works via `npx` or as a devDependency (4.1.1) ✅ |
| ovsx | via `npx` (1.5.0) |
| SVG editor | ❌ neither Inkscape nor Figma installed. Needed for hand-drawing icons |
| Installed | Material Icon Theme 5.41.0 (active), One Dark Pro |

**Current versions on npm (2026-12-15):** typescript 7.0.2, @types/vscode 1.150.0, esbuild 0.28.2, vitest 5.1.2, @biomejs/biome 2.6.11, svgo 4.1.0, tsx 4.23.16, chroma-js 3.3.0.

**Smoke test:** built a minimal theme with 4 SVGs → `vsce package` (3.3 KB `.vsix`) → installed into an isolated VS Code profile ✅. The main VS Code install was not touched.

---

## 8. Sources

- https://code.visualstudio.com/api/extension-guides/file-icon-theme
- https://code.visualstudio.com/api/extension-guides/product-icon-theme
- https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- https://developer.microsoft.com/blog/trusted-publishing-visual-studio-marketplace/
- https://github.com/eclipse/openvsx/wiki/Publishing-Extensions
- https://github.com/eclipse/openvsx/wiki/Namespace-Access
- https://github.com/eclipse/openvsx/wiki/Trusted-Publishing
- https://github.com/material-extensions/vscode-material-icon-theme (v5.41.0)
- VS Code source: `src/vs/workbench/services/themes/common/workbenchThemeService.ts`, `src/vs/workbench/services/themes/browser/fileIconThemeData.ts`
