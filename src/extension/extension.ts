import { type ExtensionContext, window, workspace } from 'vscode';
import { findConfigProblems } from '../core/generateManifest';
import { writeTheme } from '../runtime/writeTheme';
import { registerCommands } from './commands';
import { activateTheme, isThemeActive, readConfig, section } from './settings';

const WELCOME_KEY = 'welcomeShown';

export const activate = async (context: ExtensionContext) => {
  const log = window.createOutputChannel('Piksel Icon Theme', { log: true });
  context.subscriptions.push(log, ...registerCommands());

  // Settings may change in quick succession: serialize writes through a queue
  let queue: Promise<void> = Promise.resolve();
  const apply = (reason: string) => {
    queue = queue.then(async () => {
      try {
        const config = readConfig();
        for (const problem of findConfigProblems(config)) {
          log.warn(`Unknown icon name, ignored: ${problem}`);
        }
        const result = await writeTheme(context.extensionPath, config);
        if (result.manifestChanged) log.info(`Theme updated (${reason}), icons: ${result.iconBase}`);
      } catch (error) {
        log.error(error instanceof Error ? error : String(error));
      }
    });
    return queue;
  };

  await apply('startup');

  context.subscriptions.push(
    workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration(section)) void apply('settings changed');
    })
  );

  // On first install, offer to activate the theme (only once).
  // Do NOT await the message: otherwise activate() would not finish until the user clicks.
  if (!isThemeActive() && !context.globalState.get(WELCOME_KEY)) {
    void context.globalState.update(WELCOME_KEY, true);
    const activate = 'Activate';
    void window
      .showInformationMessage('Piksel Icon Theme is installed. Activate it as your file icon theme?', activate)
      .then((answer) => (answer === activate ? activateTheme() : undefined));
  }
};

export const deactivate = () => {};
