/**
 * End-to-end test: o'rnatilgan VS Code'ni izolyatsiyalangan profil bilan ochib,
 * `tests/e2e/index.cjs` ni ichida ishga tushiradi. Asosiy VS Code sozlamalariga tegmaydi.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { downloadAndUnzipVSCode } from '@vscode/test-electron';

/** VS Code: VSCODE_EXE → o'rnatilgan `code` → (CI'da) rasmiy stable versiyani yuklab olish. */
const findCode = async (): Promise<string> => {
  if (process.env.VSCODE_EXE) return process.env.VSCODE_EXE;
  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['code'], { encoding: 'utf8' });
  const cli = which.stdout?.split(/\r?\n/).find(Boolean);
  if (cli && process.platform === 'win32') {
    // ...\Microsoft VS Code\bin\code.cmd → ...\Microsoft VS Code\Code.exe
    const exe = join(dirname(dirname(cli)), 'Code.exe');
    if (existsSync(exe)) return exe;
  }
  if (cli && process.platform !== 'win32' && !process.env.CI) return cli;
  console.log('VS Code yuklab olinmoqda (@vscode/test-electron)...');
  return downloadAndUnzipVSCode('stable');
};

const root = process.cwd();
const tmp = mkdtempSync(join(tmpdir(), 'piksel-e2e-'));
const out = join(tmp, 'result.txt');

const run = spawnSync(
  await findCode(),
  [
    `--extensionDevelopmentPath=${root}`,
    `--extensionTestsPath=${join(root, 'tests', 'e2e', 'index.cjs')}`,
    `--user-data-dir=${join(tmp, 'data')}`,
    `--extensions-dir=${join(tmp, 'ext')}`,
    '--disable-extensions',
    '--disable-workspace-trust',
    '--skip-welcome',
    '--skip-release-notes',
  ],
  { env: { ...process.env, PIKSEL_E2E_OUT: out }, timeout: 180_000, encoding: 'utf8' }
);

const result = existsSync(out) ? readFileSync(out, 'utf8') : '';
rmSync(tmp, { recursive: true, force: true });

if (run.status === 0 && result && !result.includes('✖')) {
  console.log(result.trimEnd());
  console.log('✔ E2E test o\'tdi');
} else {
  console.error(result || "Natija yo'q: test boshlanmadi (VS Code logini tekshiring)");
  console.error(`✖ E2E test o'tmadi (exit: ${run.status ?? run.signal})`);
  process.exit(1);
}
