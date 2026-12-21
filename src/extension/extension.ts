import { env, type ExtensionContext, ExtensionMode, Uri, window, workspace } from 'vscode';
import { findConfigProblems } from '../core/generateManifest';
import { countSession, reviewUrl, shouldAskForRating } from '../core/rating';
import { writeTheme } from '../runtime/writeTheme';
import { registerCommands } from './commands';
import { suggestIconPacks } from './detectProject';
import { activateTheme, ignoredWorkspaceSettings, isThemeActive, readConfig, section } from './settings';

const WELCOME_KEY = 'welcomeShown';
const FIRST_USE_KEY = 'firstUseAt';
const SESSIONS_KEY = 'sessions';
const RATING_KEY = 'ratingAsked';
const LAST_SESSION_KEY = 'lastSessionAt';

/**
 * Counts sessions and asks once for a Marketplace rating, after a week and a few sessions of real use.
 * Not in development or tests. The "asked" flag is synced, so other machines do not ask again.
 */
const maybeAskForRating = (context: ExtensionContext, quiet: boolean) => {
  const state = context.globalState;
  state.setKeysForSync([RATING_KEY]);
  const now = Date.now();
  if (state.get<number>(FIRST_USE_KEY) === undefined) void state.update(FIRST_USE_KEY, now);
  const { sessions, counted } = countSession(
    state.get<number>(SESSIONS_KEY) ?? 0,
    state.get<number>(LAST_SESSION_KEY),
    now,
  );
  if (counted) {
    void state.update(SESSIONS_KEY, sessions);
    void state.update(LAST_SESSION_KEY, now);
  }

  if (quiet || context.extensionMode !== ExtensionMode.Production) return;
  const ask = shouldAskForRating(
    { firstUseAt: state.get<number>(FIRST_USE_KEY), sessions, asked: state.get<boolean>(RATING_KEY) ?? false },
    now,
    isThemeActive(),
  );
  if (!ask) return;

  void state.update(RATING_KEY, true);
  const rate = 'Rate Filigree Icons';
  const no = 'No, thanks';
  // Not awaited: activate() must not wait for the user
  void window
    .showInformationMessage('Enjoying Filigree Icons? A rating helps other developers find it.', rate, no)
    .then((answer) => (answer === rate ? env.openExternal(Uri.parse(reviewUrl(env.uriScheme))) : undefined));
};

export const activate = async (context: ExtensionContext) => {
  const log = window.createOutputChannel('Filigree Icons', { log: true });
  context.subscriptions.push(log, ...registerCommands());

  // Settings may change in quick succession: serialize writes through a queue
  let queue: Promise<void> = Promise.resolve();
  const warnedWorkspaceKeys = new Set<string>();
  const apply = (reason: string) => {
    queue = queue.then(async () => {
      try {
        const config = readConfig();
        for (const key of ignoredWorkspaceSettings()) {
          if (warnedWorkspaceKeys.has(key)) continue;
          warnedWorkspaceKeys.add(key);
          log.warn(`Workspace value of ${section}.${key} ignored: this setting applies to all windows, set it in your user settings`);
        }
        for (const problem of findConfigProblems(config)) {
          log.warn(`Unknown icon name, ignored: ${problem}`);
        }
        const result = await writeTheme(context.extensionPath, config);
        for (const problem of result.problems) log.warn(`Custom SVG icon not used: ${problem}`);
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
      .showInformationMessage('Filigree Icons is installed. Activate it as your file icon theme?', activate)
      .then((answer) => (answer === activate ? activateTheme() : undefined));
  } else if (isThemeActive() && context.extensionMode !== ExtensionMode.Test) {
    // One message at a time: a pack suggestion first, the rating request only on a quiet start
    void suggestIconPacks(context, log).then(
      (shown) => maybeAskForRating(context, shown),
      (error: unknown) => {
        log.error(`Project detection failed: ${error instanceof Error ? error.message : String(error)}`);
        maybeAskForRating(context, false);
      },
    );
  } else {
    maybeAskForRating(context, false);
  }
};

export const deactivate = () => {};
