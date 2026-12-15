# Contributing to Filigree Icons

Thank you for helping! Bug reports, icon requests and pull requests are welcome.

## Reporting a problem or requesting an icon

Use the [issue forms](https://github.com/mamarizayev-mashrab/filigree-icons/issues/new/choose). For an icon request, give the file or folder names it should match and a link to the project's official logo or brand page.

## Setup

```sh
npm install
npm run build      # renders icons/, images/ and dist/
npm test           # unit tests
npm run test:e2e   # end-to-end test in an isolated VS Code
```

Press `F5` in VS Code to try your change in an Extension Development Host.

## Adding or changing an icon

1. Add an entry to a catalog in `src/core/icons/`:
   - `files.ts`: tools and file types (`fileNames`, `fileExtensions`, or `patterns` for config files)
   - `folders.ts`: folder icons (`folderNames`, `symbol`)
   - `packs.ts`: framework-specific icons (`enabledFor`)
   - `languageOverrides.ts`: logo, color or VS Code language IDs of a GitHub Linguist language
2. Pick a glyph: `si:<slug>` ([Simple Icons](https://simpleicons.org)), `ms:<name>` ([Material Symbols](https://fonts.google.com/icons), rounded), or `tx:<1–3 letters>`. Two-color logos (flat, no gradients or grey parts) are listed in `colorLogos.ts`. Colors are snapped to the Material Design palette at build time.
3. Use a color that reads on both dark and light backgrounds. The build adds a light-theme variant automatically when needed.
4. Run `npm run build` and `npm test`, and check the result with `npm run preview`.
5. Commit the regenerated `icons/` and `images/` with your change: CI fails if they are out of date.

## Pull requests

- One topic per pull request, with a short description of what changed and why.
- Code, comments and documentation are in English.
- All tests must pass (`npm test`, `npm run test:e2e`).

By contributing, you agree that your contribution is licensed under the MIT License of this project.
