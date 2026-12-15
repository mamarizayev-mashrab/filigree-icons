// End-to-end test that runs inside a real VS Code.
// Run with: npm run test:e2e (uses an isolated profile)
const vscode = require('vscode');
const fs = require('node:fs');
const path = require('node:path');

const ID = 'mamarizayev-mashrab.piksel-icon-theme';
const SECTION = 'piksel-icon-theme';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(check, what, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      if (await check()) return;
    } catch {}
    await sleep(200);
  }
  throw new Error(`Expected state not reached: ${what}`);
}

exports.run = async function run() {
  try {
    await steps();
  } catch (error) {
    if (process.env.PIKSEL_E2E_OUT) fs.appendFileSync(process.env.PIKSEL_E2E_OUT, `✖ ${error && error.message}\n`, "utf8");
    throw error;
  }
};

async function steps() {
  const ok = (name) => {
    if (process.env.PIKSEL_E2E_OUT) fs.appendFileSync(process.env.PIKSEL_E2E_OUT, `✔ ${name}\n`, 'utf8');
  };
  const ext = vscode.extensions.getExtension(ID);
  if (!ext) throw new Error('Extension not found');
  await ext.activate();
  ok('extension activated');

  const dist = path.join(ext.extensionPath, 'dist');
  const manifestPath = path.join(dist, 'piksel-icon-theme.json');
  const manifest = () => JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const cfg = () => vscode.workspace.getConfiguration(SECTION);
  const G = vscode.ConfigurationTarget.Global;

  // 1. Commands are registered
  const all = await vscode.commands.getCommands(true);
  const expected = ext.packageJSON.contributes.commands.map((c) => c.command);
  const missing = expected.filter((c) => !all.includes(c));
  if (missing.length) throw new Error(`Unregistered commands: ${missing}`);
  ok(`${expected.length} commands registered`);


  // 2. Default state
  await waitFor(() => manifest().iconDefinitions.file.iconPath === '../icons/file.svg', 'default manifest');
  ok('default manifest points at the bundled icons/');

  // 3. Folder color → icons are re-rendered
  await cfg().update('folders.color', '#ef5350', G);
  await waitFor(() => manifest().iconDefinitions.folder.iconPath.startsWith('./custom-'), 'custom icons');
  const folderSvg = fs.readFileSync(path.join(dist, manifest().iconDefinitions.folder.iconPath), 'utf8');
  if (!folderSvg.includes('#ef5350')) throw new Error('folder.svg is not in the new color');
  ok('folders.color changed → icons re-rendered in the new color');

  // 4. Folder theme "none"
  await cfg().update('folders.theme', 'none', G);
  await waitFor(() => manifest().folder === undefined, 'folder icons removed');
  ok('folders.theme = none → folder icons removed');

  // 5. Hide the arrows via a command
  await vscode.commands.executeCommand(`${SECTION}.toggleExplorerArrows`);
  await waitFor(() => manifest().hidesExplorerArrows === true, 'hidesExplorerArrows');
  ok('toggleExplorerArrows command works');

  // 6. Association
  await cfg().update('files.associations', { '*.mdx': 'markdown' }, G);
  await waitFor(() => manifest().fileExtensions.mdx === 'markdown', 'files.associations');
  ok('files.associations works');

  // 6b. Icon pack and clone (first undo the 'none' folder theme from step 4)
  await cfg().update('folders.theme', undefined, G);
  await cfg().update('activeIconPacks', ['react'], G);
  await waitFor(() => manifest().folderNames.components === 'folder-react-components', 'react pack');
  ok('activeIconPacks = [react] → components folder gets the React icon');
  await cfg().update('folders.customClones', [{ name: 'infra', base: 'server', color: '#ff7043', folderNames: ['infra'] }], G);
  await waitFor(() => {
    const def = manifest().iconDefinitions['folder-clone-infra'];
    return def && fs.readFileSync(path.join(dist, def.iconPath), 'utf8').includes('#ff7043');
  }, 'folder clone');
  ok('folders.customClones → clone icon drawn in the new color');

  // 7. Reset everything → back to defaults, custom folders removed
  for (const key of ['folders.color', 'folders.theme', 'hidesExplorerArrows', 'files.associations', 'activeIconPacks', 'folders.customClones']) {
    await cfg().update(key, undefined, G);
  }
  await waitFor(
    () =>
      manifest().iconDefinitions.file.iconPath === '../icons/file.svg' &&
      manifest().folder === 'folder' &&
      !fs.readdirSync(dist).some((f) => f.startsWith('custom-')),
    'back to defaults'
  );
  ok('settings reset → default state, custom folders cleaned up');

  // 8. Activate the theme
  await vscode.commands.executeCommand(`${SECTION}.activateIcons`);
  await waitFor(
    () => vscode.workspace.getConfiguration('workbench').get('iconTheme') === 'piksel-icon-theme',
    'iconTheme'
  );
  ok('activateIcons → workbench.iconTheme = piksel-icon-theme');
}
