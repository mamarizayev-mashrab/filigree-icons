# Piksel Icon Theme

Pixel-perfect file and folder icons for Visual Studio Code. Every icon is drawn on a 16×16 pixel grid, so it stays sharp at the size VS Code actually renders it.

## Usage

1. Install the extension.
2. Open the Command Palette (`Ctrl+Shift+P`) → **Preferences: File Icon Theme** → **Piksel Icon Theme**.

## Development

```sh
npm install
npm run build     # icons/*.svg + dist/piksel-icon-theme.json
npm test
npm run preview   # preview.html — all icons on dark and light backgrounds
```

Press `F5` in VS Code to try the theme in an Extension Development Host.

Icons are designed as ASCII pixel art in `src/design/` and rendered to SVG by `npm run draw`. File, folder and language associations live in `src/core/icons/`.

## License

MIT — see the `LICENSE` file.
