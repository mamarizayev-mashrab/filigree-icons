# Changelog

## 1.1.1

- Settings that change the icons are now user-level only. The generated theme is shared by every VS Code window, so a value in a workspace's `.vscode/settings.json` made open windows overwrite each other's icons. Workspace values of these settings are now ignored, with a note in the Filigree Icons output channel. `filigree-icons.projectDetection` can still be set per workspace.
- Untrusted workspaces can no longer make the extension read SVG files from your disk or change your icons in every window (a consequence of the change above).
- When two enabled packs claim the same name, a fixed rule decides: the framework beats the one it builds on (Next.js over React, Nuxt over Vue, Redux over React), whatever order the packs are listed in.
- Several windows starting at once no longer break each other's custom icons: a window no longer deletes an icon folder another window is still writing, and two windows building the same folder both succeed.
- Restore Default Settings also clears the workspace value of `filigree-icons.projectDetection`.
- In the browser (vscode.dev, github.dev): Activate Icon Theme works, and the icon pack suggestion is no longer shown, since packs only apply in desktop VS Code. Tested on vscode.dev.
- The rating request counts windows opened within an hour of each other as one session.
- Requires VS Code 1.84 or later (root folder icons need it).

## 1.1.0

- New look, closer to Material Design:
  - Every color comes from the Material Design palette (each color is snapped to its nearest palette color), so the icons look clear, bright and like one family. Contrast fixes only change lightness instead of mixing in white.
  - Flat logos: gradient and multi-color logos are replaced by flat one-color shapes; only 28 simple two-color logos stay (Python is now two-tone).
  - Folders: a new flat shape; open folders are one color with a thin gap instead of a darker back wall; folder symbols are smaller, bolder light tints drawn over the corner, without the dark cut-out around them.
- Your own SVG icons: any file, folder, language or root folder association can point at an SVG file (`"~/icons/acme.svg"`), with an optional `-open.svg` for folders.
- Root folder associations (`filigree-icons.rootFolders.associations`): icons for workspace root folders by name.
- Project detection: suggests the icon packs of the frameworks a project uses (Next.js, Nuxt, SvelteKit, Astro, Angular, NestJS, React, Vue, Redux, Django, Rails, Laravel, Spring, Flutter). Nothing changes without your confirmation; `filigree-icons.projectDetection` turns it off.
- Works in the browser (vscode.dev, github.dev) with the default look and project detection.

## 1.0.1

- A one-time, polite request to rate the extension, shown only after a week and five sessions with the theme active. "No, thanks" or closing it means it never appears again, on any synced machine.

## 1.0.0

First public release.

- New name: **Filigree Icons** (was Piksel Icon Theme), with a new official logo. Settings moved from `piksel-icon-theme.*` to `filigree-icons.*`.
- Contribution guide, security policy and issue forms.
- Full-color logos (Devicon) for 220+ popular languages and tools: Python, Java, Go, Kotlin, Docker, Vite, Firebase, Kubernetes and more. Colors too dark for dark themes are lightened automatically; the original colors are used on light themes.
- 10 new icon packs: Next.js, Nuxt, SvelteKit, Astro, Django, Rails, Laravel, Spring, Flutter, Redux (14 in all). Pack icons for each framework's file roles (pages, layouts, routes, middleware, models, migrations, ...).
- Redux icons are also part of the React pack.
- Light-theme variants are listed from the icons that exist, so custom colors and logos always stay in sync.

## 0.3.0

- New look: clean, flat vector icons designed for 16 px, replacing the pixel-art style.
- Every GitHub Linguist language: 780+ language icons, 2,100+ extensions, 1,700+ file names, 320+ VS Code language IDs.
- 260+ tool and file type icons, 230+ folder icons for 1,900+ folder names.
- Automatic light-theme variants for icons whose colors would not read on light backgrounds.
- Changing colors writes only the affected icons, in parallel: settings apply in about a second.

## 0.2.0

- Icon packs for Angular, NestJS, React and Vue (`activeIconPacks`, command "Choose Icon Packs").
- Custom clones: recolor any file or folder icon (`files.customClones`, `folders.customClones`).
- 19 new icons for tool configs (ESLint, Prettier, Vite, Vitest, Tailwind, Jest, Webpack, ...) matched by file name patterns.
- Marketplace icon and README preview image.

## 0.1.0

- Settings: folder theme (`specific` / `classic` / `none`), folder, root folder and file colors, opacity, saturation, hide Explorer arrows.
- File, folder and language associations.
- 10 commands (Command Palette → "Filigree Icons").
- Changes apply instantly: icons are re-rendered and the theme reloads without restarting VS Code.

## 0.0.1

- First version: 48 file icons, 30 folder icons (+ default file, folder and root folder icons), pixel-art style.
