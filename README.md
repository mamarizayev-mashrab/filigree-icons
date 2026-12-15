# Piksel Icon Theme

Pixel-perfect file and folder icons for Visual Studio Code. Every icon is drawn on a 16×16 pixel grid, so it stays sharp at the size VS Code actually renders it.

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

## Commands

All commands are under **Piksel Icons:** in the Command Palette:
Activate Icon Theme · Change Folder Theme · Change Folder Color · Change Root Folder Color · Change Default File Color · Change Opacity · Change Saturation · Toggle Grayscale · Toggle Explorer Arrows · Restore Default Settings.

## Development

```sh
npm install
npm run build      # icons/*.svg + dist/piksel-icon-theme.json + dist/extension.cjs
npm test           # unit tests
npm run test:e2e   # end-to-end test inside VS Code (isolated profile)
npm run preview    # preview.html — all icons on dark and light backgrounds
```

Press `F5` in VS Code to try the theme in an Extension Development Host.

- Icons are designed as ASCII pixel art in `src/design/` and rendered to SVG by `npm run draw`.
- File, folder and language associations live in `src/core/icons/`.
- When colors, opacity or saturation change, the extension re-renders all icons into `dist/custom-<hash>/` and rewrites the manifest; VS Code reloads it automatically.

## License

MIT — see the `LICENSE` file.
