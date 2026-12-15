# Piksel Icon Theme

[![CI](https://github.com/mamarizayev-mashrab/piksel-icon-theme/actions/workflows/ci.yml/badge.svg)](https://github.com/mamarizayev-mashrab/piksel-icon-theme/actions/workflows/ci.yml)

Pixel-perfect file and folder icons for Visual Studio Code. Every icon is drawn on a 16×16 pixel grid, so it stays sharp at the size VS Code actually renders it.

![Preview](https://raw.githubusercontent.com/mamarizayev-mashrab/piksel-icon-theme/main/images/preview.png)

Available in English, O'zbekcha and Русский (follows the VS Code display language).

## Usage

1. Install the extension.
2. Open the Command Palette (`Ctrl+Shift+P`) → **Preferences: File Icon Theme** → **Piksel Icon Theme**
   (or run **Piksel Icons: Activate Icon Theme**).

## Settings

| Setting | Default | Description |
|---|---|---|
| `piksel-icon-theme.folders.theme` | `specific` | `specific`: distinct icons for known folders · `classic`: one icon for all folders · `none`: no folder icons |
| `piksel-icon-theme.folders.color` | `#90a4ae` | Color of the default folder icon |
| `piksel-icon-theme.rootFolders.color` | `#78909c` | Color of the workspace root folder icon |
| `piksel-icon-theme.files.color` | `#90a4ae` | Color of the default file icon |
| `piksel-icon-theme.opacity` | `1` | Icon opacity, 0–1 |
| `piksel-icon-theme.saturation` | `1` | Color saturation, 0 (grayscale) – 1 |
| `piksel-icon-theme.hidesExplorerArrows` | `false` | Hide the arrows next to folders |
| `piksel-icon-theme.files.associations` | `{}` | Assign icons to files |
| `piksel-icon-theme.folders.associations` | `{}` | Assign icons to folders |
| `piksel-icon-theme.languages.associations` | `{}` | Assign icons to language IDs |
| `piksel-icon-theme.activeIconPacks` | `[]` | Framework icon packs: `angular`, `nest`, `react`, `vue` |
| `piksel-icon-theme.files.customClones` | `[]` | New file icons made by recoloring existing ones |
| `piksel-icon-theme.folders.customClones` | `[]` | New folder icons made by recoloring existing ones |

### Associations

```jsonc
{
  // key: file name or "*.extension" — value: icon name
  "piksel-icon-theme.files.associations": {
    "*.mdx": "markdown",
    "Makefile": "settings"
  },
  // key: folder name — value: folder icon name without the "folder-" prefix
  "piksel-icon-theme.folders.associations": {
    "packages": "node",
    "backend": "server"
  },
  // key: language ID — value: icon name
  "piksel-icon-theme.languages.associations": {
    "jsonc": "settings"
  }
}
```

Icon names are the file names in the `icons/` folder without `.svg` (for folders, also without the `folder-` prefix). Unknown names are ignored and reported in the **Piksel Icon Theme** output channel.

Changes apply immediately, no reload needed.

### Icon packs

Packs add framework-specific icons and override some defaults:

| Pack | Files | Folders |
|---|---|---|
| `angular` | `angular.json`, `*.component.ts`, `*.directive.ts`, `*.service.ts`, `*.module.ts`, `*.guard.ts`, `*.pipe.ts` | `app` |
| `nest` | `nest-cli.json`, `*.controller.ts`, `*.service.ts`, `*.module.ts`, `*.guard.ts`, `*.pipe.ts` | `modules` |
| `react` | `*.slice.ts`, `*.reducer.ts` | `components`, `store`, `redux` |
| `vue` | — | `components`, `store`, `stores`, `pinia` |

```jsonc
"piksel-icon-theme.activeIconPacks": ["react"]
```

### Custom clones

Copy any icon in a new color. The new icon is named `clone-<name>` and can also be used in associations.

```jsonc
{
  "piksel-icon-theme.files.customClones": [
    { "name": "report", "base": "pdf", "color": "#43a047", "fileExtensions": ["report.pdf"] }
  ],
  "piksel-icon-theme.folders.customClones": [
    { "name": "infra", "base": "server", "color": "#ff7043", "folderNames": ["infra", "terraform"] }
  ]
}
```

## Commands

All commands are under **Piksel Icons:** in the Command Palette:
Activate Icon Theme · Choose Icon Packs · Change Folder Theme · Change Folder Color · Change Root Folder Color · Change Default File Color · Change Opacity · Change Saturation · Toggle Grayscale · Toggle Explorer Arrows · Restore Default Settings.

## Development

```sh
npm install
npm run build      # icons/*.svg + images/*.png + dist/piksel-icon-theme.json + dist/extension.cjs
npm test           # unit tests
npm run test:e2e   # end-to-end test inside VS Code (isolated profile)
npm run preview    # preview.html — all icons on dark and light backgrounds
```

Press `F5` in VS Code to try the theme in an Extension Development Host.

- Icons are designed as ASCII pixel art in `src/design/` and rendered to SVG by `npm run draw`.
- File, folder and language associations live in `src/core/icons/`. Config files use name patterns (`src/core/patterns.ts`): one entry like `{ eslint: 'cosmiconfig' }` covers `.eslintrc`, `.eslintrc.json`, `eslint.config.js` and more.
- `images/*.png` are rendered straight from the pixel grids by `npm run images` (no browser needed).
- Translations: `package.nls*.json` (settings, commands) and `l10n/` (messages).
- When colors, opacity or saturation change, the extension re-renders all icons into `dist/custom-<hash>/` and rewrites the manifest; VS Code reloads it automatically.

## License

MIT — see the `LICENSE` file.
