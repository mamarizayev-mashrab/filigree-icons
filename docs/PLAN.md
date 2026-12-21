# Work plan

> Research: [RESEARCH.md](./RESEARCH.md). This plan is updated as the work progresses.

## 1. Proposed architecture

We take Material's proven structure, but in a simplified form:

```text
Extinsion/
├─ icons/                    SVG icons (16×16). Only the closed variant of folders is stored
├─ src/
│  ├─ core/                  no dependency on vscode (easy to test)
│  │  ├─ icons/              fileIcons.ts · folderIcons.ts · languageIcons.ts   ← icon list
│  │  ├─ generator/          generateManifest.ts and helpers
│  │  └─ models/             types
│  ├─ extension/             vscode API: settings, commands, change detection
│  └─ scripts/               run at build time: generateJson, generateOpenFolders, checks, preview
├─ dist/                     build output (not committed to git)
├─ docs/                     these documents
├─ .vscode/launch.json       F5 (with --disable-extensions)
├─ package.json · tsconfig.json · .vscodeignore · biome.json · vitest.config.ts
└─ LICENSE · README.md · CHANGELOG.md · logo.png
```

**Core principles:**

- The icon list is written in TypeScript → the manifest JSON is generated automatically at build time (we do not write the JSON by hand).
- The `core` part does not depend on `vscode`, so it is easy to test with vitest.
- The open variant of a folder is generated automatically from the closed one.
- Only `dist/`, `icons/` and required files go into the package (allowlist `.vscodeignore`).

**Stack:** TypeScript, esbuild (bundle), tsx (scripts), vitest (tests), Biome (lint/format), svgo (SVG optimization), chroma-js (color math, from phase 2 onwards).

> Note: the latest `typescript` on npm is 7.0.2 (native compiler). Material type-checks with TS 7 and aliases TS 6 for tools that need the old JS API. If we only use esbuild, vitest and Biome, TS 7 should be enough. We will verify this while building the skeleton.

> We set `engines.vscode` as low as the features allow (`^1.84.0`, needed for `rootFolderNames`) so the theme also works in VS Code forks like Cursor and Windsurf. The `@types/vscode` version must not be higher than `engines`.

## 2. Phases

### Phase 0: decisions (from you)

- [ ] Extension name (`name` + `displayName`): check that it is free on the Marketplace
- [ ] Publisher ID (cannot be changed later)
- [ ] Icon source and visual style (section 3 below)
- [x] ~~Languages: settings text and README (Uzbek / Russian / English)~~ — decided: the extension is English-only
- [ ] GitHub repo: public or private

### Phase 1: MVP (static theme) ✅ 2026-12-15

> Style (changed in 0.3.0): clean, flat vector icons on a 16×16 canvas, rendered by `src/vector/` from Simple Icons logos, Material Symbols and lettered tiles. `_light` variants are generated automatically where a color fails the contrast check. The original pixel-art style (0.0.1–0.2.0) was dropped at the user's request.

- [x] Project skeleton: package.json, tsconfig, esbuild, launch.json, .vscodeignore
- [x] Icon definition model + `generateManifest` + `generateJson` script
- [x] Default icons: file, folder, folder-open, folder-root, folder-root-open
- [x] ~50 of the most common file icons:
      ts, d.ts, js, jsx/tsx (react), json, md, html, css, scss, py, java, c, cpp, cs, go, rs, php, rb, kt, swift, dart, lua,
      sh, ps1, sql, yaml, xml, toml, vue, svelte, images (png/jpg/svg/gif/webp/ico), font, pdf, archives (zip/rar/7z), log,
      .gitignore, package.json, lock files, .env, Dockerfile, LICENSE, README, CHANGELOG, tsconfig, test files (spec/test), .editorconfig
- [x] ~30 folder icons:
      src, dist/build/out, components, assets, images, public, test/tests/\_\_tests\_\_, docs, config, scripts, utils/helpers/lib,
      styles/css, api, node_modules, .git, .github, .vscode, hooks, pages, routes, services, store, types, models, layouts,
      i18n/locales, database/db, server, client
- [x] Automatic generation of open folder icons
- [x] `_light` variants for the light theme (where needed)
- [x] Tests: manifest validity, every icon file exists, no name collisions
- [x] Test with F5 → `vsce package` → local install

### Phase 2: settings ✅ 2026-12-15

> A different approach from Material: instead of editing SVG files, icons are redrawn in code with the new colors into `dist/custom-<hash>/`, and the manifest points to that folder. With default settings the packaged `icons/` are used. E2E test: `npm run test:e2e`.

- [x] `folders.theme` (specific / classic / none) and `hidesExplorerArrows`
- [x] `files.associations`, `folders.associations`, `languages.associations`
- [x] `folders.color`, `files.color`, `rootFolders.color`
- [x] `opacity` and `saturation`
- [x] Runtime regeneration + `_watch` + `custom-<hash>` folder
- [x] Commands (via QuickPick)

### Phase 3: advanced features ✅ 2026-12-15

> Note: Decided on 2026-12-15: the extension is English-only. PNGs are rasterized from the SVGs with resvg. CI also runs the E2E test (xvfb).

- [x] Icon packs (react, angular, vue, nest...)
- [x] Clones: at build time and via the user's `customClones` setting
- [x] File name patterns (cosmiconfig, dotfile...)
- [x] ~~i18n (Uzbek, Russian)~~ — dropped: the extension is English-only
- [x] Preview image generator for the README (PNG)
- [x] CI: build, tests and SVG checks

### Phase 4: publishing

- [x] Logo (PNG, 128×128 or larger), README (PNG images served over https), CHANGELOG, LICENSE
- [ ] Create a Marketplace publisher → upload v1 manually
- [ ] Open VSX: account, agreement, namespace, v1 with a token
- [x] GitHub Actions release workflow: `vsce publish --oidc` + Open VSX trusted publishing (`publish.yml`, see [PUBLISHING.md](./PUBLISHING.md))
- [x] First release tag (`v1.0.0`) → GitHub Release with the `.vsix`

### Phase 5: growth

- [ ] Grow the icon count into the hundreds
- [x] Web (vscode.dev) support
- [ ] (optional) Product icon theme, npm package

## 3. Icon source: options

| Option | Pros | Cons |
|---|---|---|
| **A) Draw everything ourselves** | Fully original, stands out from the rest | The most work. Brand logos are hard to redraw |
| **B) Fork Material** (MIT) | 900+ icons ready immediately | Looks like a "copy". There are many forks on the Marketplace, hard to stand out. Less learning |
| **C) Hybrid** (recommended) | Architecture and style are our own. For brand logos we use Material's MIT icons with attribution and gradually replace them with our own | License and attribution must be tracked carefully |

The visual style is also chosen: close to Material (flat colors, Material palette) or a distinct style (e.g. rounded/soft, outline, pastel).
