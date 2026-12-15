/**
 * Entry point in the browser (vscode.dev, github.dev). The extension folder is read-only there,
 * so the theme shows the shipped icons with the default settings; colors, clones, associations and
 * packs need desktop VS Code, which re-renders the theme. Project detection works in both.
 */
import { type ExtensionContext, ExtensionMode, window, workspace } from 'vscode';
import { registerCommands } from './commands';
import { suggestIconPacks } from './detectProject';
import { activateTheme, isThemeActive, section } from './settings';

const WELCOME_KEY = 'welcomeShown';
const WEB_NOTICE_KEY = 'webNoticeShown';

export const activate = (context: ExtensionContext) => {
  context.subscriptions.push(...registerCommands());

  // Settings cannot be applied here: say so once, instead of silently doing nothing
  context.subscriptions.push(
    workspace.onDidChangeConfiguration((e) => {
      if (!e.affectsConfiguration(section) || context.globalState.get(WEB_NOTICE_KEY)) return;
      void context.globalState.update(WEB_NOTICE_KEY, true);
      void window.showInformationMessage(
        'Filigree Icons: in the browser the icons use their default look. Your settings apply in desktop VS Code.',
      );
    }),
  );

  if (!isThemeActive() && !context.globalState.get(WELCOME_KEY)) {
    void context.globalState.update(WELCOME_KEY, true);
    const activate = 'Activate';
    void window
      .showInformationMessage('Filigree Icons is installed. Activate it as your file icon theme?', activate)
      .then((answer) => (answer === activate ? activateTheme() : undefined));
  } else if (isThemeActive() && context.extensionMode !== ExtensionMode.Test) {
    void suggestIconPacks(context);
  }
};

export const deactivate = () => {};
