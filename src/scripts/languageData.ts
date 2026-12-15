/**
 * Language icon data from GitHub Linguist (every known language) refined by `languageOverrides.ts`.
 * Written to `src/core/icons/languages.generated.json` by `npm run languages`.
 *
 * When several languages share an extension or file name, the winner is: the language that
 * claims it in the overrides, else programming > markup > data > prose, then alphabetical.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { languageOverrides } from '../core/icons/languageOverrides';
import { languageSlug } from '../core/icons/languageSlug';
import type { FileIcon, GlyphRef } from '../core/models';

type Linguist = {
  name: string;
  type: 'programming' | 'markup' | 'data' | 'prose';
  color?: string;
  extensions?: string[];
  filenames?: string[];
};

const require = createRequire(join(process.cwd(), 'package.json'));
const linguist = Object.values(require('linguist-languages') as Record<string, Linguist>);
const byName = new Map(linguist.map((l) => [l.name, l]));

for (const name of Object.keys(languageOverrides)) {
  if (!byName.has(name)) throw new Error(`languageOverrides: "${name}" is not a Linguist language`);
}

const typeRank = { programming: 0, markup: 1, data: 2, prose: 3 };
const typeColor = { programming: '#78909c', markup: '#7986cb', data: '#9e9e9e', prose: '#8d6e63' };

/** Automatic monogram text: short names as is, else word initials, else two letters. */
export const autoMonogram = (name: string): string => {
  const clean = name.replace(/[^A-Za-z0-9+#.\s-]/g, '');
  if (clean.length <= 3) return clean;
  const words = clean.split(/[\s\-_.]+/).filter(Boolean);
  if (words.length >= 2) return words.slice(0, 3).map((w) => w[0].toUpperCase()).join('');
  return clean[0].toUpperCase() + clean[1].toLowerCase();
};

export type LanguageData = { icons: FileIcon[]; languageIds: Record<string, string> };

export const languageData = (): LanguageData => {
  const languages = linguist
    .filter((l) => !languageOverrides[l.name]?.skip)
    .sort((a, b) => typeRank[a.type] - typeRank[b.type] || a.name.localeCompare(b.name));

  // --- Who gets each extension / file name ---
  const claims = new Map<string, string>();
  for (const [name, o] of Object.entries(languageOverrides)) {
    for (const ext of o.claim ?? []) {
      const key = ext.toLowerCase().replace(/^\./, '');
      if (claims.has(key)) throw new Error(`Extension "${key}" claimed by ${claims.get(key)} and ${name}`);
      claims.set(key, name);
    }
  }

  const extOwner = new Map<string, string>();
  const fileOwner = new Map<string, string>();
  const fileCase = new Map<string, string>();
  const offer = (owners: Map<string, string>, key: string, lang: string) => {
    const claimant = owners === extOwner ? claims.get(key) : undefined;
    if (claimant && claimant !== lang) return;
    if (!owners.has(key) || claimant === lang) owners.set(key, lang);
  };

  for (const l of languages) {
    const o = languageOverrides[l.name] ?? {};
    for (const ext of [...(l.extensions ?? []), ...(o.extraExtensions ?? [])]) {
      offer(extOwner, ext.toLowerCase().replace(/^\./, ''), l.name);
    }
    for (const file of [...(l.filenames ?? []), ...(o.extraFileNames ?? [])]) {
      const key = file.toLowerCase();
      if (!fileCase.has(key)) fileCase.set(key, file);
      offer(fileOwner, key, l.name);
    }
  }

  // --- Icons ---
  const grouped = (owners: Map<string, string>) => {
    const out = new Map<string, string[]>();
    for (const [key, lang] of [...owners].sort(([a], [b]) => a.localeCompare(b))) {
      out.set(lang, [...(out.get(lang) ?? []), key]);
    }
    return out;
  };
  const extsOf = grouped(extOwner);
  const filesOf = grouped(fileOwner);

  const icons: FileIcon[] = [];
  const languageIds: Record<string, string> = {};
  for (const l of [...languages].sort((a, b) => a.name.localeCompare(b.name))) {
    const o = languageOverrides[l.name] ?? {};
    const fileExtensions = extsOf.get(l.name) ?? [];
    const fileNames = (filesOf.get(l.name) ?? []).map((k) => fileCase.get(k) ?? k);
    const ids = o.vscodeIds ?? [];
    if (!fileExtensions.length && !fileNames.length && !ids.length) continue;

    const name = languageSlug(l.name);
    const glyph: GlyphRef = o.glyph ?? `tx:${autoMonogram(l.name)}`;
    const color = (o.color ?? l.color ?? typeColor[l.type]).toLowerCase();
    icons.push({
      name,
      glyph,
      color,
      ...(fileExtensions.length ? { fileExtensions } : {}),
      ...(fileNames.length ? { fileNames } : {}),
    });
    for (const id of ids) {
      if (languageIds[id]) throw new Error(`VS Code language ID "${id}" mapped twice`);
      languageIds[id] = name;
    }
  }

  return { icons, languageIds };
};
