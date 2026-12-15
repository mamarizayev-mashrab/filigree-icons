/**
 * Fayl nomi naqshlari: bitta asosiy nomdan ko'p fayl nomlarini yasaydi.
 * VS Code glob'larni qo'llamaydi, shuning uchun har bir variant alohida yoziladi.
 */
export type FileNamePattern = 'ecmascript' | 'configuration' | 'nodeEcosystem' | 'cosmiconfig' | 'dotfile';

const ecmaExts = ['js', 'mjs', 'cjs', 'ts', 'mts', 'cts'];
const configExts = ['json', 'jsonc', 'json5', 'yaml', 'yml', 'toml'];

const generators: Record<FileNamePattern, (name: string) => string[]> = {
  /** `vite.config` → `vite.config.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts` */
  ecmascript: (n) => ecmaExts.map((e) => `${n}.${e}`),
  /** `turbo` → `turbo.json`, `.jsonc`, `.json5`, `.yaml`, `.yml`, `.toml` */
  configuration: (n) => configExts.map((e) => `${n}.${e}`),
  nodeEcosystem: (n) => [...generators.ecmascript(n), ...generators.configuration(n)],
  /** cosmiconfig qoidalari: `.namerc`, `.namerc.*`, `.config/namerc*`, `name.config.*` */
  cosmiconfig: (n) => {
    const rcExts = ['json', 'yaml', 'yml', 'json5', ...ecmaExts];
    return [
      `.${n}rc`,
      ...rcExts.map((e) => `.${n}rc.${e}`),
      `.config/${n}rc`,
      ...rcExts.map((e) => `.config/${n}rc.${e}`),
      ...ecmaExts.map((e) => `${n}.config.${e}`),
    ];
  },
  /** `browserslist` → `.browserslist`, `browserslist` */
  dotfile: (n) => [`.${n}`, n],
};

export const expandPattern = (name: string, pattern: FileNamePattern): string[] => generators[pattern](name);

export const expandPatterns = (patterns: Record<string, FileNamePattern> = {}): string[] =>
  Object.entries(patterns).flatMap(([name, pattern]) => expandPattern(name, pattern));
