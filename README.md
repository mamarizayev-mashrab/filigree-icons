# Piksel Icon Theme

[![CI](https://github.com/mamarizayev-mashrab/piksel-icon-theme/actions/workflows/ci.yml/badge.svg)](https://github.com/mamarizayev-mashrab/piksel-icon-theme/actions/workflows/ci.yml)

Clean, flat file and folder icons for Visual Studio Code, built for the size VS Code actually draws them: 16×16 pixels.

- **Every language GitHub knows.** Icons for all 780+ languages in [GitHub Linguist](https://github.com/github-linguist/linguist): 2,100+ file extensions and 1,700+ file names. 220+ popular languages and tools get their full-color logo, hundreds more a one-color logo, and the rest a crisp lettered tile in the language's color.
- **Tools and configs.** 260+ icons for package managers, linters, bundlers, test runners, CI, containers, cloud and more, including every config file variant (`.eslintrc.json`, `eslint.config.mjs`, `.config/eslintrc`, ...).
- **Folders.** 230+ folder icons covering 1,900+ names from JavaScript, Python, Java, Go, Rust, .NET, PHP, Ruby, mobile, game, data and DevOps projects (`src`, `__tests__`, `.github`, `node_modules`, `venv`, `migrations`, ...).
- **Framework packs.** 14 opt-in packs (Angular, NestJS, React, Vue, Next.js, Nuxt, SvelteKit, Astro, Django, Rails, Laravel, Spring, Flutter, Redux) give each file role its own icon: pages, layouts, routes, controllers, models, migrations, slices, ...
- **Readable on every theme.** Each icon color is checked against dark and light backgrounds. Logos that would disappear (black on dark, white or pale yellow on light) get an adjusted variant automatically.
- **Made for 16 px.** Shapes sit on whole pixels, folder symbols are cut out of the folder with a transparent gap, and lettered tiles use whole-pixel cap heights.

![Preview](https://raw.githubusercontent.com/mamarizayev-mashrab/piksel-icon-theme/main/images/preview.png)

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
| `piksel-icon-theme.activeIconPacks` | `[]` | Framework icon packs: `angular`, `nest`, `react`, `vue`, `next`, `nuxt`, `svelte`, `astro`, `django`, `rails`, `laravel`, `spring`, `flutter`, `redux` |
| `piksel-icon-theme.files.customClones` | `[]` | New file icons made by recoloring existing ones |
| `piksel-icon-theme.folders.customClones` | `[]` | New folder icons made by recoloring existing ones |

### Associations

```jsonc
{
  // key: file name or "*.extension" — value: icon name
  "piksel-icon-theme.files.associations": {
    "*.mdx": "markdown",
    "Makefile": "toml"
  },
  // key: folder name — value: folder icon name without the "folder-" prefix
  "piksel-icon-theme.folders.associations": {
    "packages": "node",
    "backend": "server"
  },
  // key: language ID — value: icon name
  "piksel-icon-theme.languages.associations": {
    "jsonc": "json"
  }
}
```

Icon names are the file names in the `icons/` folder without `.svg` (for folders, also without the `folder-` prefix). Unknown names are ignored and reported in the **Piksel Icon Theme** output channel.

Changes apply immediately, no reload needed.

### Icon packs

Packs add framework-specific icons and override the defaults for the same names. VS Code only matches exact file names and extensions, so prefix conventions such as `useThing.ts` or `users_controller.rb` cannot get their own icon.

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

Press `F5` in VS Code to try the theme in an Extension Development Host. Releases: see [docs/PUBLISHING.md](https://github.com/mamarizayev-mashrab/piksel-icon-theme/blob/main/docs/PUBLISHING.md).

- The catalogs live in `src/core/icons/`: `files.ts` (tools and file types), `folders.ts`, `packs.ts` (framework packs), `colorLogos.ts` (full-color Devicon logos, vendored in `vendor/devicon/`), and `languageOverrides.ts` (logos, colors, VS Code language IDs and tie-breaks for the Linguist languages). `npm run languages` regenerates `languages.generated.json` from Linguist.
- An icon is a glyph and a color: `si:<slug>` (a [Simple Icons](https://simpleicons.org) logo), `ms:<name>` (a [Material Symbol](https://fonts.google.com/icons)) or `tx:<text>` (a lettered tile). `src/vector/` renders them on the 16×16 canvas.
- Config files use name patterns (`src/core/patterns.ts`): one entry like `{ eslint: 'cosmiconfig' }` covers `.eslintrc`, `.eslintrc.json`, `eslint.config.js` and more.
- `images/*.png` are rasterized from the SVGs with resvg by `npm run images`.
- When colors, opacity or saturation change, the extension writes only the affected icons into `dist/custom-<hash>/` and rewrites the manifest; VS Code reloads it automatically.

## License

MIT — see the `LICENSE` file. Logos, symbols and language data come from open sources; see `THIRD_PARTY_NOTICES.md`.
