import type { LanguageIcon } from '../models';

/**
 * Icons by VS Code language ID. Used when no extension or file name matches
 * (e.g. when the user picks a language for a file manually). Only reuses existing file icons.
 */
export const languageIcons: LanguageIcon[] = [
  { name: 'typescript', ids: ['typescript'] },
  { name: 'javascript', ids: ['javascript'] },
  { name: 'react-js', ids: ['javascriptreact'] },
  { name: 'react-ts', ids: ['typescriptreact'] },
  { name: 'json', ids: ['json', 'jsonc', 'jsonl'] },
  { name: 'markdown', ids: ['markdown'] },
  { name: 'html', ids: ['html'] },
  { name: 'css', ids: ['css'] },
  { name: 'sass', ids: ['scss', 'sass'] },
  { name: 'python', ids: ['python'] },
  { name: 'java', ids: ['java'] },
  { name: 'c', ids: ['c'] },
  { name: 'cpp', ids: ['cpp'] },
  { name: 'csharp', ids: ['csharp'] },
  { name: 'go', ids: ['go'] },
  { name: 'rust', ids: ['rust'] },
  { name: 'php', ids: ['php'] },
  { name: 'ruby', ids: ['ruby'] },
  { name: 'kotlin', ids: ['kotlin'] },
  { name: 'swift', ids: ['swift'] },
  { name: 'dart', ids: ['dart'] },
  { name: 'lua', ids: ['lua'] },
  { name: 'shell', ids: ['shellscript'] },
  { name: 'powershell', ids: ['powershell'] },
  { name: 'sql', ids: ['sql'] },
  { name: 'yaml', ids: ['yaml'] },
  { name: 'xml', ids: ['xml', 'xsl'] },
  { name: 'toml', ids: ['toml'] },
  { name: 'vue', ids: ['vue'] },
  { name: 'svelte', ids: ['svelte'] },
  { name: 'docker', ids: ['dockerfile', 'dockercompose'] },
  { name: 'git', ids: ['ignore', 'git-commit', 'git-rebase'] },
  { name: 'log', ids: ['log'] },
  { name: 'settings', ids: ['ini', 'properties'] },
];
