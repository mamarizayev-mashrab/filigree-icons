import { type ExtensionContext, l10n, window, workspace } from 'vscode';
import { findConfigProblems } from '../core/generateManifest';
import { writeTheme } from '../runtime/writeTheme';
import { registerCommands } from './commands';
import { activateTheme, isThemeActive, readConfig, section } from './settings';

const WELCOME_KEY = 'welcomeShown';

export const activate = async (context: ExtensionContext) => {
  const log = window.createOutputChannel('Piksel Icon Theme', { log: true });
  context.subscriptions.push(log, ...registerCommands());

  // Sozlamalar tez-tez o'zgarishi mumkin: navbatda faqat bitta yozish bo'lsin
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

  // Birinchi o'rnatishda mavzuni yoqishni taklif qilamiz (faqat bir marta).
  // Xabarni KUTMAYMIZ: aks holda foydalanuvchi bosmaguncha activate() tugamaydi.
  if (!isThemeActive() && !context.globalState.get(WELCOME_KEY)) {
    void context.globalState.update(WELCOME_KEY, true);
    const activate = l10n.t('Activate');
    void window
      .showInformationMessage(l10n.t('Piksel Icon Theme is installed. Activate it as your file icon theme?'), activate)
      .then((answer) => (answer === activate ? activateTheme() : undefined));
  }
};

export const deactivate = () => {};
