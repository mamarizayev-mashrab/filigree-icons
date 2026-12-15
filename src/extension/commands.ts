import { commands, type Disposable, l10n, window } from 'vscode';
import { configKeys, type FolderTheme, folderThemes, getDefaultConfig, isHexColor, normalizeHex } from '../core/config';
import { themeId } from '../core/constants';
import { iconPacks } from '../core/models';
import { activateTheme, readConfig, updateSetting } from './settings';

// Eslatma: matnlar l10n.t() ichida tirnoq bilan to'g'ridan-to'g'ri yozilishi shart —
// testlar ularni shu ko'rinishda topib, tarjima fayllari bilan solishtiradi.

/** Tez tanlash uchun ranglar (Material Design palitrasi). */
const presetColors = (): { label: string; hex: string }[] => [
  { label: l10n.t('Blue Grey'), hex: '#90a4ae' },
  { label: l10n.t('Grey'), hex: '#9e9e9e' },
  { label: l10n.t('Blue'), hex: '#42a5f5' },
  { label: l10n.t('Light Blue'), hex: '#29b6f6' },
  { label: l10n.t('Cyan'), hex: '#26c6da' },
  { label: l10n.t('Teal'), hex: '#26a69a' },
  { label: l10n.t('Green'), hex: '#66bb6a' },
  { label: l10n.t('Lime'), hex: '#d4e157' },
  { label: l10n.t('Yellow'), hex: '#ffee58' },
  { label: l10n.t('Amber'), hex: '#ffca28' },
  { label: l10n.t('Orange'), hex: '#ffa726' },
  { label: l10n.t('Deep Orange'), hex: '#ff7043' },
  { label: l10n.t('Red'), hex: '#ef5350' },
  { label: l10n.t('Pink'), hex: '#ec407a' },
  { label: l10n.t('Purple'), hex: '#ab47bc' },
  { label: l10n.t('Indigo'), hex: '#5c6bc0' },
  { label: l10n.t('Brown'), hex: '#8d6e63' },
];

const pickColor = async (title: string, current: string, defaultHex: string) => {
  const custom = `$(edit) ${l10n.t('Custom color...')}`;
  const items = [
    ...presetColors().map((c) => ({
      label: c.label,
      description: c.hex + (c.hex === defaultHex ? ` (${l10n.t('default')})` : ''),
      picked: c.hex === current,
      hex: c.hex,
    })),
    { label: custom, description: '', picked: false, hex: '' },
  ];
  const choice = await window.showQuickPick(items, { title, placeHolder: l10n.t('Current: {0}', current) });
  if (!choice) return undefined;
  if (choice.label !== custom) return choice.hex;
  const input = await window.showInputBox({
    title,
    value: current,
    prompt: l10n.t('HEX color, e.g. #42a5f5'),
    validateInput: (v) => (isHexColor(v.trim()) ? undefined : l10n.t('Invalid HEX color (#rgb or #rrggbb)')),
  });
  return input ? normalizeHex(input.trim()) : undefined;
};

const pickUnit = async (title: string, current: number) => {
  const input = await window.showInputBox({
    title,
    value: String(current),
    prompt: l10n.t('A number between 0 and 1'),
    validateInput: (v) => {
      const n = Number(v);
      return v.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 1
        ? undefined
        : l10n.t('Enter a number between 0 and 1');
    },
  });
  return input === undefined ? undefined : Number(input);
};

const folderThemeDescriptions = (): Record<FolderTheme, string> => ({
  specific: l10n.t('Distinct icon for known folders (src, test, docs...)'),
  classic: l10n.t('One icon for all folders'),
  none: l10n.t('No folder icons'),
});

const handlers: Record<string, () => Promise<unknown>> = {
  activateIcons: async () => activateTheme(),

  changeFolderTheme: async () => {
    const current = readConfig().folders.theme;
    const descriptions = folderThemeDescriptions();
    const choice = await window.showQuickPick(
      folderThemes.map((t) => ({ label: t, description: descriptions[t], picked: t === current })),
      { title: l10n.t('Folder theme'), placeHolder: l10n.t('Current: {0}', current) }
    );
    if (choice) await updateSetting('folders.theme', choice.label);
  },

  changeFolderColor: async () => {
    const c = await pickColor(l10n.t('Folder color'), readConfig().folders.color, getDefaultConfig().folders.color);
    if (c) await updateSetting('folders.color', c);
  },

  changeRootFolderColor: async () => {
    const c = await pickColor(
      l10n.t('Root folder color'),
      readConfig().rootFolders.color,
      getDefaultConfig().rootFolders.color
    );
    if (c) await updateSetting('rootFolders.color', c);
  },

  changeFileColor: async () => {
    const c = await pickColor(l10n.t('Default file color'), readConfig().files.color, getDefaultConfig().files.color);
    if (c) await updateSetting('files.color', c);
  },

  changeOpacity: async () => {
    const v = await pickUnit(l10n.t('Icon opacity'), readConfig().opacity);
    if (v !== undefined) await updateSetting('opacity', v);
  },

  changeSaturation: async () => {
    const v = await pickUnit(l10n.t('Icon saturation (0 = grayscale)'), readConfig().saturation);
    if (v !== undefined) await updateSetting('saturation', v);
  },

  toggleGrayscale: async () => {
    await updateSetting('saturation', readConfig().saturation === 0 ? 1 : 0);
  },

  toggleExplorerArrows: async () => {
    await updateSetting('hidesExplorerArrows', !readConfig().hidesExplorerArrows);
  },

  changeIconPacks: async () => {
    const active = readConfig().activeIconPacks;
    const choice = await window.showQuickPick(
      iconPacks.map((p) => ({ label: p, picked: active.includes(p) })),
      { title: l10n.t('Icon packs'), placeHolder: l10n.t('Select the frameworks you use'), canPickMany: true }
    );
    if (choice) await updateSetting('activeIconPacks', choice.map((c) => c.label));
  },

  restoreDefaultConfig: async () => {
    const reset = l10n.t('Reset');
    const answer = await window.showWarningMessage(
      l10n.t('Reset all Piksel Icon Theme settings to defaults?'),
      { modal: true },
      reset
    );
    if (answer !== reset) return;
    for (const key of configKeys) await updateSetting(key, undefined);
  },
};

export const commandNames = Object.keys(handlers);

export const registerCommands = (): Disposable[] =>
  Object.entries(handlers).map(([name, run]) =>
    commands.registerCommand(`${themeId}.${name}`, async () => {
      try {
        await run();
      } catch (error) {
        window.showErrorMessage(`Piksel Icon Theme: ${error instanceof Error ? error.message : String(error)}`);
      }
    })
  );
