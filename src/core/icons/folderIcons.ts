import type { FolderIcon } from '../models';

/**
 * Papka ikonlari. Har bir nom avtomatik `.x`, `_x`, `-x`, `__x__` variantlariga kengaytiriladi
 * (masalan `tests` → `__tests__`, `git` → `.git`).
 * Har bir `name` uchun `src/design/folderDesigns.ts` da dizayn bo'lishi shart.
 */
export const folderIcons: FolderIcon[] = [
  { name: 'folder-src', folderNames: ['src', 'source', 'sources', 'code'] },
  { name: 'folder-dist', folderNames: ['dist', 'out', 'build', 'output', 'release', 'bin'] },
  { name: 'folder-components', folderNames: ['components', 'component', 'widgets'] },
  { name: 'folder-images', folderNames: ['images', 'image', 'img', 'imgs', 'icons', 'pictures'] },
  { name: 'folder-assets', folderNames: ['assets', 'static', 'resources', 'res'] },
  { name: 'folder-public', folderNames: ['public', 'www', 'wwwroot', 'web'] },
  { name: 'folder-test', folderNames: ['test', 'tests', 'spec', 'specs', 'e2e'] },
  { name: 'folder-docs', folderNames: ['docs', 'doc', 'documentation'] },
  { name: 'folder-config', folderNames: ['config', 'configs', 'configuration', 'settings'] },
  { name: 'folder-scripts', folderNames: ['scripts', 'script'] },
  { name: 'folder-utils', folderNames: ['utils', 'util', 'utilities', 'helpers', 'helper', 'lib', 'libs'] },
  { name: 'folder-styles', folderNames: ['styles', 'style', 'css', 'scss', 'sass', 'stylesheets'] },
  { name: 'folder-api', folderNames: ['api', 'apis', 'endpoints'] },
  { name: 'folder-node', folderNames: ['node_modules'] },
  { name: 'folder-git', folderNames: ['git'] },
  { name: 'folder-github', folderNames: ['github'] },
  { name: 'folder-vscode', folderNames: ['vscode'] },
  { name: 'folder-hooks', folderNames: ['hooks', 'composables'] },
  { name: 'folder-pages', folderNames: ['pages', 'views', 'screens'] },
  { name: 'folder-routes', folderNames: ['routes', 'router', 'routing'] },
  { name: 'folder-services', folderNames: ['services', 'service'] },
  { name: 'folder-store', folderNames: ['store', 'stores', 'redux', 'state'] },
  { name: 'folder-types', folderNames: ['types', 'typings', '@types', 'interfaces'] },
  { name: 'folder-models', folderNames: ['models', 'model', 'entities', 'schemas'] },
  { name: 'folder-layouts', folderNames: ['layouts', 'layout'] },
  { name: 'folder-i18n', folderNames: ['i18n', 'locales', 'locale', 'lang', 'translations'] },
  { name: 'folder-database', folderNames: ['database', 'db', 'migrations', 'prisma'] },
  { name: 'folder-server', folderNames: ['server', 'backend'] },
  { name: 'folder-client', folderNames: ['client', 'frontend'] },
  { name: 'folder-temp', folderNames: ['temp', 'tmp', 'cache'] },

  // --- Icon pack'lar: standart nomlarni qayta belgilaydi ---
  { name: 'folder-react-components', folderNames: ['components', 'component'], enabledFor: ['react'] },
  { name: 'folder-redux', folderNames: ['redux', 'store', 'slices', 'reducers'], enabledFor: ['react'] },
  { name: 'folder-vue-components', folderNames: ['components', 'component'], enabledFor: ['vue'] },
  { name: 'folder-vue-store', folderNames: ['store', 'stores', 'pinia', 'vuex'], enabledFor: ['vue'] },
  { name: 'folder-angular', folderNames: ['app'], enabledFor: ['angular'] },
  { name: 'folder-nest-modules', folderNames: ['modules'], enabledFor: ['nest'] },
];
