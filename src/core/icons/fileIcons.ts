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
  { name: 'vue', fileExtensions: ['vue'] },
  { name: 'svelte', fileExtensions: ['svelte'] },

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
];
