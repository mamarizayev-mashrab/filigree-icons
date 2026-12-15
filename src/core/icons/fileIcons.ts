import type { FileIcon } from '../models';

/**
 * Fayl ikonlari. Har bir `name` uchun `src/design/fileDesigns.ts` da dizayn bo'lishi shart
 * (testlar buni tekshiradi).
 */
export const fileIcons: FileIcon[] = [
  // --- Dasturlash tillari ---
  { name: 'typescript', fileExtensions: ['ts', 'mts', 'cts'] },
  { name: 'typescript-def', fileExtensions: ['d.ts', 'd.mts', 'd.cts'] },
  { name: 'javascript', fileExtensions: ['js', 'mjs', 'cjs'] },
  { name: 'react-js', fileExtensions: ['jsx'] },
  { name: 'react-ts', fileExtensions: ['tsx'] },
  { name: 'python', fileExtensions: ['py', 'pyw', 'pyi'] },
  { name: 'java', fileExtensions: ['java'] },
  { name: 'c', fileExtensions: ['c', 'h'] },
  { name: 'cpp', fileExtensions: ['cpp', 'cc', 'cxx', 'hpp', 'hh', 'hxx'] },
  { name: 'csharp', fileExtensions: ['cs', 'csx'] },
  { name: 'go', fileExtensions: ['go'], fileNames: ['go.mod', 'go.sum', 'go.work'] },
  { name: 'rust', fileExtensions: ['rs'], fileNames: ['Cargo.toml'] },
  { name: 'php', fileExtensions: ['php'] },
  { name: 'ruby', fileExtensions: ['rb', 'gemspec'], fileNames: ['Gemfile', 'Rakefile'] },
  { name: 'kotlin', fileExtensions: ['kt', 'kts'] },
  { name: 'swift', fileExtensions: ['swift'] },
  { name: 'dart', fileExtensions: ['dart'] },
  { name: 'lua', fileExtensions: ['lua'] },
  {
    name: 'shell',
    fileExtensions: ['sh', 'bash', 'zsh', 'fish'],
    fileNames: ['.bashrc', '.zshrc', '.profile', '.bash_profile'],
  },
  { name: 'powershell', fileExtensions: ['ps1', 'psm1', 'psd1'] },
  { name: 'sql', fileExtensions: ['sql'] },

  // --- Web ---
  { name: 'html', fileExtensions: ['html', 'htm', 'xhtml'] },
  { name: 'css', fileExtensions: ['css'] },
  { name: 'sass', fileExtensions: ['scss', 'sass'] },
  { name: 'vue', fileExtensions: ['vue'], patterns: { 'vue.config': 'ecmascript' } },
  { name: 'svelte', fileExtensions: ['svelte'], patterns: { 'svelte.config': 'ecmascript' } },

  // --- Ma'lumot / hujjat formatlari ---
  { name: 'json', fileExtensions: ['json', 'jsonc', 'json5'] },
  { name: 'yaml', fileExtensions: ['yml', 'yaml'] },
  { name: 'xml', fileExtensions: ['xml', 'xsd', 'xsl'] },
  { name: 'toml', fileExtensions: ['toml'] },
  { name: 'markdown', fileExtensions: ['md', 'markdown'] },
  { name: 'pdf', fileExtensions: ['pdf'] },
  { name: 'log', fileExtensions: ['log'] },

  // --- Media / arxiv ---
  {
    name: 'image',
    fileExtensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico', 'svg', 'avif', 'tif', 'tiff'],
  },
  { name: 'font', fileExtensions: ['ttf', 'otf', 'woff', 'woff2', 'eot'] },
  { name: 'archive', fileExtensions: ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz', 'jar'] },

  // --- Maxsus fayllar ---
  {
    name: 'git',
    fileNames: ['.gitignore', '.gitattributes', '.gitmodules', '.gitkeep', '.mailmap'],
  },
  { name: 'npm', fileNames: ['package.json', 'package-lock.json', '.npmrc', '.npmignore'] },
  {
    name: 'lock',
    fileExtensions: ['lock'],
    fileNames: ['pnpm-lock.yaml', 'bun.lockb'],
  },
  {
    name: 'env',
    fileExtensions: ['env'],
    fileNames: [
      '.env',
      '.env.local',
      '.env.development',
      '.env.production',
      '.env.test',
      '.env.example',
    ],
  },
  {
    name: 'docker',
    fileExtensions: ['dockerfile'],
    fileNames: [
      'Dockerfile',
      '.dockerignore',
      'docker-compose.yml',
      'docker-compose.yaml',
      'compose.yml',
      'compose.yaml',
    ],
  },
  {
    name: 'license',
    fileNames: ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENCE', 'COPYING'],
  },
  { name: 'readme', fileNames: ['README.md', 'README', 'README.txt'] },
  { name: 'changelog', fileNames: ['CHANGELOG.md', 'CHANGELOG', 'HISTORY.md'] },
  {
    name: 'tsconfig',
    fileNames: [
      'tsconfig.json',
      'jsconfig.json',
      'tsconfig.base.json',
      'tsconfig.build.json',
      'tsconfig.app.json',
      'tsconfig.node.json',
      'tsconfig.spec.json',
    ],
  },
  {
    name: 'settings',
    fileExtensions: ['ini', 'cfg', 'conf', 'properties'],
    fileNames: ['.editorconfig', '.vscodeignore'],
  },
  {
    name: 'test',
    fileExtensions: [
      'test.ts',
      'spec.ts',
      'test.tsx',
      'spec.tsx',
      'test.js',
      'spec.js',
      'test.jsx',
      'spec.jsx',
    ],
  },

  // --- Asboblar konfiguratsiyasi (naqshlar orqali) ---
  { name: 'eslint', patterns: { eslint: 'cosmiconfig' }, fileNames: ['.eslintignore'] },
  { name: 'prettier', patterns: { prettier: 'cosmiconfig' }, fileNames: ['.prettierignore'] },
  { name: 'babel', patterns: { babel: 'cosmiconfig' }, fileNames: ['babel.config.json'] },
  { name: 'stylelint', patterns: { stylelint: 'cosmiconfig' }, fileNames: ['.stylelintignore'] },
  { name: 'commitlint', patterns: { commitlint: 'cosmiconfig' } },
  { name: 'lint-staged', patterns: { 'lint-staged': 'cosmiconfig' } },
  { name: 'postcss', patterns: { postcss: 'cosmiconfig' } },
  { name: 'vite', patterns: { 'vite.config': 'ecmascript' } },
  { name: 'vitest', patterns: { 'vitest.config': 'ecmascript', 'vitest.workspace': 'ecmascript' } },
  {
    name: 'webpack',
    patterns: {
      'webpack.config': 'ecmascript',
      'webpack.common': 'ecmascript',
      'webpack.dev': 'ecmascript',
      'webpack.prod': 'ecmascript',
    },
  },
  { name: 'rollup', patterns: { 'rollup.config': 'ecmascript' } },
  { name: 'tailwind', patterns: { 'tailwind.config': 'ecmascript' } },
  { name: 'jest', patterns: { 'jest.config': 'ecmascript', 'jest.setup': 'ecmascript' } },
  { name: 'next', patterns: { 'next.config': 'ecmascript' } },
  { name: 'nuxt', patterns: { 'nuxt.config': 'ecmascript' } },
  { name: 'nodemon', patterns: { nodemon: 'configuration' } },
  { name: 'turbo', patterns: { turbo: 'configuration' } },
  { name: 'biome', fileNames: ['biome.json', 'biome.jsonc'] },
  { name: 'browserslist', patterns: { browserslist: 'dotfile' }, fileNames: ['.browserslistrc'] },

  // --- Icon pack'lar: faqat `activeIconPacks` da yoqilganda ---
  { name: 'angular', fileNames: ['angular.json', '.angular-cli.json'], enabledFor: ['angular'] },
  { name: 'angular-component', fileExtensions: ['component.ts'], enabledFor: ['angular'] },
  { name: 'angular-directive', fileExtensions: ['directive.ts'], enabledFor: ['angular'] },
  { name: 'nest', fileNames: ['nest-cli.json', '.nestcli.json'], enabledFor: ['nest'] },
  { name: 'nest-controller', fileExtensions: ['controller.ts'], enabledFor: ['nest'] },
  { name: 'service', fileExtensions: ['service.ts'], enabledFor: ['angular', 'nest'] },
  { name: 'module', fileExtensions: ['module.ts'], enabledFor: ['angular', 'nest'] },
  { name: 'guard', fileExtensions: ['guard.ts'], enabledFor: ['angular', 'nest'] },
  { name: 'pipe', fileExtensions: ['pipe.ts'], enabledFor: ['angular', 'nest'] },
  {
    name: 'redux',
    fileExtensions: ['slice.ts', 'slice.js', 'reducer.ts', 'reducer.js'],
    enabledFor: ['react'],
  },
];
