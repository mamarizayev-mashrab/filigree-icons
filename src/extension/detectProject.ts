/**
 * Suggests the icon packs of the frameworks found in the open workspace folders.
 * Uses `workspace.fs` only, so it works in desktop VS Code and in the browser (vscode.dev, github.dev).
 */
import { type ExtensionContext, FileType, type LogOutputChannel, Uri, window, workspace } from 'vscode';
import { detectionFiles, detectPacks, joinNames, packLabels, type ProjectFiles } from '../core/detect';
import type { IconPack } from '../core/models';
import { readConfig, updateSetting } from './settings';

/** Per workspace: the suggestion the user already answered ("Not now"), so it is not repeated. */
const ANSWERED_KEY = 'detection.answered';

const readProjectFiles = async (root: Uri): Promise<ProjectFiles> => {
  const texts: ProjectFiles['texts'] = {};
  let rootNames: string[] = [];
  try {
    rootNames = (await workspace.fs.readDirectory(root)).filter(([, t]) => t === FileType.File).map(([n]) => n);
  } catch {
    return { texts, rootNames };
  }
  const present = new Set(rootNames);
  await Promise.all(
    detectionFiles
      .filter((name) => present.has(name))
      .map(async (name) => {
        try {
          const bytes = await workspace.fs.readFile(Uri.joinPath(root, name));
          // Only the start matters (dependencies are near the top); avoid huge files
          texts[name] = new TextDecoder().decode(bytes.subarray(0, 256 * 1024));
        } catch {
          // unreadable: ignored
        }
      }),
  );
  return { texts, rootNames };
};

/** Returns whether a suggestion was shown. */
export const suggestIconPacks = async (context: ExtensionContext, log?: LogOutputChannel): Promise<boolean> => {
  const config = readConfig();
  if (!config.projectDetection) return false;
  const folders = workspace.workspaceFolders ?? [];
  if (!folders.length) return false;

  const found = new Set<IconPack>();
  for (const folder of folders) for (const pack of detectPacks(await readProjectFiles(folder.uri))) found.add(pack);
  const missing = [...found].filter((p) => !config.activeIconPacks.includes(p));
  log?.info(`Project detection: ${found.size ? [...found].join(', ') : 'no framework'} found`);
  if (!missing.length) return false;

  const key = [...missing].sort().join(',');
  if (context.workspaceState.get<string>(ANSWERED_KEY) === key) {
    log?.info(`Project detection: already answered for ${key}`);
    return false;
  }

  const names = joinNames(missing.map((p) => packLabels[p]));
  const enable = 'Enable';
  const notNow = 'Not now';
  const never = "Don't ask again";
  const answer = await window.showInformationMessage(
    `This project uses ${names}. Enable the Filigree Icons pack${missing.length > 1 ? 's' : ''} for ${missing.length > 1 ? 'them' : 'it'}?`,
    enable,
    notNow,
    never,
  );
  log?.info(`Project detection: answer ${answer ?? "(closed)"}`);
  if (answer === enable) {
    await updateSetting('activeIconPacks', [...new Set([...readConfig().activeIconPacks, ...missing])]);
  } else if (answer === never) {
    await updateSetting('projectDetection', false);
  } else {
    // "Not now" or closed: do not ask again for the same frameworks in this workspace
    await context.workspaceState.update(ANSWERED_KEY, key);
  }
  return true;
};
