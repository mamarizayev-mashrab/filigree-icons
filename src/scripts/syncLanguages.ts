/** Writes `src/core/icons/languages.generated.json` (run after updating linguist-languages or the overrides). */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { languageData } from './languageData';

const data = languageData();
const out = join(process.cwd(), 'src', 'core', 'icons', 'languages.generated.json');
writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
const count = (key: 'fileExtensions' | 'fileNames') => data.icons.reduce((n, i) => n + (i[key]?.length ?? 0), 0);
console.log(
  `✔ ${data.icons.length} language icons, ${count('fileExtensions')} extensions, ${count('fileNames')} file names, ` +
    `${Object.keys(data.languageIds).length} VS Code language IDs → src/core/icons/languages.generated.json`,
);
