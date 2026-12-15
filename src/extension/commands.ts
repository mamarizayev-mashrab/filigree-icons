import { commands, type Disposable, window } from 'vscode';
import { configKeys, type FolderTheme, folderThemes, getDefaultConfig, isHexColor, normalizeHex } from '../core/config';
import { themeId } from '../core/constants';
import { iconPacks } from '../core/models';
import { activateTheme, readConfig, updateSetting } from './settings';

/** Quick-pick colors (Material Design palette). */
const presetColors = (): { label: string; hex: string }[] => [
  { label: 'Blue Grey', hex: '#90a4ae' },
  { label: 'Grey', hex: '#9e9e9e' },
  { label: 'Blue', hex: '#42a5f5' },
  { label: 'Light Blue', hex: '#29b6f6' },
  { label: 'Cyan', hex: '#26c6da' },
  { label: 'Teal', hex: '#26a69a' },
  { label: 'Green', hex: '#66bb6a' },
  { label: 'Lime', hex: '#d4e157' },
  { label: 'Yellow', hex: '#ffee58' },
  { label: 'Amber', hex: '#ffca28' },
  { label: 'Orange', hex: '#ffa726' },
  { label: 'Deep Orange', hex: '#ff7043' },
  { label: 'Red', hex: '#ef5350' },
  { label: 'Pink', hex: '#ec407a' },
  { label: 'Purple', hex: '#ab47bc' },
  { label: 'Indigo', hex: '#5c6bc0' },
  { label: 'Brown', hex: '#8d6e63' },
];

const pickColor = async (title: string, current: string, defaultHex: string) => {
  const custom = '$(edit) Custom color...';
  const items = [
    ...presetColors().map((c) => ({
      label: c.label,
      description: c.hex + (c.hex === defaultHex ? ' (default)' : ''),
      picked: c.hex === current,
      hex: c.hex,
    })),
    { label: custom, description: '', picked: false, hex: '' },
  ];
  const choice = await window.showQuickPick(items, { title, placeHolder: `Current: ${current}` });
  if (!choice) return undefined;
  if (choice.label !== custom) return choice.hex;
  const input = await window.showInputBox({
    title,
    value: current,
    prompt: 'HEX color, e.g. #42a5f5',
    validateInput: (v) => (isHexColor(v.trim()) ? undefined : 'Invalid HEX color (#rgb or #rrggbb)'),
  });
  return input ? normalizeHex(input.trim()) : undefined;
};

const pickUnit = async (title: string, current: number) => {
  const input = await window.showInputBox({
    title,
    value: String(current),
    prompt: 'A number between 0 and 1',
    validateInput: (v) => {
      const n = Number(v);
      return v.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 1
        ? undefined
        : 'Enter a number between 0 and 1';
    },
  });
  return input === undefined ? undefined : Number(input);
};

const folderThemeDescriptions = (): Record<FolderTheme, string> => ({
  specific: 'Distinct icon for known folders (src, test, docs...)',
  classic: 'One icon for all folders',
  none: 'No folder icons',
});

const handlers: Record<string, () => Promise<unknown>> = {
  activateIcons: async () => activateTheme(),

  changeFolderTheme: async () => {
    const current = readConfig().folders.theme;
    const descriptions = folderThemeDescriptions();
    const choice = await window.showQuickPick(
      folderThemes.map((t) => ({ label: t, description: descriptions[t], picked: t === current })),
      { title: 'Folder theme', placeHolder: `Current: ${current}` }
    );
    if (choice) await updateSetting('folders.theme', choice.label);
  },

  changeFolderColor: async () => {
    const c = await pickColor('Folder color', readConfig().folders.color, getDefaultConfig().folders.color);
    if (c) await updateSetting('folders.color', c);
  },

  changeRootFolderColor: async () => {
    const c = await pickColor(
      'Root folder color',
      readConfig().rootFolders.color,
      getDefaultConfig().rootFolders.color
    );
    if (c) await updateSetting('rootFolders.color', c);
  },

  changeFileColor: async () => {
    const c = await pickColor('Default file color', readConfig().files.color, getDefaultConfig().files.color);
    if (c) await updateSetting('files.color', c);
  },

  changeOpacity: async () => {
    const v = await pickUnit('Icon opacity', readConfig().opacity);
    if (v !== undefined) await updateSetting('opacity', v);
  },

  changeSaturation: async () => {
    const v = await pickUnit('Icon saturation (0 = grayscale)', readConfig().saturation);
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
      { title: 'Icon packs', placeHolder: 'Select the frameworks you use', canPickMany: true }
    );
    if (choice) await updateSetting('activeIconPacks', choice.map((c) => c.label));
  },

  restoreDefaultConfig: async () => {
    const reset = 'Reset';
    const answer = await window.showWarningMessage(
      'Reset all Piksel Icon Theme settings to defaults?',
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
