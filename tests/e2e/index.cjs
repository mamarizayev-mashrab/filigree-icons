// Haqiqiy VS Code ichida ishlaydigan end-to-end test.
// Ishga tushirish: npm run test:e2e (izolyatsiyalangan profil bilan)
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
  throw new Error(`Kutilgan holat bo'lmadi: ${what}`);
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
  if (!ext) throw new Error('Extension topilmadi');
  await ext.activate();
  ok('extension faollashdi');

  const dist = path.join(ext.extensionPath, 'dist');
  const manifestPath = path.join(dist, 'piksel-icon-theme.json');
  const manifest = () => JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const cfg = () => vscode.workspace.getConfiguration(SECTION);
  const G = vscode.ConfigurationTarget.Global;

  // 1. Buyruqlar ro'yxatdan o'tgan
  const all = await vscode.commands.getCommands(true);
  const expected = ext.packageJSON.contributes.commands.map((c) => c.command);
  const missing = expected.filter((c) => !all.includes(c));
  if (missing.length) throw new Error(`Ro'yxatdan o'tmagan buyruqlar: ${missing}`);
  ok(`${expected.length} ta buyruq ro'yxatdan o'tgan`);

  // 1b. package.nls: %kalit% lar haqiqiy matnga almashgan
  const title = ext.packageJSON.contributes.commands[0].title;
  if (title.includes('%')) throw new Error(`NLS ishlamadi: ${title}`);
  ok(`package.nls ishladi: "${title}" (til: ${vscode.env.language})`);

  // 2. Standart holat
  await waitFor(() => manifest().iconDefinitions.file.iconPath === '../icons/file.svg', 'standart manifest');
  ok('standart manifest paketdagi icons/ ga ishora qiladi');

  // 3. Papka rangi → ikonlar qayta chiziladi
  await cfg().update('folders.color', '#ef5350', G);
  await waitFor(() => manifest().iconDefinitions.folder.iconPath.startsWith('./custom-'), 'custom ikonlar');
  const folderSvg = fs.readFileSync(path.join(dist, manifest().iconDefinitions.folder.iconPath), 'utf8');
  if (!folderSvg.includes('#ef5350')) throw new Error('folder.svg yangi rangda emas');
  ok('folders.color o\'zgardi → ikonlar yangi rangda qayta chizildi');

  // 4. Papka mavzusi "none"
  await cfg().update('folders.theme', 'none', G);
  await waitFor(() => manifest().folder === undefined, 'papka ikonlari o\'chishi');
  ok('folders.theme = none → papka ikonlari o\'chdi');

  // 5. Buyruq orqali strelkalarni yashirish
  await vscode.commands.executeCommand(`${SECTION}.toggleExplorerArrows`);
  await waitFor(() => manifest().hidesExplorerArrows === true, 'hidesExplorerArrows');
  ok('toggleExplorerArrows buyrug\'i ishladi');

  // 6. Bog'lama
  await cfg().update('files.associations', { '*.mdx': 'markdown' }, G);
  await waitFor(() => manifest().fileExtensions.mdx === 'markdown', 'files.associations');
  ok('files.associations ishladi');

  // 6b. Icon pack va clone (4-qadamdagi 'none' papka mavzusini qaytaramiz)
  await cfg().update('folders.theme', undefined, G);
  await cfg().update('activeIconPacks', ['react'], G);
  await waitFor(() => manifest().folderNames.components === 'folder-react-components', 'react pack');
  ok('activeIconPacks = [react] → components papkasi React ikonida');
  await cfg().update('folders.customClones', [{ name: 'infra', base: 'server', color: '#ff7043', folderNames: ['infra'] }], G);
  await waitFor(() => {
    const def = manifest().iconDefinitions['folder-clone-infra'];
    return def && fs.readFileSync(path.join(dist, def.iconPath), 'utf8').includes('#ff7043');
  }, 'folder clone');
  ok('folders.customClones → yangi rangdagi clone ikon chizildi');

  // 7. Hammasini tiklash → standart holatga qaytish, custom papkalar o'chadi
  for (const key of ['folders.color', 'folders.theme', 'hidesExplorerArrows', 'files.associations', 'activeIconPacks', 'folders.customClones']) {
    await cfg().update(key, undefined, G);
  }
  await waitFor(
    () =>
      manifest().iconDefinitions.file.iconPath === '../icons/file.svg' &&
      manifest().folder === 'folder' &&
      !fs.readdirSync(dist).some((f) => f.startsWith('custom-')),
    'standartga qaytish'
  );
  ok('sozlamalar tiklandi → standart holat, custom papkalar tozalandi');

  // 8. Mavzuni yoqish
  await vscode.commands.executeCommand(`${SECTION}.activateIcons`);
  await waitFor(
    () => vscode.workspace.getConfiguration('workbench').get('iconTheme') === 'piksel-icon-theme',
    'iconTheme'
  );
  ok('activateIcons → workbench.iconTheme = piksel-icon-theme');
}
