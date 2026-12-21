<p align="center"><img src="https://raw.githubusercontent.com/mamarizayev-mashrab/filigree-icons/main/images/icon.png" width="128" alt="Filigree Icons logo"></p>

# Filigree Icons

[![CI](https://github.com/mamarizayev-mashrab/filigree-icons/actions/workflows/ci.yml/badge.svg)](https://github.com/mamarizayev-mashrab/filigree-icons/actions/workflows/ci.yml)

Clean, flat file and folder icons for Visual Studio Code, built for the size VS Code actually draws them: 16×16 pixels.

- **Every language GitHub knows.** Icons for all 780+ languages in [GitHub Linguist](https://github.com/github-linguist/linguist): 2,100+ file extensions and 1,700+ file names. Popular languages and tools get their logo as a flat, one- or two-color shape, and the rest a crisp lettered tile. All colors come from the Material Design palette, so the icons look like one family.
- **Tools and configs.** 260+ icons for package managers, linters, bundlers, test runners, CI, containers, cloud and more, including every config file variant (`.eslintrc.json`, `eslint.config.mjs`, `.config/eslintrc`, ...).
- **Folders.** 230+ folder icons covering 1,900+ names from JavaScript, Python, Java, Go, Rust, .NET, PHP, Ruby, mobile, game, data and DevOps projects (`src`, `__tests__`, `.github`, `node_modules`, `venv`, `migrations`, ...).
- **Framework packs.** 14 opt-in packs (Angular, NestJS, React, Vue, Next.js, Nuxt, SvelteKit, Astro, Django, Rails, Laravel, Spring, Flutter, Redux) give each file role its own icon: pages, layouts, routes, controllers, models, migrations, slices, ...
- **Readable on every theme.** Each icon color is checked against dark and light backgrounds. Logos that would disappear (black on dark, white or pale yellow on light) get an adjusted variant automatically.
- **Made for 16 px.** Shapes sit on whole pixels, folder symbols are cut out of the folder with a transparent gap, and lettered tiles use whole-pixel cap heights.

![Filigree Icons in VS Code](https://raw.githubusercontent.com/mamarizayev-mashrab/filigree-icons/main/images/screenshot.png)

![All icons on dark and light themes](https://raw.githubusercontent.com/mamarizayev-mashrab/filigree-icons/main/images/preview.png)

## Usage

1. Install the extension.
2. Open the Command Palette (`Ctrl+Shift+P`) → **Preferences: File Icon Theme** → **Filigree Icons**
   (or run **Filigree Icons: Activate Icon Theme**).

## Settings

| Setting | Default | Description |
|---|---|---|
| `filigree-icons.folders.theme` | `specific` | `specific`: distinct icons for known folders · `classic`: one icon for all folders · `none`: no folder icons |
| `filigree-icons.folders.color` | `#90a4ae` | Color of the default folder icon |
| `filigree-icons.rootFolders.color` | `#78909c` | Color of the workspace root folder icon |
| `filigree-icons.files.color` | `#90a4ae` | Color of the default file icon |
| `filigree-icons.opacity` | `1` | Icon opacity, 0–1 |
| `filigree-icons.saturation` | `1` | Color saturation, 0 (grayscale) – 1 |
| `filigree-icons.hidesExplorerArrows` | `false` | Hide the arrows next to folders |
| `filigree-icons.files.associations` | `{}` | Assign icons to files |
| `filigree-icons.folders.associations` | `{}` | Assign icons to folders |
| `filigree-icons.languages.associations` | `{}` | Assign icons to language IDs |
| `filigree-icons.rootFolders.associations` | `{}` | Give workspace root folders their own icon by name |
| `filigree-icons.projectDetection` | `true` | Suggest the icon packs of the frameworks found in the opened project |
| `filigree-icons.activeIconPacks` | `[]` | Framework icon packs: `angular`, `nest`, `react`, `vue`, `next`, `nuxt`, `svelte`, `astro`, `django`, `rails`, `laravel`, `spring`, `flutter`, `redux` |
| `filigree-icons.files.customClones` | `[]` | New file icons made by recoloring existing ones |
| `filigree-icons.folders.customClones` | `[]` | New folder icons made by recoloring existing ones |

All settings except `filigree-icons.projectDetection` are user settings: the icon theme is shared by every VS Code window, so they cannot differ per workspace.

### Associations

```jsonc
{
  // key: file name or "*.extension" — value: icon name
  "filigree-icons.files.associations": {
    "*.mdx": "markdown",
    "Makefile": "toml"
  },
  // key: folder name — value: folder icon name without the "folder-" prefix
  "filigree-icons.folders.associations": {
    "packages": "node",
    "backend": "server"
  },
  // key: language ID — value: icon name
  "filigree-icons.languages.associations": {
    "jsonc": "json"
  },
  // key: workspace root folder name — value: folder icon name (multi-root workspaces)
  "filigree-icons.rootFolders.associations": {
    "api": "server",
    "web": "client"
  }
}
```

Icon names are the file names in the `icons/` folder without `.svg` (for folders, also without the `folder-` prefix). Unknown names are ignored and reported in the **Filigree Icons** output channel.

Changes apply immediately, no reload needed.

### Your own SVG icons

Any association value can be the path of your own SVG file instead of an icon name. Use an absolute path or one that starts with `~/`:

```jsonc
{
  "filigree-icons.files.associations": { "*.acme": "~/icons/acme.svg" },
  "filigree-icons.folders.associations": { "crates": "~/icons/crate.svg" }
}
```

For a folder, a `crate-open.svg` next to `crate.svg` is used for the open state if it exists. Files are used as they are (no recoloring) and must be under 256 KB. After editing an SVG, change any setting or reload the window to see the new version. Files that can't be read are listed in the **Filigree Icons** output channel.

### Project detection

When you open a project, Filigree Icons looks at its root files (`package.json`, `manage.py`, `Gemfile`, `composer.json`, `pom.xml`, `pubspec.yaml`, framework config files, ...) and offers to enable the matching icon packs, for example: *This project uses Next.js and React. Enable the Filigree Icons packs for them?* Nothing changes until you choose **Enable**; **Not now** is remembered for that project, and **Don't ask again** turns detection off (`filigree-icons.projectDetection`).

### In the browser

Filigree Icons also works on [vscode.dev](https://vscode.dev) and [github.dev](https://github.dev) with its default look. Colors, clones, associations and icon packs need desktop VS Code, which re-renders the theme. Project detection, which suggests icon packs, also runs only there.

### Icon packs

Packs add framework-specific icons and override the defaults for the same names. When two enabled packs claim the same name, the framework beats the one it builds on (Next.js over React, Nuxt over Vue, Redux over React); in general, the pack listed later in the table below wins. VS Code only matches exact file names and extensions, so prefix conventions such as `useThing.ts` or `users_controller.rb` cannot get their own icon.

| Pack | Files | Folders |
|---|---|---|
| `angular` | `angular.json`, `app.config.ts`, `*.component.ts` / `.html` / `.scss` / `.css`, `*.service.ts`, `*.module.ts`, `*.directive.ts`, `*.pipe.ts`, `*.guard.ts`, `*.resolver.ts`, `*.interceptor.ts`, `*.routes.ts`, `*.model.ts` | `app`, `core`, `shared`, `features`, `components`, `services`, `guards`, `pipes`, `directives`, `interceptors` |
| `nest` | `nest-cli.json`, `*.controller.ts`, `*.service.ts`, `*.module.ts`, `*.guard.ts`, `*.pipe.ts`, `*.interceptor.ts`, `*.filter.ts`, `*.middleware.ts`, `*.decorator.ts`, `*.dto.ts`, `*.entity.ts`, `*.schema.ts`, `*.repository.ts`, `*.gateway.ts`, `*.strategy.ts`, `*.resolver.ts` | `modules`, `controllers`, `dto`, `entities`, `guards`, `interceptors`, `filters`, `pipes`, `decorators`, `strategies`, `gateways` |
| `react` | `*.context.tsx`, `*.provider.tsx`, `*.hook(s).ts`, `*.styles.ts`, `*.styled.ts` | `components`, `hooks`, `context`, `providers`, `containers` |
| `vue` | `App.vue`, `*.store.ts` (Pinia) | `components`, `store`, `stores`, `composables`, `views`, `router`, `layouts` |
| `next` | `page`, `layout`, `template`, `loading`, `error`, `global-error`, `not-found`, `default`, `route`, `middleware`, `instrumentation`, metadata files (`sitemap.ts`, `opengraph-image.tsx`, ...), `_app`, `_document` | `app`, `pages` |
| `nuxt` | `app.vue`, `error.vue`, `app.config.ts` | `components`, `composables`, `layouts`, `middleware`, `pages`, `plugins`, `server`, `assets`, `public`, `content`, `modules`, `utils` |
| `svelte` | SvelteKit `+page`, `+layout`, `+server`, `+error` files (`.svelte`, `.ts`, `.server.ts`), `hooks.server.ts`, `hooks.client.ts`, `app.html`, `*.svelte.ts` | `routes`, `lib`, `params` |
| `astro` | `content.config.ts`, `middleware.ts`, `env.d.ts` | `components`, `content`, `layouts`, `pages`, `actions` |
| `django` | `settings.py`, `urls.py`, `models.py`, `views.py`, `admin.py`, `apps.py`, `forms.py`, `serializers.py`, `signals.py`, `tests.py`, `wsgi.py`, `asgi.py` | `migrations`, `templates`, `templatetags`, `static`, `management` |
| `rails` | `config.ru`, `Rakefile`, `routes.rb`, `schema.rb`, `seeds.rb`, `database.yml`, `credentials.yml.enc`, `application.rb`, `puma.rb`, ... | `controllers`, `models`, `views`, `helpers`, `mailers`, `jobs`, `channels`, `db`, `migrate`, `initializers`, `concerns` |
| `laravel` | `web.php`, `api.php`, `console.php`, `channels.php` | `http`, `controllers`, `models`, `providers`, `middleware`, `migrations`, `seeders`, `factories`, `resources`, `routes`, `views`, `policies`, `requests`, `livewire` |
| `spring` | `application-{dev,prod,test,local,staging}.properties` / `.yml`, `logback-spring.xml`, `spring.factories`, `schema.sql`, `data.sql` | `controller`, `service`, `repository`, `entity`, `dto`, `config`, `resources`, `security`, `exception`, `mapper` |
| `flutter` | `pubspec.yaml`, `pubspec.lock`, `analysis_options.yaml`, `main.dart`, `l10n.yaml`, `*.arb`, generated `*.g.dart` / `*.freezed.dart` | `lib`, `android`, `ios`, `macos`, `windows`, `linux`, `web`, `test`, `integration_test`, `widgets`, `screens`, `l10n`, `bloc` |
| `redux` | `*.slice.ts`, `*.store.ts`, `*.reducer.ts`, `*.actions.ts`, `*.selectors.ts`, `*.saga.ts`, `*.epic.ts` (and `.js`) | `redux`, `store`, `slices`, `reducers`, `actions`, `selectors`, `sagas`, `epics`, `features` |

```jsonc
"filigree-icons.activeIconPacks": ["react"]
```

### Custom clones

Copy any icon in a new color. The new icon is named `clone-<name>` and can also be used in associations.

```jsonc
{
  "filigree-icons.files.customClones": [
    { "name": "report", "base": "pdf", "color": "#43a047", "fileExtensions": ["report.pdf"] }
  ],
  "filigree-icons.folders.customClones": [
    { "name": "infra", "base": "server", "color": "#ff7043", "folderNames": ["infra", "terraform"] }
  ]
}
```

## Commands

All commands are under **Filigree Icons:** in the Command Palette:
Activate Icon Theme · Choose Icon Packs · Change Folder Theme · Change Folder Color · Change Root Folder Color · Change Default File Color · Change Opacity · Change Saturation · Toggle Grayscale · Toggle Explorer Arrows · Restore Default Settings.

## Development

```sh
npm install
npm run build      # icons/*.svg + images/*.png + dist/filigree-icons.json + dist/extension.cjs
npm test           # unit tests
npm run test:e2e   # end-to-end test inside VS Code (isolated profile)
npm run preview    # preview.html — all icons on dark and light backgrounds
```

Press `F5` in VS Code to try the theme in an Extension Development Host. Releases: see [docs/PUBLISHING.md](https://github.com/mamarizayev-mashrab/filigree-icons/blob/main/docs/PUBLISHING.md).

- The catalogs live in `src/core/icons/`: `files.ts` (tools and file types), `folders.ts`, `packs.ts` (framework packs), `colorLogos.ts` (two-color logos, vendored in `vendor/devicon/`), and `languageOverrides.ts` (logos, colors, VS Code language IDs and tie-breaks for the Linguist languages). `npm run languages` regenerates `languages.generated.json` from Linguist.
- An icon is a glyph and a color: `si:<slug>` (a [Simple Icons](https://simpleicons.org) logo), `ms:<name>` (a [Material Symbol](https://fonts.google.com/icons)) or `tx:<text>` (a lettered tile). `src/vector/` renders them on the 16×16 canvas.
- Config files use name patterns (`src/core/patterns.ts`): one entry like `{ eslint: 'cosmiconfig' }` covers `.eslintrc`, `.eslintrc.json`, `eslint.config.js` and more.
- `images/*.png` are rasterized from the SVGs with resvg by `npm run images`.
- When colors, opacity or saturation change, the extension writes only the affected icons into `dist/custom-<hash>/` and rewrites the manifest; VS Code reloads it automatically.

## Contributing

Bug reports and icon requests are welcome: [open an issue](https://github.com/mamarizayev-mashrab/filigree-icons/issues/new/choose). Please follow the [Code of Conduct](https://github.com/mamarizayev-mashrab/filigree-icons/blob/main/CODE_OF_CONDUCT.md). See [CONTRIBUTING.md](https://github.com/mamarizayev-mashrab/filigree-icons/blob/main/CONTRIBUTING.md) for how to add an icon, and [SECURITY.md](https://github.com/mamarizayev-mashrab/filigree-icons/blob/main/SECURITY.md) to report a vulnerability privately.

## License

Filigree Icons is developed and maintained by **Mashrab Mamarizayev**.

- The source code and the icons drawn for this project are released under the [MIT License](https://github.com/mamarizayev-mashrab/filigree-icons/blob/main/LICENSE). Copyright © 2026 Mashrab Mamarizayev.
- Brand logos are trademarks of their respective owners. They come from open sources (Devicon, Simple Icons, Material Symbols) and are used only to show which technology a file belongs to; this does not imply endorsement. See [THIRD_PARTY_NOTICES.md](https://github.com/mamarizayev-mashrab/filigree-icons/blob/main/THIRD_PARTY_NOTICES.md).
- The name "Filigree Icons" and the Filigree Icons logo identify this project and are not licensed under MIT: forks must use a different name and logo.
