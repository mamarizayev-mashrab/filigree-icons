import { ConfigurationTarget, workspace } from 'vscode';
import { type Config, configKeys, normalizeConfig } from '../core/config';
import { themeId } from '../core/constants';

export const section = themeId;

/** Joriy sozlamalar (workspace > user > default), tekshirilgan holda. */
export const readConfig = (): Config => {
  const cfg = workspace.getConfiguration(section);
  const raw: Record<string, unknown> = {};
  for (const key of configKeys) raw[key] = cfg.get(key);
  return normalizeConfig(raw);
};

/** Sozlamani foydalanuvchi (global) darajasida o'zgartiradi. */
export const updateSetting = (key: (typeof configKeys)[number], value: unknown) =>
  workspace.getConfiguration(section).update(key, value, ConfigurationTarget.Global);

export const isThemeActive = (): boolean =>
  workspace.getConfiguration('workbench').get('iconTheme') === themeId;

export const activateTheme = () =>
  workspace.getConfiguration('workbench').update('iconTheme', themeId, ConfigurationTarget.Global);
