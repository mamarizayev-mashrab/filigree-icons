/**
 * End-to-end test: launches VS Code with an isolated profile and runs
 * `tests/e2e/index.cjs` inside it. Never touches the main VS Code settings.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { downloadAndUnzipVSCode } from '@vscode/test-electron';

/** VS Code: VSCODE_EXE → installed `code` → (on CI) download the official stable build. */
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
  console.log('Downloading VS Code (@vscode/test-electron)...');
  return downloadAndUnzipVSCode('stable');
};

const root = process.cwd();
const tmp = mkdtempSync(join(tmpdir(), 'filigree-e2e-'));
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
    // Ubuntu 24.04 (GitHub runners) blocks the Chromium sandbox via AppArmor; Electron then dies with SIGTRAP
    ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-gpu-sandbox'] : []),
  ],
  { env: { ...process.env, FILIGREE_E2E_OUT: out }, timeout: 180_000, encoding: 'utf8' }
);

const result = existsSync(out) ? readFileSync(out, 'utf8') : '';
rmSync(tmp, { recursive: true, force: true });

if (run.status === 0 && result && !result.includes('✖')) {
  console.log(result.trimEnd());
  console.log('✔ E2E test passed');
} else {
  if (!result) {
    console.error('No result: the test did not start. Last VS Code output:');
    console.error(`${run.stdout ?? ''}${run.stderr ?? ''}`.trim().split('\n').slice(-25).join('\n'));
  } else {
    console.error(result);
  }
  console.error(`✖ E2E test failed (exit: ${run.status ?? run.signal})`);
  process.exit(1);
}
