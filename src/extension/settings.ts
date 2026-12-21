import { ConfigurationTarget, workspace } from 'vscode';
import { type Config, configKeys, normalizeConfig, windowScopedKeys } from '../core/config';
import { themeId } from '../core/constants';

export const section = themeId;

type ConfigKey = (typeof configKeys)[number];

const isWindowScoped = (key: ConfigKey) => windowScopedKeys.includes(key);

/**
 * Current settings, validated. Theme settings come from the user level only: the theme files are
 * shared by all windows, so a workspace value must not change them. Only window-scoped settings
 * (project detection) honor workspace values.
 */
export const readConfig = (): Config => {
  const cfg = workspace.getConfiguration(section);
  const raw: Record<string, unknown> = {};
  for (const key of configKeys) {
    if (isWindowScoped(key)) {
      raw[key] = cfg.get(key);
    } else {
      const values = cfg.inspect(key);
      raw[key] = values?.globalValue ?? values?.defaultValue;
    }
  }
  return normalizeConfig(raw);
};

/** User-level-only settings that still have a workspace value (from an older version): it is ignored. */
export const ignoredWorkspaceSettings = (): string[] => {
  const cfg = workspace.getConfiguration(section);
  return configKeys.filter((key) => {
    if (isWindowScoped(key)) return false;
    const values = cfg.inspect(key);
    return values?.workspaceValue !== undefined || values?.workspaceFolderValue !== undefined;
  });
};

/** Updates a setting at the user (global) level. */
export const updateSetting = (key: ConfigKey, value: unknown) =>
  workspace.getConfiguration(section).update(key, value, ConfigurationTarget.Global);

/** Removes a setting from the user level and, for window-scoped settings, from the open workspace too. */
export const resetSetting = async (key: ConfigKey) => {
  const cfg = workspace.getConfiguration(section);
  await cfg.update(key, undefined, ConfigurationTarget.Global);
  if (!isWindowScoped(key) || !workspace.workspaceFolders?.length) return;
  const values = cfg.inspect(key);
  if (values?.workspaceValue !== undefined) await cfg.update(key, undefined, ConfigurationTarget.Workspace);
};

export const isThemeActive = (): boolean =>
  workspace.getConfiguration('workbench').get('iconTheme') === themeId;

export const activateTheme = () =>
  workspace.getConfiguration('workbench').update('iconTheme', themeId, ConfigurationTarget.Global);
