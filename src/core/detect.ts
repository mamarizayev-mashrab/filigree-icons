/**
 * Finds the frameworks a project uses, from the files at its root, to suggest their icon packs.
 * Pure logic: the caller reads the files (desktop and web alike).
 */
import type { IconPack } from './models';

/** Root files the detection looks at. Missing files are simply absent from `ProjectFiles.texts`. */
export const detectionFiles = [
  'package.json',
  'angular.json',
  'nest-cli.json',
  'manage.py',
  'requirements.txt',
  'pyproject.toml',
  'Pipfile',
  'Gemfile',
  'composer.json',
  'artisan',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'pubspec.yaml',
] as const;

/** Config files whose presence alone identifies a framework (any extension: `.js`, `.ts`, `.mjs`, ...). */
const CONFIG_FILES: Record<string, IconPack> = {
  'next.config': 'next',
  'nuxt.config': 'nuxt',
  'svelte.config': 'svelte',
  'astro.config': 'astro',
};

export type ProjectFiles = {
  /** Text of the `detectionFiles` that exist. */
  texts: Partial<Record<(typeof detectionFiles)[number], string>>;
  /** Names of all files at the project root (for the config files). */
  rootNames: string[];
};

/** npm dependencies → pack. */
const NPM: [string, IconPack][] = [
  ['@angular/core', 'angular'],
  ['@nestjs/core', 'nest'],
  ['next', 'next'],
  ['nuxt', 'nuxt'],
  ['@sveltejs/kit', 'svelte'],
  ['astro', 'astro'],
  ['react', 'react'],
  ['vue', 'vue'],
  ['@reduxjs/toolkit', 'redux'],
  ['redux', 'redux'],
  ['react-redux', 'redux'],
];

const npmDependencies = (json: string | undefined): Set<string> => {
  if (!json) return new Set();
  try {
    const pkg = JSON.parse(json) as Record<string, unknown>;
    const names = ['dependencies', 'devDependencies', 'peerDependencies'].flatMap((key) => {
      const deps = pkg[key];
      return deps && typeof deps === 'object' ? Object.keys(deps) : [];
    });
    return new Set(names);
  } catch {
    return new Set();
  }
};

/** Icon packs for the frameworks found, in the order of `iconPacks`-like relevance (no duplicates). */
export const detectPacks = ({ texts, rootNames }: ProjectFiles): IconPack[] => {
  const found = new Set<IconPack>();
  const deps = npmDependencies(texts['package.json']);
  for (const [dep, pack] of NPM) if (deps.has(dep)) found.add(pack);

  if (texts['angular.json'] !== undefined) found.add('angular');
  if (texts['nest-cli.json'] !== undefined) found.add('nest');
  for (const name of rootNames) {
    const base = name.toLowerCase().replace(/\.[^.]+$/, '');
    const pack = CONFIG_FILES[base];
    if (pack) found.add(pack);
  }

  const python = [texts['requirements.txt'], texts['pyproject.toml'], texts['Pipfile']].join('\n');
  if (texts['manage.py'] !== undefined || /^\s*["']?django["']?\s*(?:[=<>~!\[;,]|$)/im.test(python)) found.add('django');

  if (/^\s*gem\s+["']rails["']/m.test(texts['Gemfile'] ?? '')) found.add('rails');

  const composer = texts['composer.json'] ?? '';
  if (texts['artisan'] !== undefined || composer.includes('"laravel/framework"')) found.add('laravel');

  const jvm = [texts['pom.xml'], texts['build.gradle'], texts['build.gradle.kts']].join('\n');
  if (/spring-boot/.test(jvm)) found.add('spring');

  if (/sdk:\s*flutter\b/.test(texts['pubspec.yaml'] ?? '')) found.add('flutter');

  return [...found];
};

/** Display names for messages. */
export const packLabels: Record<IconPack, string> = {
  angular: 'Angular',
  nest: 'NestJS',
  react: 'React',
  vue: 'Vue',
  next: 'Next.js',
  nuxt: 'Nuxt',
  svelte: 'SvelteKit',
  astro: 'Astro',
  django: 'Django',
  rails: 'Rails',
  laravel: 'Laravel',
  spring: 'Spring',
  flutter: 'Flutter',
  redux: 'Redux',
};

/** "A", "A and B", "A, B and C". */
export const joinNames = (names: string[]): string =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
